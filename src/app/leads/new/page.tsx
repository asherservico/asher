import LeadForm from "@/components/LeadForm";

export default function NewLeadPage() {
  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Novo lead</h1>
        <p className="text-sm text-muted">
          Cadastre uma empresa para entrar na sua fila de prospecção.
        </p>
      </div>
      <LeadForm />
    </div>
  );
}
