import { NextRequest, NextResponse } from "next/server";
import { getLead, updateLead, addActivity } from "@/lib/db";
import { scoreLead } from "@/lib/claude";

export async function POST(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const lead = getLead(Number(id));
  if (!lead) return new NextResponse("Not found", { status: 404 });

  try {
    const { score, reasoning } = await scoreLead(lead);
    updateLead(lead.id, { score });
    addActivity({
      lead_id: lead.id,
      kind: "ai_score",
      content: `Score IA: ${score}\n\n${reasoning}`,
    });
    return NextResponse.json({ score, reasoning });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Erro ao pontuar";
    return new NextResponse(msg, { status: 500 });
  }
}
