import { NextRequest, NextResponse } from "next/server";
import { deleteLead, getLead, updateLead, addActivity } from "@/lib/db";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const lead = getLead(Number(id));
  if (!lead) return new NextResponse("Not found", { status: 404 });
  return NextResponse.json(lead);
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await req.json();
  const current = getLead(Number(id));
  if (!current) return new NextResponse("Not found", { status: 404 });

  updateLead(Number(id), body);

  if (body.status && body.status !== current.status) {
    addActivity({
      lead_id: Number(id),
      kind: "status_change",
      content: `${current.status} → ${body.status}`,
    });
  }

  return NextResponse.json({ ok: true });
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  deleteLead(Number(id));
  return NextResponse.json({ ok: true });
}
