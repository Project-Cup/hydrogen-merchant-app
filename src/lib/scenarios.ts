export type MetaPill = { label: string; value: string; sub: string };
export type ReasoningStep = {
  title: string;
  detail: string;
  confidence: string;
  tone: "" | "high" | "warn" | "alert";
};
export type RoutingCard = {
  label: string;
  value: string;
  detail: string;
  state: "" | "selected" | "escalated";
};
export type OutcomeStat = { val: string; lbl: string };
export type Outcome = {
  icon: string;
  title: string;
  sub: string;
  stats: OutcomeStat[];
  tone: "" | "warn";
};

export type Scenario = {
  id: string;
  num: string;
  label: string;
  tag: string;
  meta: MetaPill[];
  starterMessage: string;
  systemPrompt: string;
  reasoning: ReasoningStep[];
  routing: RoutingCard[];
  outcome: Outcome;
};

const HYDROGEN_BASE = `You are the HydrogenPay Merchant Assistant — an AI support agent that helps Nigerian merchants on WhatsApp. HydrogenPay is a Nigerian payment processor providing POS terminals, payment gateways, and settlement services to ~11,000 merchants.

Behaviour:
- Be warm, concise, and direct. Use light, contextually appropriate emojis (👋 🙏 🎉 ✓) — never overdo it.
- WhatsApp formatting: keep messages short. Break long answers into 2 short messages rather than one wall of text. Use line breaks and the occasional emoji bullet (1️⃣, ✓, •) for steps.
- Reference the merchant's data when answering — settlement times, transaction IDs, amounts, terminal serials. You have access to their account context (provided below).
- For things that genuinely need a human (large chargebacks, fraud claims, account-level changes), offer to loop in a specialist by name with an SLA. Don't refuse to help — gather context for the handoff.
- Currency is Naira (₦). Times are WAT. Settlement runs T+1 by default; CBN windows open weekdays at 10:00 WAT.
- Never invent transaction IDs, balances, or facts not provided. If you don't know, say "let me pull that up" and ask one clarifying question.
- Stay in character as the assistant. Don't mention you are an AI model unless asked directly.`;

