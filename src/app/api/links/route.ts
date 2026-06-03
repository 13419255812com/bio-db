import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { classifyURL, syncCategory } from "@/lib/classify.service";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const search = searchParams.get("search") || "";
  const source = searchParams.get("source") || "";
  const category = searchParams.get("category") || "";
  const status = searchParams.get("status") || "active";

  const where: any = { status };
  if (search) where.title = { contains: search };
  if (source) where.source = source;
  if (category) where.category = { contains: category };

  const [items, total] = await Promise.all([
    prisma.dataLink.findMany({ where, orderBy: { createdAt: "desc" }, take: 100 }),
    prisma.dataLink.count({ where }),
  ]);

  return NextResponse.json({ items, total });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const url = body.url;

    if (!url) return NextResponse.json({ error: "URL is required" }, { status: 400 });

    // Classify
    const result = await classifyURL(url);

    // Create DataLink
    const link = await prisma.dataLink.create({
      data: {
        title: result.title,
        description: result.description || null,
        url,
        source: result.source,
        category: result.category,
        tags: JSON.stringify(result.tags),
      },
    });

    // Sync category tree
    await syncCategory(result.source, result.category);

    return NextResponse.json(link, { status: 201 });
  } catch (e: any) {
    return NextResponse.json({ error: e.message || "创建失败" }, { status: 500 });
  }
}
