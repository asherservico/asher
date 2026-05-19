import { NextRequest, NextResponse } from "next/server";
import { createLead, listLeads } from "@/lib/db";

export async function GET() {
  return NextResponse.json(listLeads());
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  if (!body.company) {
    return new NextResponse("Campo 'company' é obrigatório", { status: 400 });
  }
  const id = createLead(body);
  return NextResponse.json({ id });
}
