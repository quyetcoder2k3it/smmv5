"use client"

import { laravelApiFetch } from "@/lib/api-client"
import * as React from "react"
import { AppLayout } from "@/components/dashboard/app-layout"
import { formatDateTime } from "@/lib/types"

interface Post {
  id: number
  title: string
  category_name: string
  excerpt: string | null
  content: string
  views: number
  created_at: string
}

export default function BlogPage() {
  const [posts, setPosts] = React.useState<Post[]>([])
  const [selected, setSelected] = React.useState<Post | null>(null)

  React.useEffect(() => {
    laravelApiFetch("/blog")
      .then((r) => r.json())
      .then((d: { posts?: Post[] }) => {
        setPosts(d.posts || [])
        if (d.posts?.[0]) setSelected(d.posts[0])
      })
      .catch(() => {})
  }, [])

  return (
    <AppLayout>
      <div>
        <h1 className="text-xl font-semibold text-slate-900 dark:text-slate-100">
          Tin tức &amp; Hướng dẫn
        </h1>
        <p className="text-[13px] text-slate-500 dark:text-slate-400">
          Cập nhật hướng dẫn sử dụng dịch vụ và kinh nghiệm phát triển kênh MXH
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-3 lg:col-span-5">
          {posts.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setSelected(p)}
              className={`block w-full rounded-xl border p-4 text-left transition-colors ${
                selected?.id === p.id
                  ? "border-blue-500 bg-blue-50/40 dark:border-blue-500/50 dark:bg-blue-500/10"
                  : "border-slate-200/80 bg-white hover:border-slate-300 dark:border-white/[0.08] dark:bg-[#15171c]"
              }`}
            >
              <div className="text-[11px] font-semibold text-blue-600 dark:text-blue-400">
                {p.category_name}
              </div>
              <div className="mt-1 text-[14px] font-semibold text-slate-900 dark:text-slate-100">
                {p.title}
              </div>
              <p className="mt-1 line-clamp-2 text-[12.5px] text-slate-500 dark:text-slate-400">
                {p.excerpt}
              </p>
            </button>
          ))}
        </div>

        <div className="rounded-xl border border-slate-200/80 bg-white p-6 lg:col-span-7 dark:border-white/[0.08] dark:bg-[#15171c]">
          {selected ? (
            <>
              <div className="text-[12px] font-semibold text-blue-600 dark:text-blue-400">
                {selected.category_name} • {formatDateTime(selected.created_at)} •{" "}
                {selected.views} lượt xem
              </div>
              <h2 className="mt-2 text-lg font-bold text-slate-900 dark:text-slate-100">
                {selected.title}
              </h2>
              <div className="mt-4 whitespace-pre-line text-[13.5px] leading-relaxed text-slate-600 dark:text-slate-300">
                {selected.content}
              </div>
            </>
          ) : (
            <div className="py-12 text-center text-sm text-slate-400">
              Chọn một bài viết để đọc.
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  )
}
