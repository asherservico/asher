import Anthropic from "@anthropic-ai/sdk";
import type { Lead, MessageKind } from "./types";

export type { MessageKind } from "./types";
export { MESSAGE_KIND_LABELS } from "./types";

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

const AGENCY_NAME = process.env.AGENCY_NAME || "Sua Agência";
const AGENCY_OWNER = process.env.AGENCY_OWNER_NAME || "[Seu Nome]";
const AGENCY_PITCH =
  process.env.AGENCY_PITCH ||
  "Agência de tráfego pago especializada em indústria B2B. Geramos pipeline qualificado via Google Ads + LinkedIn Ads.";
const AGENCY_CASES = process.env.AGENCY_CASES || "";

const KIND_INSTRUCTIONS: Record<MessageKind, string> = {
  linkedin_connection: `
Gere uma nota de connection request no LinkedIn em português brasileiro.
REGRAS:
- Máximo 280 caracteres (limite real do LinkedIn é 300, deixe margem)
- Comece com um gatilho ESPECÍFICO sobre a empresa/decisor (algo que você observou)
- Mencione brevemente o que você faz (1 frase curta)
- Termine com pergunta simples ("Faz sentido conectar?")
- NÃO inclua link, pitch de venda, ou "Calendly"
- Soe humano, direto, profissional`,

  linkedin_followup: `
Gere uma DM de follow-up no LinkedIn em português brasileiro, para enviar 2-4 dias após o aceite da conexão.
REGRAS:
- Entre 400-700 caracteres
- Agradeça brevemente o aceite (1 linha)
- Mostre que você pesquisou a empresa (observação específica)
- Ofereça VALOR (insight, recurso, mini-auditoria) — NÃO pitch
- Termine com pergunta aberta
- Sem link na primeira DM`,

  email_cold: `
Gere um cold email completo em português brasileiro (assunto + corpo).
REGRAS:
- Assunto: máximo 50 caracteres, sem CAPS, sem emoji, soe pessoal
- Corpo: 80-130 palavras, máximo
- Linha 1: gatilho ULTRA específico (mostra pesquisa)
- Parágrafo 2: observação/dor (sem se vender ainda)
- Parágrafo 3: o que você faz em 1 frase, com prova breve
- CTA: pergunta simples respondível com "sim/não" (ex: "Posso te mandar uma análise em vídeo de 5min?")
- Assinatura: nome + cargo + agência (sem imagem)
- Opcional: PS curto com segundo gancho

Formato de saída:
**Assunto:** [assunto aqui]

[corpo do email]`,

  email_followup_1: `
Gere um email de follow-up 1 (a enviar 4 dias após o cold email) em português brasileiro.
REGRAS:
- Assunto: "Re: [assunto original]" — instrua o usuário a substituir
- NÃO seja "checando" — adicione VALOR novo (insight, benchmark, recurso)
- Máximo 100 palavras
- Termine deixando a porta aberta, sem pressão`,

  email_followup_2: `
Gere um email de follow-up 2 (a enviar 14 dias após o cold email) em português brasileiro.
REGRAS:
- Compartilhe um CASE ou prova social específica
- Use números concretos quando possível
- CTA: ofereça enviar material (vídeo, PDF) com resposta simples
- Máximo 130 palavras`,

  email_breakup: `
Gere um breakup email (última mensagem da sequência, ~D+30) em português brasileiro.
REGRAS:
- Tom: respeitoso, sem mágoa
- Diga claramente que vai parar de procurar
- Deixe canal aberto pra futuro
- Máximo 80 palavras
- Pode incluir pergunta sutil ("é só não ser o momento certo, ou não sou o parceiro certo?")`,

  whatsapp: `
Gere uma mensagem de WhatsApp em português brasileiro, para enviar ~D+21.
REGRAS:
- Tom mais informal mas profissional
- Mencione que já tentou contato (email/LinkedIn)
- Resumo em 1 linha do que faz
- CTA simples: "topa um papo de 15 min?"
- Máximo 350 caracteres
- Sem emoji`,
};

