import { NextResponse } from "next/server"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

function buildFbHeaders(cookie: string): Record<string, string> {
  return {
    authority: "www.facebook.com",
    accept:
      "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8,application/signed-exchange;v=b3;q=0.7",
    "accept-language": "vi,en;q=0.9",
    "cache-control": "max-age=0",
    cookie: cookie.replace(/\s+/g, ""),
    "sec-fetch-dest": "document",
    "sec-fetch-mode": "navigate",
    "sec-fetch-site": "none",
    "sec-fetch-user": "?1",
    "upgrade-insecure-requests": "1",
    "user-agent":
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.0.0 Safari/537.36",
  }
}

export async function POST(req: Request) {
  try {
    const body = (await req.json().catch(() => ({}))) as {
      cookie?: string
      fb_dtsg?: string
      jazoest?: string
      actor_id?: string
      revision?: string
      target_id?: string
    }

    const cookie = String(body.cookie || "").trim()
    const fbDtsg = String(body.fb_dtsg || "").trim()
    const jazoest = String(body.jazoest || "25581").trim()
    const actorId = String(body.actor_id || "").trim()
    const revision = String(body.revision || "1038602566").trim()
    const targetId = String(body.target_id || "").trim()

    if (!cookie || !fbDtsg || !actorId || !targetId) {
      return NextResponse.json({ ok: false, error: "Thiếu tham số bắt buộc." }, { status: 422 })
    }

    const headers = buildFbHeaders(cookie)
    const form = new URLSearchParams({
      av: actorId,
      __user: actorId,
      __a: "1",
      __req: "1",
      fb_dtsg: fbDtsg,
      jazoest,
      __rev: revision,
      fb_api_caller_class: "RelayModern",
      fb_api_req_friendly_name: "PokesMutatorPokeMutation",
      variables: JSON.stringify({
        input: {
          actor_id: actorId,
          client_mutation_id: "1",
          referrer: "comet",
          user_id: targetId,
        },
      }),
      doc_id: "24994226083541890",
    })

    const response = await fetch("https://www.facebook.com/api/graphql/", {
      method: "POST",
      headers: {
        ...headers,
        "content-type": "application/x-www-form-urlencoded",
      },
      body: form.toString(),
      signal: AbortSignal.timeout(15000),
    })

    const text = await response.text()
    const ok = response.ok && !text.includes('"errors"')

    return NextResponse.json({ ok, target_id: targetId })
  } catch (err) {
    return NextResponse.json({
      ok: false,
      error: err instanceof Error ? err.message : "Unknown error",
    })
  }
}
