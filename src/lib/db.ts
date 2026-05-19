import Database from "better-sqlite3";
import path from "path";
import fs from "fs";
import type { Lead, Activity, LeadStatus } from "./types";
import { STATUS_ORDER } from "./types";

export type { Lead, Activity, LeadStatus } from "./types";
export { STATUS_LABELS, STATUS_ORDER } from "./types";

const DATA_DIR = path.join(process.cwd(), "data");
if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });

const DB_PATH = path.join(DATA_DIR, "crm.db");

declare global {
  // eslint-disable-next-line no-var
  var __db: Database.Database | undefined;
}

function getDb(): Database.Database {
  if (!global.__db) {
    global.__db = new Database(DB_PATH);
    global.__db.pragma("journal_mode = WAL");
    initSchema(global.__db);
  }
  return global.__db;
}

function initSchema(db: Database.Database) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS leads (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      company TEXT NOT NULL,
      contact_name TEXT,
      contact_role TEXT,
      contact_email TEXT,
      contact_linkedin TEXT,
      contact_phone TEXT,
      website TEXT,
      industry TEXT,
      employees TEXT,
      revenue TEXT,
      location TEXT,
      notes TEXT,
      score INTEGER DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'new',
      source TEXT,
      next_followup_at TEXT,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS activities (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      lead_id INTEGER NOT NULL,
      kind TEXT NOT NULL,
      channel TEXT,
      content TEXT,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (lead_id) REFERENCES leads(id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_leads_status ON leads(status);
    CREATE INDEX IF NOT EXISTS idx_leads_score ON leads(score);
    CREATE INDEX IF NOT EXISTS idx_activities_lead_id ON activities(lead_id);
  `);
}

export function listLeads(opts?: {
  status?: LeadStatus;
  search?: string;
}): Lead[] {
  const db = getDb();
  const where: string[] = [];
  const params: Record<string, unknown> = {};
  if (opts?.status) {
    where.push("status = @status");
    params.status = opts.status;
  }
  if (opts?.search) {
    where.push("(company LIKE @s OR contact_name LIKE @s OR industry LIKE @s)");
    params.s = `%${opts.search}%`;
  }
  const sql = `
    SELECT * FROM leads
    ${where.length ? "WHERE " + where.join(" AND ") : ""}
    ORDER BY score DESC, updated_at DESC
  `;
  return db.prepare(sql).all(params) as Lead[];
}

export function getLead(id: number): Lead | undefined {
  return getDb().prepare("SELECT * FROM leads WHERE id = ?").get(id) as
    | Lead
    | undefined;
}

export function getActivities(leadId: number): Activity[] {
  return getDb()
    .prepare(
      "SELECT * FROM activities WHERE lead_id = ? ORDER BY created_at DESC"
    )
    .all(leadId) as Activity[];
}

export function createLead(data: Partial<Lead>): number {
  const db = getDb();
  const stmt = db.prepare(`
    INSERT INTO leads (
      company, contact_name, contact_role, contact_email, contact_linkedin,
      contact_phone, website, industry, employees, revenue, location, notes,
      score, status, source, next_followup_at
    ) VALUES (
      @company, @contact_name, @contact_role, @contact_email, @contact_linkedin,
      @contact_phone, @website, @industry, @employees, @revenue, @location, @notes,
      @score, @status, @source, @next_followup_at
    )
  `);
  const result = stmt.run({
    company: data.company,
    contact_name: data.contact_name ?? null,
    contact_role: data.contact_role ?? null,
    contact_email: data.contact_email ?? null,
    contact_linkedin: data.contact_linkedin ?? null,
    contact_phone: data.contact_phone ?? null,
    website: data.website ?? null,
    industry: data.industry ?? null,
    employees: data.employees ?? null,
    revenue: data.revenue ?? null,
    location: data.location ?? null,
    notes: data.notes ?? null,
    score: data.score ?? 0,
    status: data.status ?? "new",
    source: data.source ?? null,
    next_followup_at: data.next_followup_at ?? null,
  });
  return Number(result.lastInsertRowid);
}

export function updateLead(id: number, data: Partial<Lead>): void {
  const current = getLead(id);
  if (!current) throw new Error("Lead não encontrado");
  const merged = { ...current, ...data, updated_at: new Date().toISOString() };
  getDb()
    .prepare(
      `UPDATE leads SET
        company=@company, contact_name=@contact_name, contact_role=@contact_role,
        contact_email=@contact_email, contact_linkedin=@contact_linkedin,
        contact_phone=@contact_phone, website=@website, industry=@industry,
        employees=@employees, revenue=@revenue, location=@location, notes=@notes,
        score=@score, status=@status, source=@source,
        next_followup_at=@next_followup_at, updated_at=@updated_at
      WHERE id=@id`
    )
    .run({ ...merged, id });
}

export function deleteLead(id: number): void {
  getDb().prepare("DELETE FROM leads WHERE id = ?").run(id);
}

export function addActivity(data: {
  lead_id: number;
  kind: string;
  channel?: string;
  content?: string;
}): number {
  const result = getDb()
    .prepare(
      `INSERT INTO activities (lead_id, kind, channel, content)
       VALUES (@lead_id, @kind, @channel, @content)`
    )
    .run({
      lead_id: data.lead_id,
      kind: data.kind,
      channel: data.channel ?? null,
      content: data.content ?? null,
    });
  return Number(result.lastInsertRowid);
}

export function metrics() {
  const db = getDb();
  const counts = db
    .prepare(
      `SELECT status, COUNT(*) as count FROM leads GROUP BY status`
    )
    .all() as { status: LeadStatus; count: number }[];
  const byStatus: Record<string, number> = {};
  for (const s of STATUS_ORDER) byStatus[s] = 0;
  for (const c of counts) byStatus[c.status] = c.count;

  const totalContacted = db
    .prepare(
      `SELECT COUNT(*) as c FROM leads WHERE status IN ('contacted','replied','meeting','proposal','won','lost')`
    )
    .get() as { c: number };
  const totalReplied = db
    .prepare(
      `SELECT COUNT(*) as c FROM leads WHERE status IN ('replied','meeting','proposal','won','lost')`
    )
    .get() as { c: number };
  const totalWon = byStatus.won;

  const replyRate =
    totalContacted.c > 0 ? (totalReplied.c / totalContacted.c) * 100 : 0;
  const winRate = totalContacted.c > 0 ? (totalWon / totalContacted.c) * 100 : 0;

  return {
    byStatus,
    total: Object.values(byStatus).reduce((a, b) => a + b, 0),
    replyRate,
    winRate,
  };
}
