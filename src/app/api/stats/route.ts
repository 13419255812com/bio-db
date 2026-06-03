import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const [total, geoCount, tcgaCount, otherCount, recent] = await Promise.all([
    prisma.dataLink.count({ where: { status: "active" } }),
    prisma.dataLink.count({ where: { status: "active", source: "GEO" } }),
    prisma.dataLink.count({ where: { status: "active", source: "TCGA" } }),
    prisma.dataLink.count({ where: { status: "active", source: { notIn: ["GEO", "TCGA"] } } }),
    prisma.dataLink.findMany({ orderBy: { createdAt: "desc" }, take: 5, select: { id: true, title: true, source: true, createdAt: true } }),
  ]);

  return NextResponse.json({ total, geo: geoCount, tcga: tcgaCount, other: otherCount, recent });
}
