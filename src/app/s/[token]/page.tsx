import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { ExternalLink, Copy } from "lucide-react";

export const dynamic = "force-dynamic";

async function getData(token: string) {
  const link = await prisma.dataLink.findUnique({ where: { shareToken: token } });
  if (!link || link.status === "disabled") return null;
  await prisma.dataLink.update({ where: { id: link.id }, data: { shareCount: { increment: 1 } } });
  return link;
}

export default async function SharePage({ params }: { params: { token: string } }) {
  const link = await getData(params.token);
  if (!link) notFound();

  const sourceBadge: Record<string, string> = { GEO: "bg-blue-100 text-blue-700", TCGA: "bg-green-100 text-green-700" };

  return (
    <main className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="w-full max-w-lg bg-white border border-gray-200 rounded-lg p-6 shadow-sm">
        <div className="text-center mb-6">
          <div className="inline-flex items-center gap-1.5 text-blue-600 mb-2">
            <ExternalLink className="w-5 h-5" />
            <span className="font-bold">Bio DB 分享</span>
          </div>
          <h1 className="text-xl font-bold text-gray-900 mt-2">{link.title}</h1>
          <p className="text-sm text-gray-500 mt-1">
            <span className={`inline-block text-xs px-2 py-0.5 rounded-full ${sourceBadge[link.source] || "bg-gray-100 text-gray-600"}`}>
              {link.source}
            </span>
            <span className="mx-1">·</span>
            {link.category}
          </p>
        </div>

        {link.description && (
          <p className="text-sm text-gray-600 mb-6 leading-relaxed">{link.description}</p>
        )}

        <div className="flex flex-col gap-3">
          <a
            href={`/api/links/${link.id}/click`}
            className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-blue-600 text-white font-medium rounded-md hover:bg-blue-700 text-center text-lg transition-colors"
          >
            <ExternalLink className="w-5 h-5" />
            访问原始数据
          </a>

          <button
            id="share-copy-btn"
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 border border-gray-300 text-sm rounded-md hover:bg-gray-50 transition-colors"
          >
            <Copy className="w-4 h-4" />
            复制链接
          </button>
        </div>

        <p className="text-center text-xs text-gray-400 mt-6">
          由 <Link href="/" className="text-blue-600 hover:underline">Bio DB</Link> 提供
        </p>
      </div>

      <script dangerouslySetInnerHTML={{
        __html: `document.getElementById("share-copy-btn")?.addEventListener("click",()=>{navigator.clipboard.writeText("${link.url}").then(()=>{const b=document.getElementById("share-copy-btn");b.textContent="已复制!";setTimeout(()=>b.textContent=String.fromCharCode(0x1F4CB)+" 复制链接",1500)})})`,
      }} />
    </main>
  );
}
