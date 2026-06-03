import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { SearchBar, CategoryGrid, LinkCard } from "@/components/portal";

export const dynamic = "force-dynamic";

async function getData() {
  const [latestLinks, geoCount, tcgaCount, otherCount] = await Promise.all([
    prisma.dataLink.findMany({ where: { status: "active" }, orderBy: { createdAt: "desc" }, take: 10 }),
    prisma.dataLink.count({ where: { status: "active", source: "GEO" } }),
    prisma.dataLink.count({ where: { status: "active", source: "TCGA" } }),
    prisma.dataLink.count({ where: { status: "active", source: { notIn: ["GEO", "TCGA"] } } }),
  ]);
  return { latestLinks, geoCount, tcgaCount, otherCount };
}

export default async function HomePage() {
  const { latestLinks, geoCount, tcgaCount, otherCount } = await getData();

  return (
    <>
      <header className="border-b border-gray-200">
        <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between">
          <Link href="/" className="font-bold text-lg text-blue-600">Bio DB</Link>
          <SearchBar />
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8 space-y-8">
        <section>
          <h1 className="text-2xl font-bold mb-4">生物数据库导航</h1>
          <CategoryGrid geoCount={geoCount} tcgaCount={tcgaCount} otherCount={otherCount} />
        </section>

        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-700">最新数据</h2>
            <Link href="/category/GEO" className="text-sm text-blue-600 hover:underline">浏览全部</Link>
          </div>
          {latestLinks.length > 0 ? (
            <div className="grid gap-3 md:grid-cols-2">
              {latestLinks.map((link) => <LinkCard key={link.id} link={link} />)}
            </div>
          ) : (
            <p className="text-sm text-gray-400">暂无数据</p>
          )}
        </section>
      </main>
    </>
  );
}