export async function generateMessage(opts: {
  lead: Lead;
  kind: MessageKind;
  extraContext?: string;
}): Promise<string> {
  const { lead, kind, extraContext } = opts;

  const systemPrompt = `Você é um especialista em copywriting de outbound B2B para o mercado brasileiro de indústria.
Está escrevendo em nome de ${AGENCY_OWNER}, dono(a) da ${AGENCY_NAME}.

CONTEXTO DA AGÊNCIA:
${AGENCY_PITCH}

${AGENCY_CASES ? `CASES DE REFERÊNCIA:\n${AGENCY_CASES}` : ""}

PÚBLICO-ALVO: gestores de marketing, diretores comerciais e CEOs de indústria B2B brasileira (máquinas, equipamentos, autopeças, química, metalurgia, plásticos técnicos, insumos industriais).

DOR PRINCIPAL DO PÚBLICO: dependência de feira como única fonte de lead, marketing digital que não gera SQL qualificado, time comercial reclamando de lead frio.

PRINCÍPIOS DE COPY:
- Específico > genérico (cita coisas observadas da empresa)
- Humano > robótico (lê em voz alta sem soar comercial)
- Direto > rebuscado (vai ao ponto rápido)
- Valor antes de pitch (na 1ª mensagem nunca vende, gera curiosidade)
- ZERO clichês de vendedor ("rapidinho", "tomar 15 min", "espero não estar incomodando", "vai mudar seu jogo")`;

  const userPrompt = `Gere a mensagem para o lead abaixo.

TIPO DE MENSAGEM:
${KIND_INSTRUCTIONS[kind]}

DADOS DO LEAD:
- Empresa: ${lead.company}
- Decisor: ${lead.contact_name || "[não identificado]"}
- Cargo: ${lead.contact_role || "[não identificado]"}
- Setor/indústria: ${lead.industry || "[não informado]"}
- Site: ${lead.website || "[não informado]"}
- Funcionários: ${lead.employees || "[não informado]"}
- Faturamento: ${lead.revenue || "[não informado]"}
- Localização: ${lead.location || "[não informado]"}
- Notas/pesquisa sobre a empresa: ${lead.notes || "[sem notas]"}
${extraContext ? `\nCONTEXTO ADICIONAL FORNECIDO:\n${extraContext}` : ""}

IMPORTANTE:
- Se não houver gatilho específico nas notas, USE o setor/produto que a empresa vende como gatilho
- Se o nome do decisor não estiver claro, use {Nome} como placeholder
- NÃO invente fatos (não diga "vi seu post X" se não está nas notas)
- Devolva APENAS a mensagem final, sem comentários ou explicações antes/depois`;

  const response = await client.messages.create({
    model: "claude-sonnet-4-6",
    max_tokens: 1024,
    system: systemPrompt,
    messages: [{ role: "user", content: userPrompt }],
  });

  const block = response.content[0];
  if (block.type !== "text") throw new Error("Resposta inesperada da IA");
  return block.text.trim();
}

export async function scoreLead(lead: Lead): Promise<{
  score: number;
  reasoning: string;
}> {
  const systemPrompt = `Você é um analista de qualificação de leads B2B. Vai pontuar o lead de 0-100 conforme o ICP de uma agência de tráfego pago focada em indústria B2B (ticket R$ 8-12k/mês).

Critérios de pontuação:
- Está em CNAE de indústria de transformação (máquinas, equipamentos, autopeças, química, metalurgia, plásticos, eletroeletrônicos): +15
- Faturamento entre R$ 20M e R$ 200M: +15
- Entre 50 e 500 funcionários: +10
- Localizado em SP/Sul/MG: +5
- Já anuncia (Meta/Google): +15
- Decisor identificado (nome + cargo) com email/LinkedIn: +10
- Sinais de crescimento (expansão, lançamento, contratação recente): +10
- Notas mostram pesquisa profunda do lead: +5

Penalidades:
- Empresa de commodity pura, sem diferenciação: -20
- Já tem agência contratada recentemente: -30
- Sem decisor identificado E sem website: -15

Devolva APENAS um JSON válido no formato:
{"score": <0-100>, "reasoning": "<2-3 frases explicando a pontuação>"}`;

  const userPrompt = `Pontue este lead:
Empresa: ${lead.company}
Decisor: ${lead.contact_name || "[não identificado]"} (${lead.contact_role || "?"})
Email: ${lead.contact_email || "[não tem]"}
LinkedIn: ${lead.contact_linkedin || "[não tem]"}
Site: ${lead.website || "[não tem]"}
Indústria: ${lead.industry || "[não informado]"}
Funcionários: ${lead.employees || "[não informado]"}
Faturamento: ${lead.revenue || "[não informado]"}
Localização: ${lead.location || "[não informado]"}
Notas: ${lead.notes || "[sem notas]"}`;

  const response = await client.messages.create({
    model: "claude-sonnet-4-6",
    max_tokens: 400,
    system: systemPrompt,
    messages: [{ role: "user", content: userPrompt }],
  });

  const block = response.content[0];
  if (block.type !== "text") throw new Error("Resposta inesperada da IA");
  const text = block.text.trim();
  const jsonMatch = text.match(/\{[\s\S]*\}/);
  if (!jsonMatch) throw new Error("IA não devolveu JSON válido");
  const parsed = JSON.parse(jsonMatch[0]);
  return {
    score: Math.max(0, Math.min(100, parsed.score | 0)),
    reasoning: parsed.reasoning || "",
  };
}
