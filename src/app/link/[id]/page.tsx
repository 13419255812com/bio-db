import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { parseTags } from "@/lib/utils";
import { ExternalLink, Copy, Share2 } from "lucide-react";

export const dynamic = "force-dynamic";

async function getData(id: string) {
  const link = await prisma.dataLink.findUnique({ where: { id } });
  if (!link || link.status === "disabled") return null;
  return link;
}

export default async function LinkDetailPage({ params }: { params: { id: string } }) {
  const link = await getData(params.id);
  if (!link) notFound();

  const tags = parseTags(link.tags);
  const shareUrl = `${process.env.NEXT_PUBLIC_URL || "http://localhost:3000"}/s/${link.shareToken}`;

  const sourceBadge: Record<string, string> = { GEO: "bg-blue-100 text-blue-700", TCGA: "bg-green-100 text-green-700" };

  return (
    <>
      <header className="border-b border-gray-200">
        <div className="max-w-4xl mx-auto px-4 h-14 flex items-center">
          <Link href="/" className="font-bold text-lg text-blue-600">Bio DB</Link>
          <span className="mx-2 text-gray-300">/</span>
          <Link href={`/category/${link.source}`} className="text-sm text-gray-500 hover:text-blue-600">{link.source}</Link>
          <span className="mx-2 text-gray-300">/</span>
          <span className="text-sm text-gray-400 truncate">{link.title}</span>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-8">
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <div className="flex items-start justify-between">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-2">
                <span className={`text-xs px-2 py-0.5 rounded-full ${sourceBadge[link.source] || "bg-gray-100 text-gray-600"}`}>
                  {link.source}
                </span>
                {tags.map((t) => (
                  <span key={t} className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">{t}</span>
                ))}
              </div>
              <h1 className="text-2xl font-bold text-gray-900">{link.title}</h1>
              <p className="text-sm text-gray-500 mt-1">{link.category}</p>
            </div>
          </div>

          {link.description && (
            <p className="mt-4 text-sm text-gray-600 leading-relaxed">{link.description}</p>
          )}

          <div className="mt-6 flex items-center gap-3 flex-wrap">
            <a
              href={`/api/links/${link.id}/click`}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-blue-600 text-white text-sm font-medium rounded-md hover:bg-blue-700 transition-colors"
            >
              <ExternalLink className="w-4 h-4" />
              打开原始链接
            </a>

            <button
              id="copy-link-btn"
              className="inline-flex items-center gap-2 px-4 py-2.5 border border-gray-300 text-sm rounded-md hover:bg-gray-50 transition-colors"
              title="复制原始链接"
            >
              <Copy className="w-4 h-4" />
              复制链接
            </button>

            <Link
              href={`/s/${link.shareToken}`}
              className="inline-flex items-center gap-2 px-4 py-2.5 border border-gray-300 text-sm rounded-md hover:bg-gray-50 transition-colors"
            >
              <Share2 className="w-4 h-4" />
              分享页面
            </Link>
          </div>

          <div className="mt-6 pt-4 border-t border-gray-100 text-xs text-gray-400 flex justify-between">
            <span>创建于 {new Date(link.createdAt).toLocaleString("zh-CN")}</span>
            <span>点击 {link.clickCount} 次 · 分享 {link.shareCount} 次</span>
          </div>
        </div>

        <script dangerouslySetInnerHTML={{
          __html: `document.getElementById("copy-link-btn")?.addEventListener("click",()=>{navigator.clipboard.writeText("${link.url}").then(()=>{const b=document.getElementById("copy-link-btn");b.textContent="已复制!";setTimeout(()=>b.textContent=String.fromCharCode(0x1F4CB)+" 复制链接",1500)})})`,
        }} />
      </main>
    </>
  );
}
