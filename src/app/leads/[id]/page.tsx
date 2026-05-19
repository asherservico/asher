import { notFound } from "next/navigation";
import Link from "next/link";
import { getLead, getActivities, STATUS_LABELS } from "@/lib/db";
import LeadDetail from "@/components/LeadDetail";

export const dynamic = "force-dynamic";

export default async function LeadPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const lead = getLead(Number(id));
  if (!lead) notFound();
  const activities = getActivities(lead.id);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <Link href="/leads" className="text-xs text-muted hover:text-accent">
            ← Voltar pra leads
          </Link>
          <h1 className="text-2xl font-bold">{lead.company}</h1>
          <p className="text-sm text-muted">
            {lead.contact_name || "Decisor não identificado"}
            {lead.contact_role ? ` · ${lead.contact_role}` : ""}
            {" · "}
            <span className="badge">{STATUS_LABELS[lead.status]}</span>
            <span className="ml-2 font-mono text-accent">Score {lead.score}</span>
          </p>
        </div>
      </div>

      <LeadDetail lead={lead} activities={activities} />
    </div>
  );
}
