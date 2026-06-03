import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const categories = await prisma.category.findMany({ orderBy: { source: "asc" } });
  // Build tree
  const map = new Map<string, any>();
  const roots: any[] = [];
  for (const c of categories) {
    map.set(c.id, { ...c, children: [] });
  }
  for (const c of categories) {
    const node = map.get(c.id);
    if (c.parentId && map.has(c.parentId)) {
      map.get(c.parentId).children.push(node);
    } else {
      roots.push(node);
    }
  }
  return NextResponse.json(roots);
}

export async function PUT(req: NextRequest) {
  const { id, name } = await req.json();
  if (!id || !name) return NextResponse.json({ error: "id and name required" }, { status: 400 });
  const cat = await prisma.category.update({ where: { id }, data: { name } });
  return NextResponse.json(cat);
}
