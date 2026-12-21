import { NextResponse } from "next/server"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"
export const maxDuration = 60

function buildFbHeaders(cookie: string): Record<string, string> {
  return {
    authority: "www.facebook.com",
    accept:
      "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8,application/signed-exchange;v=b3;q=0.7",
    "accept-language": "vi,en;q=0.9",
    "cache-control": "max-age=0",
    cookie: cookie.replace(/\s+/g, ""),
    origin: "https://www.facebook.com",
    referer: "https://www.facebook.com/friends/list",
    "sec-fetch-dest": "document",
    "sec-fetch-mode": "navigate",
    "sec-fetch-site": "same-origin",
    "user-agent":
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.0.0 Safari/537.36",
  }
}

function stripFbJsonPrefix(raw: string): string {
  return raw.replace(/^\s*for\s*\(\s*;\s*;\s*\)\s*;/, "").trim()
}

function parsePageInfo(rawText: string): { hasNext: boolean; endCursor: string | null } {
  const hasNextMatch = rawText.match(/"has_next_page":(true|false)/)
  const cursorMatch = rawText.match(/"end_cursor":"([^"]+)"/)
  return {
    hasNext: hasNextMatch?.[1] === "true",
    endCursor: cursorMatch?.[1] ? cursorMatch[1].replace(/\\u0025/g, "%") : null,
  }
}

