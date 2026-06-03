import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { parseTags } from "@/lib/utils";

interface Props {
  link: {
    id: string;
    title: string;
    description: string | null;
    source: string;
    url: string;
    tags: string;
    createdAt: Date;
  };
}

const sourceBadge: Record<string, string> = {
  GEO: "bg-blue-100 text-blue-700",
  TCGA: "bg-green-100 text-green-700",
};

export function LinkCard({ link }: Props) {
  const tags = parseTags(link.tags);

  return (
    <div className="border border-gray-200 rounded-lg p-4 hover:border-gray-300 transition-colors">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <Link href={`/link/${link.id}`} className="font-medium text-blue-600 hover:underline block truncate">
            {link.title}
          </Link>
          {link.description && (
            <p className="text-sm text-gray-500 mt-1 line-clamp-2">{link.description}</p>
          )}
        </div>
        <a href={link.url} target="_blank" rel="noopener noreferrer" className="shrink-0 text-gray-400 hover:text-blue-600">
          <ExternalLink className="w-4 h-4" />
        </a>
      </div>
      <div className="flex items-center gap-2 mt-3 flex-wrap">
        <span className={`text-xs px-2 py-0.5 rounded-full ${sourceBadge[link.source] || "bg-gray-100 text-gray-600"}`}>
          {link.source}
        </span>
        {tags.slice(0, 3).map((t) => (
          <span key={t} className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">{t}</span>
        ))}
        <span className="text-xs text-gray-400 ml-auto">{new Date(link.createdAt).toLocaleDateString("zh-CN")}</span>
      </div>
    </div>
  );
}
