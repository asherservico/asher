import Link from "next/link";
import { metrics, listLeads, STATUS_LABELS, STATUS_ORDER } from "@/lib/db";

export const dynamic = "force-dynamic";

export default function Dashboard() {
  const m = metrics();
  const hot = listLeads().filter((l) => l.score >= 60 && l.status !== "won" && l.status !== "lost").slice(0, 10);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <p className="text-sm text-muted">
          Visão geral do pipeline e leads prioritários.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <Stat label="Total de leads" value={m.total} />
        <Stat label="Taxa de resposta" value={`${m.replyRate.toFixed(1)}%`} />
        <Stat label="Taxa de fechamento" value={`${m.winRate.toFixed(1)}%`} />
        <Stat label="Clientes ganhos" value={m.byStatus.won || 0} />
      </div>

      <section>
        <h2 className="mb-3 text-lg font-semibold">Funil</h2>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4 lg:grid-cols-8">
          {STATUS_ORDER.map((s) => (
            <Link
              key={s}
              href={`/leads?status=${s}`}
              className="card hover:border-accent"
            >
              <div className="text-xs uppercase text-muted">
                {STATUS_LABELS[s]}
              </div>
              <div className="mt-1 text-2xl font-bold">
                {m.byStatus[s] || 0}
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-semibold">🔥 Leads prioritários (score ≥ 60)</h2>
          <Link href="/leads" className="text-sm text-accent hover:underline">
            Ver todos →
          </Link>
        </div>
        {hot.length === 0 ? (
          <div className="card text-sm text-muted">
            Nenhum lead com score alto ainda. <Link href="/leads/new" className="text-accent hover:underline">Cadastre o primeiro →</Link>
          </div>
        ) : (
          <div className="overflow-hidden rounded-lg border border-border">
            <table className="w-full text-sm">
              <thead className="bg-panel text-muted">
                <tr>
                  <th className="px-4 py-2 text-left">Empresa</th>
                  <th className="px-4 py-2 text-left">Decisor</th>
                  <th className="px-4 py-2 text-left">Status</th>
                  <th className="px-4 py-2 text-left">Score</th>
                </tr>
              </thead>
              <tbody>
                {hot.map((l) => (
                  <tr key={l.id} className="border-t border-border hover:bg-panel">
                    <td className="px-4 py-2">
                      <Link href={`/leads/${l.id}`} className="hover:text-accent">
                        {l.company}
                      </Link>
                    </td>
                    <td className="px-4 py-2 text-muted">
                      {l.contact_name || "—"} {l.contact_role ? `· ${l.contact_role}` : ""}
                    </td>
                    <td className="px-4 py-2">
                      <span className="badge">{STATUS_LABELS[l.status]}</span>
                    </td>
                    <td className="px-4 py-2 font-mono text-accent">{l.score}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="card">
      <div className="text-xs uppercase text-muted">{label}</div>
      <div className="mt-1 text-3xl font-bold">{value}</div>
    </div>
  );
}