function collectFriendIdsFromText(text: string, actorId: string, out: Set<string>): number {
  const before = out.size
  for (const m of text.matchAll(/"node":\{"__typename":"User","id":"(\d+)"/g)) {
    const id = m[1]
    if (id && id !== actorId && id.length > 6) out.add(id)
  }
  for (const m of text.matchAll(/"uid":(\d{7,})/g)) {
    const id = m[1]
    if (id && id !== actorId) out.add(id)
  }
  for (const m of text.matchAll(/"id":"(\d{10,})"/g)) {
    const id = m[1]
    if (id && id !== actorId) out.add(id)
  }
  return out.size - before
}

export async function POST(req: Request) {
  try {
    const body = (await req.json().catch(() => ({}))) as { cookie?: string }
    const cookie = String(body.cookie || "").trim()

    if (!cookie) {
      return NextResponse.json({ error: "Vui lòng nhập cookie Facebook." }, { status: 422 })
    }

    const headers = buildFbHeaders(cookie)
    const response = await fetch("https://www.facebook.com/pokes", {
      method: "GET",
      headers,
      redirect: "follow",
      signal: AbortSignal.timeout(15000),
    })

    const html = await response.text()

    if (html.includes('id="login_form"') || html.includes("login_password")) {
      return NextResponse.json(
        { error: "Cookie đã hết hạn hoặc bị Facebook yêu cầu đăng nhập lại." },
        { status: 400 }
      )
    }

    const fbDtsg =
      html.match(/\["DTSGInitialData",\[\],\{"token":"(.*?)"\}/)?.[1] ||
      html.match(/"fb_dtsg":\{"token":"(.*?)"\}/)?.[1] ||
      html.match(/name="fb_dtsg" value="(.*?)"/)?.[1] ||
      html.match(/"dtsg":\{"token":"(.*?)"\}/)?.[1] ||
      ""

    if (!fbDtsg) {
      return NextResponse.json(
        { error: "Không thể lấy fb_dtsg từ cookie này (cookie có thể đã die hoặc bị checkpoint)." },
        { status: 400 }
      )
    }

    const jazoest =
      html.match(/name="jazoest" value="(.*?)"/)?.[1] ||
      html.match(/&jazoest=(\d+)/)?.[1] ||
      "25581"

    const actorId =
      html.match(/"USER_ID":"(\d+)"/)?.[1] ||
      html.match(/"actorID":"(\d+)"/)?.[1] ||
      html.match(/"accountId":"(\d+)"/)?.[1] ||
      cookie.match(/c_user=(\d+)/)?.[1] ||
      ""

    if (!actorId || actorId === "0") {
      return NextResponse.json(
        { error: "Không xác định được UID (c_user) từ cookie." },
        { status: 400 }
      )
    }

    const revision =
      html.match(/"client_revision":(\d+),/)?.[1] ||
      html.match(/"rev":(\d+)/)?.[1] ||
      "1038602566"

    const friendSet = new Set<string>()
    const ajaxHeaders = {
      ...headers,
      "content-type": "application/x-www-form-urlencoded",
      "sec-fetch-dest": "empty",
      "sec-fetch-mode": "cors",
    }

    // Cách 1: POST /chat/user_info_all/ — trả về FULL toàn bộ danh sách bạn bè trong 1 request
    try {
      const chatForm = new URLSearchParams({
        viewer: actorId,
        __user: actorId,
        __a: "1",
        __req: "1",
        fb_dtsg: fbDtsg,
        jazoest,
        __rev: revision,
      })
      const chatResp = await fetch(
        `https://www.facebook.com/chat/user_info_all/?viewer=${encodeURIComponent(actorId)}`,
        {
          method: "POST",
          headers: ajaxHeaders,
          body: chatForm.toString(),
          signal: AbortSignal.timeout(15000),
        }
      )
      if (chatResp.ok) {
        const raw = stripFbJsonPrefix(await chatResp.text())
        const parsed = JSON.parse(raw) as {
          payload?: Record<string, { id?: string | number; type?: string; is_friend?: boolean }>
        }
        const payload = parsed?.payload
        if (payload && typeof payload === "object") {
          for (const [key, item] of Object.entries(payload)) {
            if (!item || typeof item !== "object") continue
            const id = String(item.id || key).trim()
            const isFriend = item.is_friend === true || item.type === "friend"
            if (isFriend && /^\d{7,}$/.test(id) && id !== actorId) {
              friendSet.add(id)
            }
          }
        }
      }
    } catch {
      // Thử tiếp cách 2
    }

    // Cách 2: GET /ajax/typeahead/first_degree.php (friends_only)
    try {
      const thUrl =
        `https://www.facebook.com/ajax/typeahead/first_degree.php?viewer=${encodeURIComponent(actorId)}` +
        `&token=v7&filter[0]=user&options[0]=friends_only&__user=${encodeURIComponent(actorId)}&__a=1`
      const thResp = await fetch(thUrl, {
        method: "GET",
        headers: { ...headers, "sec-fetch-dest": "empty", "sec-fetch-mode": "cors" },
        signal: AbortSignal.timeout(12000),
      })
      if (thResp.ok) {
        const raw = stripFbJsonPrefix(await thResp.text())
        try {
          const parsed = JSON.parse(raw) as {
            payload?: { entries?: Array<{ uid?: string | number; type?: string }> }
          }
          for (const entry of parsed?.payload?.entries || []) {
            const id = String(entry.uid || "").trim()
            if (/^\d{7,}$/.test(id) && id !== actorId && (!entry.type || entry.type === "user")) {
              friendSet.add(id)
            }
          }
        } catch {
          collectFriendIdsFromText(raw, actorId, friendSet)
        }
      }
    } catch {
      // Thử tiếp cách 3
    }

    // Cách 3: Phân trang GraphQL với đúng collection ID của All Friends: app_collection:{uid}:2356318349:2
    if (friendSet.size < 50) {
      const collectionIds = [
        Buffer.from(`app_collection:${actorId}:2356318349:2`).toString("base64"),
        Buffer.from(`all_friends:${actorId}`).toString("base64"),
      ]

      for (const collectionId of collectionIds) {
        let cursor: string | null = null
        let gotAny = false
        for (let page = 0; page < 100; page++) {
          try {
            const variables: Record<string, unknown> = {
              count: 100,
              id: collectionId,
              scale: 1,
            }
            if (cursor) variables.cursor = cursor

            const form = new URLSearchParams({
              av: actorId,
              __user: actorId,
              __a: "1",
              __req: String(page + 1),
              fb_dtsg: fbDtsg,
              jazoest,
              __rev: revision,
              fb_api_caller_class: "RelayModern",
              fb_api_req_friendly_name: "ProfileCometAppCollectionListRendererPaginationQuery",
              variables: JSON.stringify(variables),
              doc_id: "6702234739814400",
            })

            const gqlResp = await fetch("https://www.facebook.com/api/graphql/", {
              method: "POST",
              headers: ajaxHeaders,
              body: form.toString(),
              signal: AbortSignal.timeout(15000),
            })

            if (!gqlResp.ok) break
            const gqlText = await gqlResp.text()
            const added = collectFriendIdsFromText(gqlText, actorId, friendSet)
            if (added > 0) gotAny = true
            const { hasNext, endCursor } = parsePageInfo(gqlText)
            if (!hasNext || !endCursor || endCursor === cursor || (page > 0 && added === 0)) {
              break
            }
            cursor = endCursor
            if (friendSet.size >= 5000) break
          } catch {
            break
          }
        }
        if (gotAny) break
      }
    }

    // Cách 4: Backup từ HTML trang /pokes nếu 3 cách trên vẫn rỗng
    if (friendSet.size === 0) {
      collectFriendIdsFromText(html, actorId, friendSet)
    }

    const friends = Array.from(friendSet)

    return NextResponse.json({
      ok: true,
      session: {
        fb_dtsg: fbDtsg,
        jazoest,
        actor_id: actorId,
        revision,
      },
      friends,
      total: friends.length,
    })
  } catch (err) {
    return NextResponse.json(
      { error: `Lỗi kết nối Facebook: ${err instanceof Error ? err.message : "Unknown"}` },
      { status: 502 }
    )
  }
}
