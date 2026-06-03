import Link from "next/link";
import { Database, FolderOpen } from "lucide-react";

interface Props {
  geoCount: number;
  tcgaCount: number;
  otherCount: number;
}

const cards = [
  { source: "GEO", label: "GEO 数据库", desc: "Gene Expression Omnibus", icon: Database, countRef: (p: Props) => p.geoCount, color: "bg-blue-50 border-blue-200 text-blue-700 hover:bg-blue-100" },
  { source: "TCGA", label: "TCGA 数据库", desc: "The Cancer Genome Atlas", icon: Database, countRef: (p: Props) => p.tcgaCount, color: "bg-green-50 border-green-200 text-green-700 hover:bg-green-100" },
  { source: "其他", label: "其他来源", desc: "SRA / ENCODE / 自定义", icon: FolderOpen, countRef: (p: Props) => p.otherCount, color: "bg-purple-50 border-purple-200 text-purple-700 hover:bg-purple-100" },
];

export function CategoryGrid(props: Props) {
  return (
    <div className="grid gap-4 sm:grid-cols-3">
      {cards.map((c) => {
        const Icon = c.icon;
        const count = c.countRef(props);
        return (
          <Link
            key={c.source}
            href={c.source === "其他" ? "/category/other" : `/category/${c.source}`}
            className={`rounded-lg border p-4 transition-colors ${c.color}`}
          >
            <div className="flex items-center gap-3">
              <Icon className="w-8 h-8 opacity-60" />
              <div>
                <div className="font-semibold">{c.label}</div>
                <div className="text-sm opacity-70">{c.desc}</div>
              </div>
            </div>
            <div className="mt-3 text-sm">
              共 <span className="font-bold text-lg">{count}</span> 条数据
            </div>
          </Link>
        );
      })}
    </div>
  );
}
