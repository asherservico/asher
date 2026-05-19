import Link from "next/link";
import { listLeads, STATUS_LABELS, STATUS_ORDER, LeadStatus } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function LeadsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; q?: string }>;
}) {
  const sp = await searchParams;
  const status = (sp.status as LeadStatus) || undefined;
  const search = sp.q;
  const leads = listLeads({
    status: STATUS_ORDER.includes(status as LeadStatus) ? (status as LeadStatus) : undefined,
    search,
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Leads</h1>
          <p className="text-sm text-muted">{leads.length} resultado(s)</p>
        </div>
        <Link href="/leads/new" className="btn btn-primary">+ Novo lead</Link>
      </div>

      <form className="flex flex-wrap gap-2">
        <input
          type="text"
          name="q"
          placeholder="Buscar por empresa, nome, indústria..."
          defaultValue={search || ""}
          className="input max-w-md"
        />
        <select name="status" defaultValue={status || ""} className="select max-w-xs">
          <option value="">Todos os status</option>
          {STATUS_ORDER.map((s) => (
            <option key={s} value={s}>
              {STATUS_LABELS[s]}
            </option>
          ))}
        </select>
        <button type="submit" className="btn btn-secondary">Filtrar</button>
        {(search || status) && (
          <Link href="/leads" className="btn btn-secondary">Limpar</Link>
        )}
      </form>

      {leads.length === 0 ? (
        <div className="card text-center text-muted">
          Nenhum lead encontrado. <Link href="/leads/new" className="text-accent hover:underline">Adicionar →</Link>
        </div>
      ) : (
        <div className="overflow-hidden rounded-lg border border-border">
          <table className="w-full text-sm">
            <thead className="bg-panel text-muted">
              <tr>
                <th className="px-4 py-2 text-left">Empresa</th>
                <th className="px-4 py-2 text-left">Decisor</th>
                <th className="px-4 py-2 text-left">Indústria</th>
                <th className="px-4 py-2 text-left">Status</th>
                <th className="px-4 py-2 text-left">Score</th>
                <th className="px-4 py-2 text-left">Próx. follow-up</th>
              </tr>
            </thead>
            <tbody>
              {leads.map((l) => (
                <tr key={l.id} className="border-t border-border hover:bg-panel">
                  <td className="px-4 py-2 font-medium">
                    <Link href={`/leads/${l.id}`} className="hover:text-accent">
                      {l.company}
                    </Link>
                  </td>
                  <td className="px-4 py-2 text-muted">
                    {l.contact_name || "—"}
                    {l.contact_role ? <span className="text-xs"> · {l.contact_role}</span> : null}
                  </td>
                  <td className="px-4 py-2 text-muted">{l.industry || "—"}</td>
                  <td className="px-4 py-2">
                    <span className="badge">{STATUS_LABELS[l.status]}</span>
                  </td>
                  <td className="px-4 py-2">
                    <span className={`font-mono ${l.score >= 80 ? "text-accent" : l.score >= 60 ? "text-yellow-400" : "text-muted"}`}>
                      {l.score}
                    </span>
                  </td>
                  <td className="px-4 py-2 text-xs text-muted">
                    {l.next_followup_at ? new Date(l.next_followup_at).toLocaleDateString("pt-BR") : "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
