# Asher CRM — Prospecção B2B Indústria

Sistema completo de prospecção B2B para **agência de tráfego pago focada em indústria**, com ticket-alvo R$ 8-12k/mês.

Inclui:
- 📋 **`ICP.md`** — perfil de cliente ideal com critérios de qualificação e lead score
- 📘 **`playbook.md`** — ritual diário, cadência de follow-up, métricas
- ✉️ **`templates/`** — sequências de mensagens (LinkedIn, email, WhatsApp)
- 💻 **CRM local Next.js + SQLite** com integração Claude API pra gerar mensagens personalizadas

---

## 🚀 Setup (5 minutos)

### Pré-requisitos
- Node.js 20+ (recomendo via [nvm](https://github.com/nvm-sh/nvm))
- Uma chave de API da Anthropic ([console.anthropic.com](https://console.anthropic.com))

### Instalação

```bash
# 1. Clone o repositório (se ainda não clonou)
git clone <seu-repo> asher
cd asher

# 2. Instale dependências
npm install

# 3. Configure variáveis de ambiente
cp .env.example .env
# Edite .env e cole sua ANTHROPIC_API_KEY e os dados da sua agência

# 4. Rode em desenvolvimento
npm run dev
```

Abra http://localhost:3000

O banco de dados SQLite é criado automaticamente em `data/crm.db` na primeira execução.

---

## 📂 Estrutura

```
asher/
├── ICP.md                    # Perfil de cliente ideal
├── playbook.md               # Manual operacional diário
├── templates/                # Templates de mensagem
│   ├── linkedin-connection.md
│   ├── linkedin-followup.md
│   ├── email-cold.md
│   ├── email-followups.md
│   └── whatsapp.md
├── src/
│   ├── app/                  # Next.js App Router (UI + APIs)
│   ├── components/           # React components
│   └── lib/
│       ├── db.ts             # SQLite (better-sqlite3)
│       └── claude.ts         # Integração Anthropic SDK
├── data/                     # SQLite DB (gerado em runtime, gitignored)
└── package.json
```

---

## 💡 Como usar (workflow diário)

### 1. Cadastrar leads
- **Manual**: clique "+ Novo lead" no header
- Preencha o máximo de campos possível — quanto mais dados, melhor a IA gera mensagens
- Cole sua pesquisa no campo **Notas** (o que pesquisou sobre a empresa, posts do decisor, anúncios deles, etc.)

### 2. Deixar a IA pontuar
- Na página do lead, clique **"Re-pontuar"** no card de IA
- A Claude vai analisar e dar score 0-100 + explicação
- Lead com score ≥ 80 = abordar HOJE
- Lead com score 60-79 = abordar esta semana
- Lead < 40 = descartar ou revisitar em 6 meses

### 3. Gerar mensagem personalizada
- Selecione o tipo (cold email, LinkedIn connection, follow-up...)
- Adicione contexto extra se quiser (ex: "vi anúncio Meta com criativo institucional fraco")
- Clique **"Gerar mensagem"**
- A Claude usa o ICP + dados do lead + seu pitch pra gerar copy específico
- Copie e revise antes de enviar (sempre revise — a IA acerta 80%, você ajusta os 20%)

### 4. Atualizar status conforme avança
- Use os botões de status (Novo → Pesquisado → Contatado → Respondeu → Reunião → Proposta → Cliente/Perdido)
- Toda mudança de status é registrada no histórico
- Adicione notas manuais quando algo relevante acontece

### 5. Acompanhe métricas
- Dashboard mostra funil em tempo real, taxa de resposta, taxa de fechamento
- Use os números pra ajustar o playbook (se taxa de resposta < 5%, mensagem está fraca)

---

## ⚠️ Limites do que a IA faz (importante)

**A IA NÃO:**
- Acessa o LinkedIn por você
- Manda mensagens automaticamente
- Scrape sites de leads

**A IA FAZ:**
- Pontua leads com base no ICP
- Gera mensagens hiper-personalizadas a partir do contexto que você fornecer
- Mantém consistência de tom e copywriting

A coleta de leads continua sendo sua (manual ou via Econodata/Speedio/LinkedIn Sales Navigator). O envio das mensagens também — pra não queimar sua conta do LinkedIn.

---

## 💰 Custo estimado (Claude API)

- **Gerar 1 mensagem**: ~R$ 0,05-0,15
- **Pontuar 1 lead**: ~R$ 0,03-0,08
- **200 leads/mês com tudo**: ~R$ 30-60/mês

Configure limites no [console.anthropic.com](https://console.anthropic.com) pra não tomar susto.

---

## 🛠️ Próximas features (roadmap sugerido)

- [ ] Importar leads via CSV (Econodata, Speedio, Apollo)
- [ ] Integração direta com Apollo.io API
- [ ] Auto-enriquecimento de site (Claude lê o site e preenche notas)
- [ ] Sequências automáticas com lembrete por email
- [ ] Export pra CSV / Google Sheets
- [ ] Webhook pra integrar com Cal.com
- [ ] Multi-usuário (atualmente é single-user)
