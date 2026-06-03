import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { SearchBar, LinkCard } from "@/components/portal";

export const dynamic = "force-dynamic";

async function getData(source: string, search?: string) {
  const where: any = { status: "active" };
  if (source === "other") {
    where.source = { notIn: ["GEO", "TCGA"] };
  } else {
    where.source = source;
  }
  if (search) where.title = { contains: search };

  const [links, categories] = await Promise.all([
    prisma.dataLink.findMany({ where, orderBy: { createdAt: "desc" }, take: 50 }),
    prisma.category.findMany({
      where: source === "other" ? { source: { notIn: ["GEO", "TCGA"] } } : { source },
      orderBy: { name: "asc" },
    }),
  ]);

  // Build tree
  const map = new Map<string, any>();
  const catRoots: any[] = [];
  for (const c of categories) {
    map.set(c.id, { ...c, children: [] });
  }
  for (const c of categories) {
    const node = map.get(c.id);
    if (c.parentId && map.has(c.parentId)) {
      map.get(c.parentId).children.push(node);
    } else {
      catRoots.push(node);
    }
  }

  return { links, catRoots };
}

export default async function CategoryPage({
  params,
  searchParams,
}: {
  params: { source: string };
  searchParams: { search?: string };
}) {
  const source = params.source;
  const sourceLabel = source === "other" ? "其他来源" : source;
  const { links, catRoots } = await getData(source, searchParams.search);

  const renderTree = (nodes: any[], depth: number = 0) => (
    <div>
      {nodes.map((node) => (
        <div key={node.id}>
          <div className="py-1 text-sm flex items-center gap-1" style={{ paddingLeft: depth * 12 }}>
            <span className="text-gray-700">{node.name}</span>
            <span className="text-xs text-gray-400">({node.count})</span>
          </div>
          {node.children?.length > 0 && renderTree(node.children, depth + 1)}
        </div>
      ))}
    </div>
  );

  return (
    <>
      <header className="border-b border-gray-200">
        <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between">
          <Link href="/" className="font-bold text-lg text-blue-600">Bio DB</Link>
          <SearchBar />
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8">
        <div className="flex gap-6">
          <aside className="w-48 shrink-0">
            <h2 className="font-semibold text-sm text-gray-500 mb-3">分类浏览</h2>
            <div className="mb-4">
              <Link href="/" className="text-sm text-blue-600 hover:underline">← 返回首页</Link>
            </div>
            {renderTree(catRoots)}
          </aside>

          <div className="flex-1 min-w-0">
            <h1 className="text-xl font-bold mb-4">{sourceLabel} 数据库</h1>

            {searchParams.search && (
              <p className="text-sm text-gray-500 mb-4">搜索: &ldquo;{searchParams.search}&rdquo; ({links.length} 条结果)</p>
            )}

            {links.length > 0 ? (
              <div className="grid gap-3 md:grid-cols-2">
                {links.map((link) => <LinkCard key={link.id} link={link} />)}
              </div>
            ) : (
              <div className="text-center py-12 text-sm text-gray-400">暂无数据</div>
            )}
          </div>
        </div>
      </main>
    </>
  );
}
