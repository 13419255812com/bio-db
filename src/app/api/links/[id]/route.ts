import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  const link = await prisma.dataLink.findUnique({ where: { id: params.id } });
  if (!link || link.status === "disabled") return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(link);
}

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  const body = await req.json();
  const update: any = {};
  if (body.title !== undefined) update.title = body.title;
  if (body.description !== undefined) update.description = body.description;
  if (body.url !== undefined) update.url = body.url;
  if (body.source !== undefined) update.source = body.source;
  if (body.category !== undefined) update.category = body.category;
  if (body.tags !== undefined) update.tags = JSON.stringify(body.tags);
  if (body.status !== undefined) update.status = body.status;

  const link = await prisma.dataLink.update({ where: { id: params.id }, data: update });
  return NextResponse.json(link);
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  await prisma.dataLink.update({ where: { id: params.id }, data: { status: "disabled" } });
  return NextResponse.json({ ok: true });
}
