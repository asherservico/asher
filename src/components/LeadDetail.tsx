"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Lead, Activity, LeadStatus, MessageKind } from "@/lib/types";
import { STATUS_LABELS, STATUS_ORDER, MESSAGE_KIND_LABELS } from "@/lib/types";
import LeadForm from "./LeadForm";

const MESSAGE_KINDS = Object.keys(MESSAGE_KIND_LABELS) as MessageKind[];

export default function LeadDetail({
  lead,
  activities,
}: {
  lead: Lead;
  activities: Activity[];
}) {
  const router = useRouter();
  const [tab, setTab] = useState<"overview" | "edit">("overview");
  const [kind, setKind] = useState<MessageKind>("email_cold");
  const [extra, setExtra] = useState("");
  const [generating, setGenerating] = useState(false);
  const [generated, setGenerated] = useState<string | null>(null);
  const [scoring, setScoring] = useState(false);
  const [scoreInfo, setScoreInfo] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  async function generate() {
    setGenerating(true);
    setGenerated(null);
    const res = await fetch("/api/generate-message", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ leadId: lead.id, kind, extraContext: extra }),
    });
    if (!res.ok) {
      const t = await res.text();
      setGenerated(`ERRO: ${t}`);
      setGenerating(false);
      return;
    }
    const json = await res.json();
    setGenerated(json.message);
    setGenerating(false);
    router.refresh();
  }

  async function copy() {
    if (!generated) return;
    await navigator.clipboard.writeText(generated);
  }

  async function score() {
    setScoring(true);
    setScoreInfo(null);
    const res = await fetch(`/api/leads/${lead.id}/score`, { method: "POST" });
    if (!res.ok) {
      setScoreInfo("Erro ao pontuar");
      setScoring(false);
      return;
    }
    const json = await res.json();
    setScoreInfo(`Score: ${json.score}\n\n${json.reasoning}`);
    setScoring(false);
    router.refresh();
  }

  async function updateStatus(newStatus: LeadStatus) {
    await fetch(`/api/leads/${lead.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: newStatus }),
    });
    router.refresh();
  }

  async function logActivity() {
    const content = window.prompt("Descreva a atividade (ex: 'enviou cold email', 'respondeu pedindo proposta'):");
    if (!content) return;
    await fetch(`/api/leads/${lead.id}/activities`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind: "note", content }),
    });
    router.refresh();
  }

  async function remove() {
    if (!confirm("Deletar este lead? Essa ação é irreversível.")) return;
    setDeleting(true);
    await fetch(`/api/leads/${lead.id}`, { method: "DELETE" });
    router.push("/leads");
    router.refresh();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2 border-b border-border pb-3">
        <TabBtn active={tab === "overview"} onClick={() => setTab("overview")}>Visão geral</TabBtn>
        <TabBtn active={tab === "edit"} onClick={() => setTab("edit")}>Editar</TabBtn>
        <div className="ml-auto flex gap-2">
          <button onClick={remove} disabled={deleting} className="btn btn-danger">
            {deleting ? "Deletando..." : "Deletar"}
          </button>
        </div>
      </div>

      {tab === "edit" && <LeadForm lead={lead} />}

      {tab === "overview" && (
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="space-y-6">
            <div className="card space-y-2 text-sm">
              <Row k="Website" v={lead.website} link />
              <Row k="LinkedIn" v={lead.contact_linkedin} link />
              <Row k="Email" v={lead.contact_email} />
              <Row k="Telefone" v={lead.contact_phone} />
              <Row k="Indústria" v={lead.industry} />
              <Row k="Localização" v={lead.location} />
              <Row k="Funcionários" v={lead.employees} />
              <Row k="Faturamento" v={lead.revenue} />
              <Row k="Fonte" v={lead.source} />
              <Row k="Próximo follow-up" v={lead.next_followup_at ? new Date(lead.next_followup_at).toLocaleDateString("pt-BR") : null} />
            </div>

            <div className="card">
              <h3 className="mb-2 text-sm font-semibold uppercase text-muted">Mudar status</h3>
              <div className="flex flex-wrap gap-1">
                {STATUS_ORDER.map((s) => (
                  <button
                    key={s}
                    onClick={() => updateStatus(s)}
                    className={`btn ${lead.status === s ? "btn-primary" : "btn-secondary"} !px-3 !py-1 !text-xs`}
                  >
                    {STATUS_LABELS[s]}
                  </button>
                ))}
              </div>
            </div>

            <div className="card">
              <h3 className="mb-2 text-sm font-semibold uppercase text-muted">Notas / pesquisa</h3>
              <pre className="whitespace-pre-wrap text-sm text-neutral-300">
                {lead.notes || "Sem notas. Vá na aba Editar pra adicionar."}
              </pre>
            </div>

            <div className="card">
              <div className="mb-2 flex items-center justify-between">
                <h3 className="text-sm font-semibold uppercase text-muted">Histórico</h3>
                <button onClick={logActivity} className="btn btn-secondary !px-3 !py-1 !text-xs">
                  + Log
                </button>
              </div>
              {activities.length === 0 ? (
                <p className="text-sm text-muted">Sem atividades registradas.</p>
              ) : (
                <ul className="space-y-2 text-sm">
                  {activities.map((a) => (
                    <li key={a.id} className="border-l-2 border-border pl-3">
                      <div className="text-xs text-muted">
                        {new Date(a.created_at).toLocaleString("pt-BR")} · {a.kind}
                        {a.channel ? ` · ${a.channel}` : ""}
                      </div>
                      <pre className="mt-1 whitespace-pre-wrap text-neutral-300">
                        {a.content}
                      </pre>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          <div className="space-y-6">
            <div className="card">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="text-sm font-semibold uppercase text-muted">
                  🤖 Gerar mensagem com IA
                </h3>
                <button onClick={score} disabled={scoring} className="btn btn-secondary !px-3 !py-1 !text-xs">
                  {scoring ? "Pontuando..." : "Re-pontuar"}
                </button>
              </div>

              {scoreInfo && (
                <pre className="mb-3 whitespace-pre-wrap rounded bg-neutral-900 p-3 text-xs text-neutral-300">
                  {scoreInfo}
                </pre>
              )}

              <label className="label">Tipo de mensagem</label>
              <select
                value={kind}
                onChange={(e) => setKind(e.target.value as MessageKind)}
                className="select mb-3"
              >
                {MESSAGE_KINDS.map((k) => (
                  <option key={k} value={k}>{MESSAGE_KIND_LABELS[k]}</option>
                ))}
              </select>

              <label className="label">Contexto extra (opcional)</label>
              <textarea
                value={extra}
                onChange={(e) => setExtra(e.target.value)}
                rows={3}
                placeholder="Ex: 'Acabou de postar sobre nova planta', 'vi anúncio Meta com vídeo institucional'..."
                className="textarea mb-3"
              />

              <button onClick={generate} disabled={generating} className="btn btn-primary w-full">
                {generating ? "Gerando..." : "Gerar mensagem"}
              </button>

              {generated && (
                <div className="mt-4 space-y-2">
                  <div className="rounded-md border border-border bg-neutral-900 p-3 text-sm">
                    <pre className="whitespace-pre-wrap font-sans text-neutral-100">{generated}</pre>
                  </div>
                  <button onClick={copy} className="btn btn-secondary w-full !text-xs">
                    Copiar pra área de transferência
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function Row({ k, v, link }: { k: string; v: string | null; link?: boolean }) {
  return (
    <div className="flex gap-2">
      <div className="w-32 shrink-0 text-xs uppercase text-muted">{k}</div>
      <div className="text-neutral-200">
        {v ? (
          link ? (
            <a href={v.startsWith("http") ? v : `https://${v}`} target="_blank" rel="noreferrer" className="text-accent hover:underline">
              {v}
            </a>
          ) : (
            v
          )
        ) : (
          <span className="text-muted">—</span>
        )}
      </div>
    </div>
  );
}

function TabBtn({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={`btn ${active ? "btn-primary" : "btn-secondary"}`}
    >
      {children}
    </button>
  );
}
