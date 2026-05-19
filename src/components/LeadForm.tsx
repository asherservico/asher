"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Lead } from "@/lib/types";
import { STATUS_LABELS, STATUS_ORDER } from "@/lib/types";

export default function LeadForm({ lead }: { lead?: Lead }) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    const formData = new FormData(e.currentTarget);
    const data: Record<string, unknown> = {};
    formData.forEach((v, k) => {
      data[k] = v === "" ? null : v;
    });
    if (data.score) data.score = Number(data.score);

    const url = lead ? `/api/leads/${lead.id}` : "/api/leads";
    const method = lead ? "PATCH" : "POST";
    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!res.ok) {
      const t = await res.text();
      setError(t || "Erro ao salvar");
      setSaving(false);
      return;
    }
    const json = await res.json();
    router.push(`/leads/${lead?.id ?? json.id}`);
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      {error && (
        <div className="rounded-md border border-red-900 bg-red-950/40 p-3 text-sm text-red-300">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Field label="Empresa *" name="company" defaultValue={lead?.company} required />
        <Field label="Website" name="website" defaultValue={lead?.website ?? ""} placeholder="https://..." />
        <Field label="Indústria / segmento" name="industry" defaultValue={lead?.industry ?? ""} placeholder="Ex: Máquinas agrícolas" />
        <Field label="Localização" name="location" defaultValue={lead?.location ?? ""} placeholder="Ex: Caxias do Sul/RS" />
        <Field label="Funcionários" name="employees" defaultValue={lead?.employees ?? ""} placeholder="Ex: 51-200" />
        <Field label="Faturamento" name="revenue" defaultValue={lead?.revenue ?? ""} placeholder="Ex: R$ 50-100M" />
      </div>

      <hr className="border-border" />

      <h3 className="text-sm font-semibold uppercase text-muted">Decisor</h3>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Field label="Nome" name="contact_name" defaultValue={lead?.contact_name ?? ""} />
        <Field label="Cargo" name="contact_role" defaultValue={lead?.contact_role ?? ""} placeholder="Ex: Diretor de Marketing" />
        <Field label="Email" name="contact_email" defaultValue={lead?.contact_email ?? ""} type="email" />
        <Field label="LinkedIn URL" name="contact_linkedin" defaultValue={lead?.contact_linkedin ?? ""} placeholder="https://linkedin.com/in/..." />
        <Field label="Telefone / WhatsApp" name="contact_phone" defaultValue={lead?.contact_phone ?? ""} />
        <Field label="Fonte do lead" name="source" defaultValue={lead?.source ?? ""} placeholder="Econodata / LinkedIn / Indicação..." />
      </div>

      <hr className="border-border" />

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div>
          <label className="label">Status</label>
          <select name="status" defaultValue={lead?.status ?? "new"} className="select">
            {STATUS_ORDER.map((s) => (
              <option key={s} value={s}>{STATUS_LABELS[s]}</option>
            ))}
          </select>
        </div>
        <Field label="Score (0-100)" name="score" defaultValue={String(lead?.score ?? 0)} type="number" />
        <Field label="Próximo follow-up" name="next_followup_at" defaultValue={lead?.next_followup_at ?? ""} type="date" />
      </div>

      <div>
        <label className="label">Notas / pesquisa</label>
        <textarea
          name="notes"
          rows={6}
          defaultValue={lead?.notes ?? ""}
          className="textarea"
          placeholder="Tudo que você pesquisou: o que vende, gatilhos de compra, posts recentes do decisor, observações sobre as campanhas atuais, etc."
        />
      </div>

      <div className="flex gap-2">
        <button type="submit" disabled={saving} className="btn btn-primary">
          {saving ? "Salvando..." : lead ? "Salvar alterações" : "Cadastrar lead"}
        </button>
      </div>
    </form>
  );
}

function Field({
  label,
  name,
  defaultValue,
  type = "text",
  placeholder,
  required,
}: {
  label: string;
  name: string;
  defaultValue?: string;
  type?: string;
  placeholder?: string;
  required?: boolean;
}) {
  return (
    <div>
      <label className="label">{label}</label>
      <input
        type={type}
        name={name}
        defaultValue={defaultValue}
        placeholder={placeholder}
        required={required}
        className="input"
      />
    </div>
  );
}
