import { NextRequest, NextResponse } from "next/server";
import { classifyURL } from "@/lib/classify.service";

export async function POST(req: NextRequest) {
  const { url } = await req.json();
  if (!url) return NextResponse.json({ error: "URL is required" }, { status: 400 });
  const result = await classifyURL(url);
  return NextResponse.json(result);
}
