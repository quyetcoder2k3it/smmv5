"use client";
import * as React from "react";
import Image from "next/image";
import { Modal, Spin } from "antd";
import { BookOpen, Pencil, Plus, Trash2 } from "lucide-react";
import { AdminLayout } from "@/components/admin/admin-layout";
import {
  useConfirmModal,
  useNotify,
} from "@/components/providers/antd-provider";
import { laravelApiFetch } from "@/lib/api-client";
interface Post {
  id: number;
  title: string;
  short_title: string | null;
  slug: string;
  tags: string | null;
  excerpt: string | null;
  content: string | null;
  thumbnail_url: string | null;
  is_published: boolean;
  published_at: string | null;
  created_at: string;
}
const INPUT =
  "h-10 w-full rounded-xl border px-3 text-[13px] dark:border-[#3E4853] dark:bg-[#131920]";
const empty = {
  title: "",
  short_title: "",
  slug: "",
  tags: "",
  excerpt: "",
  content: "",
  is_published: false,
};
export default function BlogPostsPage() {
  const notify = useNotify();
  const confirm = useConfirmModal();
  const [posts, setPosts] = React.useState<Post[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [version, setVersion] = React.useState(0);
  const [open, setOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<Post | null>(null);
  const [form, setForm] = React.useState(empty);
  const [file, setFile] = React.useState<File | null>(null);
  const [saving, setSaving] = React.useState(false);
  React.useEffect(() => {
    let a = true;
    laravelApiFetch("/admin/blog-posts")
      .then((r) => r.json())
      .then((d) => a && setPosts(d.items || []))
      .catch(() => notify.error("Không thể tải bài viết."))
      .finally(() => a && setLoading(false));
    return () => {
      a = false;
    };
  }, [notify, version]);
  function show(post?: Post) {
    setEditing(post || null);
    setFile(null);
    setForm(
      post
        ? {
            title: post.title,
            short_title: post.short_title || "",
            slug: post.slug,
            tags: post.tags || "",
            excerpt: post.excerpt || "",
            content: post.content || "",
            is_published: post.is_published,
          }
        : empty,
    );
    setOpen(true);
  }
  async function save(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const b = new FormData();
      Object.entries(form).forEach(([k, v]) =>
        b.append(k, typeof v === "boolean" ? (v ? "1" : "0") : v),
      );
      if (file) b.append("thumbnail_file", file);
      const r = await laravelApiFetch(
        `/admin/blog-posts${editing ? `/${editing.id}` : ""}`,
        { method: "POST", body: b },
      );
      const d = await r.json();
      if (!r.ok) throw new Error(d.message || "Lưu thất bại.");
      notify.success(d.message);
      setOpen(false);
      setLoading(true);
      setVersion((v) => v + 1);
    } catch (e) {
      notify.error(e instanceof Error ? e.message : "Lưu thất bại.");
    } finally {
      setSaving(false);
    }
  }
  function remove(post: Post) {
    confirm?.confirm({
      title: "Xóa bài viết",
      content: `Xóa “${post.title}”?`,
      okText: "Xóa",
      cancelText: "Hủy",
      okButtonProps: { danger: true },
      onOk: async () => {
        const r = await laravelApiFetch(`/admin/blog-posts/${post.id}`, {
          method: "DELETE",
        });
        const d = await r.json();
        if (!r.ok) throw new Error(d.message);
        notify.success(d.message);
        setVersion((v) => v + 1);
      },
    });
  }
  return (
    <AdminLayout>
      <div className="space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-[22px] font-bold">Blog / Bài viết</h1>
            <p className="text-[13px] text-[#8996A4]">
              Quản lý nội dung bài viết trên website
            </p>
          </div>
          <button
            onClick={() => show()}
            className="flex h-10 items-center gap-1 rounded-xl bg-[#4680FF] px-4 font-semibold text-white"
          >
            <Plus className="size-4" />
            Thêm bài viết
          </button>
        </div>
        <section className="overflow-hidden rounded-2xl border bg-white dark:border-[#3E4853] dark:bg-[#1D2630]">
          <header className="flex items-center gap-2 border-b px-5 py-4 dark:border-[#3E4853]">
            <BookOpen className="size-5 text-[#4680FF]" />
            <h2 className="font-bold">Danh sách bài viết</h2>
          </header>
          {loading ? (
            <div className="flex min-h-64 items-center justify-center">
              <Spin />
            </div>
          ) : (
            <div className="divide-y dark:divide-[#3E4853]">
              {posts.map((post) => (
                <article key={post.id} className="flex gap-4 p-5">
                  <div className="size-24 shrink-0 overflow-hidden rounded-xl bg-slate-100 dark:bg-slate-800">
                    {post.thumbnail_url && (
                      <Image
                        src={post.thumbnail_url}
                        alt=""
                        width={96}
                        height={96}
                        unoptimized
                        className="size-full object-cover"
                      />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="font-bold">{post.title}</h3>
                        <p className="text-[11px] text-[#8996A4]">
                          /{post.slug}
                        </p>
                      </div>
                      <span
                        className={`rounded-lg px-2 py-1 text-[11px] font-semibold ${post.is_published ? "bg-green-100 text-green-700" : "bg-slate-100 text-slate-600"}`}
                      >
                        {post.is_published ? "Đã đăng" : "Bản nháp"}
                      </span>
                    </div>
                    <p className="mt-2 line-clamp-2 text-[13px] text-[#5B6B79] dark:text-[#8996A4]">
                      {post.excerpt || "Chưa có mô tả ngắn"}
                    </p>
                    <div className="mt-3 flex items-center justify-between">
                      <span className="text-[11px] text-[#8996A4]">
                        {post.published_at
                          ? new Date(post.published_at).toLocaleString("vi-VN")
                          : new Date(post.created_at).toLocaleString("vi-VN")}
                      </span>
                      <div>
                        <button
                          onClick={() => show(post)}
                          className="mr-2 rounded-lg bg-cyan-50 p-2 text-cyan-600"
                        >
                          <Pencil className="size-4" />
                        </button>
                        <button
                          onClick={() => remove(post)}
                          className="rounded-lg bg-red-50 p-2 text-red-600"
                        >
                          <Trash2 className="size-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              ))}
              {posts.length === 0 && (
                <p className="py-14 text-center text-[#8996A4]">
                  Chưa có bài viết
                </p>
              )}
            </div>
          )}
        </section>
        <Modal
          open={open}
          onCancel={() => !saving && setOpen(false)}
          footer={null}
          width={850}
          title={`${editing ? "Sửa" : "Thêm"} bài viết`}
        >
          <form onSubmit={save} className="grid gap-3 pt-2 md:grid-cols-2">
            <label className="text-[12px] font-semibold md:col-span-2">
              Tiêu đề
              <input
                required
                value={form.title}
                onChange={(e) =>
                  setForm((v) => ({ ...v, title: e.target.value }))
                }
                className={`${INPUT} mt-1`}
              />
            </label>
            <label className="text-[12px] font-semibold">
              Tiêu đề ngắn
              <input
                value={form.short_title}
                onChange={(e) =>
                  setForm((v) => ({ ...v, short_title: e.target.value }))
                }
                className={`${INPUT} mt-1`}
              />
            </label>
            <label className="text-[12px] font-semibold">
              Slug
              <input
                value={form.slug}
                onChange={(e) =>
                  setForm((v) => ({ ...v, slug: e.target.value }))
                }
                className={`${INPUT} mt-1`}
              />
            </label>
            <label className="text-[12px] font-semibold md:col-span-2">
              Tags
              <input
                value={form.tags}
                onChange={(e) =>
                  setForm((v) => ({ ...v, tags: e.target.value }))
                }
                className={`${INPUT} mt-1`}
              />
            </label>
            <label className="text-[12px] font-semibold md:col-span-2">
              Mô tả ngắn
              <textarea
                value={form.excerpt}
                onChange={(e) =>
                  setForm((v) => ({ ...v, excerpt: e.target.value }))
                }
                className="mt-1 min-h-20 w-full rounded-xl border p-3 dark:border-[#3E4853] dark:bg-[#131920]"
              />
            </label>
            <label className="text-[12px] font-semibold md:col-span-2">
              Nội dung
              <textarea
                value={form.content}
                onChange={(e) =>
                  setForm((v) => ({ ...v, content: e.target.value }))
                }
                className="mt-1 min-h-64 w-full rounded-xl border p-3 dark:border-[#3E4853] dark:bg-[#131920]"
              />
            </label>
            <label className="text-[12px] font-semibold">
              Ảnh đại diện
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setFile(e.target.files?.[0] || null)}
                className="mt-1 block"
              />
            </label>
            <label className="flex items-center gap-2 self-end text-[12px] font-semibold">
              <input
                type="checkbox"
                checked={form.is_published}
                onChange={(e) =>
                  setForm((v) => ({ ...v, is_published: e.target.checked }))
                }
              />
              Xuất bản
            </label>
            <div className="flex justify-end gap-2 border-t pt-3 md:col-span-2 dark:border-[#3E4853]">
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-xl border px-4 dark:border-[#3E4853]"
              >
                Hủy
              </button>
              <button
                disabled={saving}
                className="rounded-xl bg-[#4680FF] px-4 py-2 font-semibold text-white"
              >
                Lưu
              </button>
            </div>
          </form>
        </Modal>
      </div>
    </AdminLayout>
  );
}
