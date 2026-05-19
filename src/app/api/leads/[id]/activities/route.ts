import { NextRequest, NextResponse } from "next/server";
import { addActivity } from "@/lib/db";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await req.json();
  const activityId = addActivity({
    lead_id: Number(id),
    kind: body.kind || "note",
    channel: body.channel,
    content: body.content,
  });
  return NextResponse.json({ id: activityId });
}