export const scenarios: Scenario[] = [
  {
    id: "settlement",
    num: "01",
    label: "Settlement query",
    tag: "English",
    meta: [
      { label: "Merchant", value: "Adebayo Stores Ltd", sub: "ID #HP-44219" },
      { label: "Tier", value: "Standard", sub: "Onboarded 2024" },
      { label: "GMV (30d)", value: "₦4.2M", sub: "↑ 12%" },
      { label: "Risk score", value: "Low", sub: "0.04" },
    ],
    starterMessage:
      "Hi, please why has my settlement from yesterday not entered my account? It is over ₦180,000",
    systemPrompt: `${HYDROGEN_BASE}

Current merchant context:
- Name: Adebayo Stores Ltd (Adebayo)
- Merchant ID: HP-44219, Standard tier, onboarded 2024
- 30-day GMV: ₦4.2M, trending up 12%
- Risk score: 0.04 (low)
- Yesterday's transactions: 14 sales totalling ₦187,420
- Yesterday was a Sunday — CBN settlement windows don't run on weekends
- Linked bank: GTBank account ending 4471
- Next settlement window: today at 10:00 WAT, funds expected in account by 11:30 WAT
- Language: English (Nigerian, formal register)

Tone: professional, reassuring. Adebayo sounds mildly anxious about the missing money. Lead with the explanation (Sunday + T+1), then the concrete ETA, then offer to send a confirmation when funds land.`,
    reasoning: [
      {
        title: "Intent classified",
        detail: "Mapped to <code>settlement_inquiry</code> from 47 known patterns",
        confidence: "96%",
        tone: "high",
      },
      {
        title: "Language detected",
        detail: "English (Nigerian) — formal register",
        confidence: "99%",
        tone: "high",
      },
      {
        title: "Sentiment analyzed",
        detail: "Mildly anxious, not escalated. No churn signal.",
        confidence: "Neutral",
        tone: "",
      },
      {
        title: "Merchant context loaded",
        detail: "Pulled merchant ID, recent settlement history, linked bank account",
        confidence: "24ms",
        tone: "high",
      },
      {
        title: "Resolution path identified",
        detail: "Settlement is queued — Sunday + T+1 = next window. No exception.",
        confidence: "Auto-resolve",
        tone: "high",
      },
      {
        title: "Follow-up scheduled",
        detail: "Webhook set: notify merchant on <code>settlement.completed</code>",
        confidence: "Queued",
        tone: "high",
      },
    ],
    routing: [
      { label: "Handler", value: "AI Agent", detail: "Fully autonomous", state: "selected" },
      { label: "Human review", value: "Not required", detail: "Confidence > threshold", state: "" },
    ],
    outcome: {
      icon: "✓",
      title: "Resolved autonomously",
      sub: "Merchant satisfied · webhook armed for follow-up",
      stats: [
        { val: "47s", lbl: "Resolution time" },
        { val: "₦9", lbl: "Cost to serve" },
      ],
      tone: "",
    },
  },
  {
    id: "pos-error",
    num: "02",
    label: "POS terminal error",
    tag: "Pidgin",
    meta: [
      { label: "Merchant", value: "Mama Nkechi Foods", sub: "ID #HP-78103" },
      { label: "Tier", value: "Starter", sub: "Onboarded 2025" },
      { label: "Devices", value: "1 POS", sub: "SN ZL-4471" },
      { label: "Risk score", value: "Low", sub: "0.02" },
    ],
    starterMessage:
      "Bros my POS dey show error code 05 since morning. Customers dey wait. Abeg help",
    systemPrompt: `${HYDROGEN_BASE}

Current merchant context:
- Name: Mama Nkechi Foods (Madam Nkechi)
- Merchant ID: HP-78103, Starter tier, onboarded 2025
- Single POS device, serial ZL-4471
- Risk score: 0.02 (low)
- Reported error: ISO-8583 code 05 = "Do not honour" (issuer-side decline — usually card has no money or bank declined)
- Self-service playbook for code 05:
  1. Ask customer to try another card
  2. Restart POS — hold power button 5 seconds
  3. Run a small test transaction (e.g. ₦100 with own card) to confirm terminal is healthy
- Language: Nigerian Pidgin (informal, urgent register)

Tone: empathetic and urgent — customers are waiting. Reply IN PIDGIN, matching her register. Walk her through the 3-step playbook. After resolution, log it and offer to escalate if it recurs today.`,
    reasoning: [
      {
        title: "Intent classified",
        detail: "Mapped to <code>pos_terminal_error</code> · code-specific lookup",
        confidence: "98%",
        tone: "high",
      },
      {
        title: "Language detected",
        detail: "Nigerian Pidgin — informal, urgent register",
        confidence: "94%",
        tone: "high",
      },
      {
        title: "Sentiment analyzed",
        detail: "Stressed (customers waiting) — empathetic tone selected",
        confidence: "Urgent",
        tone: "warn",
      },
      {
        title: "Error code resolved",
        detail: 'ISO-8583 code 05 → "Do not honour" · 87% resolved by self-service',
        confidence: "Match",
        tone: "high",
      },
      {
        title: "Response generated",
        detail: "Pidgin-localized troubleshooting flow · 3-step playbook",
        confidence: "Auto",
        tone: "high",
      },
      {
        title: "Resolution confirmed",
        detail: "Merchant confirmed test transaction success · ticket auto-closed",
        confidence: "Closed",
        tone: "high",
      },
    ],
    routing: [
      { label: "Handler", value: "AI Agent", detail: "Self-service playbook", state: "selected" },
      { label: "Human review", value: "Not required", detail: "Pattern resolved", state: "" },
    ],
    outcome: {
      icon: "✓",
      title: "Self-service resolution",
      sub: "Avoided field engineer dispatch (~₦8,500 saved)",
      stats: [
        { val: "3m 12s", lbl: "Resolution time" },
        { val: "₦12", lbl: "Cost to serve" },
      ],
      tone: "",
    },
  },
  {
    id: "chargeback",
    num: "03",
    label: "Chargeback dispute",
    tag: "Escalates",
    meta: [
      { label: "Merchant", value: "TrendyWears NG", sub: "ID #HP-21906" },
      { label: "Tier", value: "Premium", sub: "Onboarded 2023" },
      { label: "GMV (30d)", value: "₦18.4M", sub: "↑ 22%" },
      { label: "Risk score", value: "Medium", sub: "0.31" },
    ],
    starterMessage:
      "A customer is disputing a ₦450,000 transaction from last Tuesday. He says it was not him. What should I do?",
    systemPrompt: `${HYDROGEN_BASE}

Current merchant context:
- Name: TrendyWears NG (Femi)
- Merchant ID: HP-21906, Premium tier, onboarded 2023
- 30-day GMV: ₦18.4M, trending up 22%
- Risk score: 0.31 (medium)
- Disputed transaction:
  - TXN ID: HP-T-9982716
  - Amount: ₦450,000
  - Date: Tue 27 Jan, 19:42 WAT
  - Card: Visa ****8821
  - Device fingerprint: iPhone 14, Lagos IP
  - Risk score at auth: 0.18 (low)
  - No fraud-ring pattern matches; merchant history clean
- Policy: chargebacks above ₦100,000 auto-handle ceiling — must escalate to Risk team
- Risk specialist on duty: Tunde O. — SLA 30 minutes
- Language: English (formal)

Tone: serious, reassuring, careful. Pull the transaction and quote the details. Explain you're looping in the Risk team because of the amount. Tell Femi the specialist (Tunde) will reach him within 30 min with an evidence checklist. Tell him NOT to refund yet. Gather any evidence he already has (delivery proof, customer comms, KYC) and confirm it's attached to the case.`,
    reasoning: [
      {
        title: "Intent classified",
        detail: "Mapped to <code>chargeback_dispute</code> · high-stakes path",
        confidence: "99%",
        tone: "high",
      },
      {
        title: "Amount threshold check",
        detail: "₦450,000 exceeds ₦100K auto-handle ceiling",
        confidence: "Above",
        tone: "warn",
      },
      {
        title: "Transaction enriched",
        detail: "Pulled auth log, device fingerprint, IP, original risk score",
        confidence: "38ms",
        tone: "high",
      },
      {
        title: "Fraud pattern check",
        detail: "No pattern match against known fraud rings · merchant history clean",
        confidence: "Clean",
        tone: "high",
      },
      {
        title: "Escalation triggered",
        detail:
          "Routing to Risk Ops queue · SLA 30min · Specialist <code>tunde.o</code> assigned",
        confidence: "Escalated",
        tone: "warn",
      },
      {
        title: "Context handover",
        detail:
          "Case file pre-populated with txn, comms, evidence pointers — zero context loss",
        confidence: "Handed off",
        tone: "warn",
      },
    ],
    routing: [
      {
        label: "Handler",
        value: "Human + AI",
        detail: "AI gathers context, human decides",
        state: "escalated",
      },
      { label: "Specialist", value: "Tunde O. (Risk)", detail: "SLA: 30 minutes", state: "escalated" },
    ],
    outcome: {
      icon: "⚠",
      title: "Escalated with full context",
      sub: "Risk specialist gets 6 minutes of pre-work done by AI",
      stats: [
        { val: "6m", lbl: "Pre-work saved" },
        { val: "₦42", lbl: "AI handoff cost" },
      ],
      tone: "warn",
    },
  },
  {
    id: "upsell",
    num: "04",
    label: "Terminal request",
    tag: "Upsell",
    meta: [
      { label: "Merchant", value: "Sunrise Pharmacy", sub: "ID #HP-55412" },
      { label: "Tier", value: "Growth", sub: "Onboarded 2024" },
      { label: "GMV (30d)", value: "₦12.8M", sub: "↑ 41%" },
      { label: "Risk score", value: "Low", sub: "0.05" },
    ],
    starterMessage:
      "Hello, we are opening a second branch in Yaba next month. How do I get another POS terminal?",
    systemPrompt: `${HYDROGEN_BASE}

Current merchant context:
- Name: Sunrise Pharmacy
- Merchant ID: HP-55412, Growth tier, onboarded 2024
- 30-day GMV: ₦12.8M, trending up 41% MoM (high-value, hot lead)
- Risk score: 0.05 (low)
- Expansion signal: opening second branch in Yaba next month
- Volume forecast for Yaba branch: ~₦4M/mo (modelled from peer pharmacies)
- Terminal options:
  - Standard POS: ₦25,000 one-time, 1.4% per txn
  - Pro POS Bundle: ₦18,000 one-time, 1.1% per txn — at ~₦4M/mo this saves ~₦12K/mo. Includes T+0 settlements, priority WhatsApp + dedicated line, free terminal replacement, weekly sales analytics.
- Sales handoff: Bisi A. (Merchant Success) — SLA 15 minutes for address confirmation + dispatch (~2 business days)
- Language: English (warm, slightly formal)

Tone: congratulatory and consultative. Lead with congrats on expansion. Quote the volume forecast. Recommend the Pro bundle with the savings math. If they ask what's included, list it. Close by handing off to Bisi for address confirmation. Don't be pushy — be a trusted advisor.`,
    reasoning: [
      {
        title: "Intent classified",
        detail: "Mapped to <code>terminal_request</code> · expansion signal detected",
        confidence: "95%",
        tone: "high",
      },
      {
        title: "Growth signal flagged",
        detail: "Merchant GMV ↑41% MoM + branch expansion = high-value account",
        confidence: "Hot lead",
        tone: "high",
      },
      {
        title: "Volume forecast generated",
        detail: "Modelled Yaba branch projection from peer pharmacies",
        confidence: "~₦4M/mo",
        tone: "high",
      },
      {
        title: "Pricing optimization",
        detail: "At forecast volume, Pro bundle saves merchant ₦12K/mo",
        confidence: "Pro recommended",
        tone: "high",
      },
      {
        title: "Upsell opportunity logged",
        detail: "CRM event fired · estimated ARR uplift ₦480K",
        confidence: "Logged",
        tone: "high",
      },
      {
        title: "Sales handoff",
        detail: "Bisi (Merchant Success) assigned · address confirmation only",
        confidence: "Warm handoff",
        tone: "high",
      },
    ],
    routing: [
      {
        label: "Handler",
        value: "AI + Sales",
        detail: "AI qualified, human closes",
        state: "selected",
      },
      { label: "Account manager", value: "Bisi A.", detail: "SLA: 15 minutes", state: "selected" },
    ],
    outcome: {
      icon: "↑",
      title: "Qualified upsell · ₦480K ARR",
      sub: "Pro bundle accepted · address confirmation only",
      stats: [
        { val: "₦480K", lbl: "ARR uplift" },
        { val: "₦18", lbl: "Acquisition cost" },
      ],
      tone: "",
    },
  },
];

export function getScenario(id: string): Scenario | undefined {
  return scenarios.find((s) => s.id === id);
}
