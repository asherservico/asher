export type LeadStatus =
  | "new"
  | "researched"
  | "contacted"
  | "replied"
  | "meeting"
  | "proposal"
  | "won"
  | "lost";

export const STATUS_LABELS: Record<LeadStatus, string> = {
  new: "Novo",
  researched: "Pesquisado",
  contacted: "Contatado",
  replied: "Respondeu",
  meeting: "Reunião",
  proposal: "Proposta",
  won: "Cliente",
  lost: "Perdido",
};

export const STATUS_ORDER: LeadStatus[] = [
  "new",
  "researched",
  "contacted",
  "replied",
  "meeting",
  "proposal",
  "won",
  "lost",
];

export interface Lead {
  id: number;
  company: string;
  contact_name: string | null;
  contact_role: string | null;
  contact_email: string | null;
  contact_linkedin: string | null;
  contact_phone: string | null;
  website: string | null;
  industry: string | null;
  employees: string | null;
  revenue: string | null;
  location: string | null;
  notes: string | null;
  score: number;
  status: LeadStatus;
  source: string | null;
  next_followup_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface Activity {
  id: number;
  lead_id: number;
  kind: string;
  channel: string | null;
  content: string | null;
  created_at: string;
}

export type MessageKind =
  | "linkedin_connection"
  | "linkedin_followup"
  | "email_cold"
  | "email_followup_1"
  | "email_followup_2"
  | "email_breakup"
  | "whatsapp";

export const MESSAGE_KIND_LABELS: Record<MessageKind, string> = {
  linkedin_connection: "LinkedIn — Connection request (≤280 chars)",
  linkedin_followup: "LinkedIn — DM follow-up após conexão",
  email_cold: "Email — Cold (D0)",
  email_followup_1: "Email — Follow-up 1 (D+4)",
  email_followup_2: "Email — Follow-up 2 (D+14)",
  email_breakup: "Email — Breakup (D+30)",
  whatsapp: "WhatsApp — D+21",
};
