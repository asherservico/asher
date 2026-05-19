import { NextRequest, NextResponse } from "next/server";
import { getLead, addActivity } from "@/lib/db";
import { generateMessage, type MessageKind } from "@/lib/claude";

export async function POST(req: NextRequest) {
  const body = await req.json();
  const leadId = Number(body.leadId);
  const kind = body.kind as MessageKind;
  const extraContext = body.extraContext as string | undefined;

  const lead = getLead(leadId);
  if (!lead) return new NextResponse("Lead não encontrado", { status: 404 });

  try {
    const message = await generateMessage({ lead, kind, extraContext });
    addActivity({
      lead_id: leadId,
      kind: "ai_message",
      channel: kind,
      content: message,
    });
    return NextResponse.json({ message });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Erro ao gerar mensagem";
    return new NextResponse(msg, { status: 500 });
  }
}
