"use client";

import { useEffect, useRef, useState } from "react";
import { scenarios, type Scenario } from "@/lib/scenarios";

type ChatMessage = {
  role: "user" | "assistant";
  content: string;
  time: string;
};

function nowTime() {
  return new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
}

export default function MerchantStage() {
  const [scenarioId, setScenarioId] = useState<string>(scenarios[0].id);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [isWaiting, setIsWaiting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const scenario = scenarios.find((s) => s.id === scenarioId) ?? scenarios[0];
  const chatEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setError(null);
    setInput("");
    const starter: ChatMessage = {
      role: "user",
      content: scenario.starterMessage,
      time: nowTime(),
    };
    setMessages([starter]);
    void sendToClaude([starter]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scenarioId]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, isWaiting]);

  async function sendToClaude(history: ChatMessage[]) {
    setIsWaiting(true);
    setError(null);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          scenarioId: scenario.id,
          messages: history.map((m) => ({ role: m.role, content: m.content })),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error ?? "Request failed");
      }
      const reply: ChatMessage = {
        role: "assistant",
        content: data.reply,
        time: nowTime(),
      };
      setMessages((prev) => [...prev, reply]);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Unknown error";
      setError(msg);
    } finally {
      setIsWaiting(false);
    }
  }

  function handleSend() {
    const text = input.trim();
    if (!text || isWaiting) return;
    const userMsg: ChatMessage = { role: "user", content: text, time: nowTime() };
    const next = [...messages, userMsg];
    setMessages(next);
    setInput("");
    void sendToClaude(next);
  }

  function handleKey(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  }

  function handleReset() {
    setScenarioId((id) => id);
    // Force-trigger the load effect even if scenario is the same
    const starter: ChatMessage = {
      role: "user",
      content: scenario.starterMessage,
      time: nowTime(),
    };
    setMessages([starter]);
    setInput("");
    setError(null);
    void sendToClaude([starter]);
  }

  return (
    <>
      <ScenarioPicker
        currentId={scenarioId}
        onPick={(id) => setScenarioId(id)}
      />

      <section className="stage">
        <div className="phone-wrap">
          <Phone
            scenario={scenario}
            messages={messages}
            isWaiting={isWaiting}
            input={input}
            inputRef={inputRef}
            chatEndRef={chatEndRef}
            onInputChange={setInput}
            onSend={handleSend}
            onKey={handleKey}
            error={error}
          />
          <div style={{ display: "flex", gap: 8, marginTop: 12, justifyContent: "center" }}>
            <button
              onClick={handleReset}
              disabled={isWaiting}
              style={{
                background: "var(--bg-panel)",
                border: "1px solid var(--border)",
                color: "var(--text-secondary)",
                padding: "8px 14px",
                borderRadius: 6,
                fontFamily: "inherit",
                fontSize: 12,
                cursor: isWaiting ? "not-allowed" : "pointer",
              }}
            >
              ↻ Reset conversation
            </button>
          </div>
        </div>

        <IntelligencePanel scenario={scenario} />
      </section>
    </>
  );
}

function ScenarioPicker({
  currentId,
  onPick,
}: {
  currentId: string;
  onPick: (id: string) => void;
}) {
  return (
    <section className="scenarios">
      <span className="scenarios-label">Scenarios</span>
      {scenarios.map((s) => (
        <button
          key={s.id}
          onClick={() => onPick(s.id)}
          className={`scenario-btn ${currentId === s.id ? "active" : ""}`}
        >
          <span className="scenario-num">{s.num}</span>
          {s.label}
          <span className="scenario-tag">{s.tag}</span>
        </button>
      ))}
    </section>
  );
}

function Phone({
  scenario,
  messages,
  isWaiting,
  input,
  inputRef,
  chatEndRef,
  onInputChange,
  onSend,
  onKey,
  error,
}: {
  scenario: Scenario;
  messages: ChatMessage[];
  isWaiting: boolean;
  input: string;
  inputRef: React.RefObject<HTMLInputElement | null>;
  chatEndRef: React.RefObject<HTMLDivElement | null>;
  onInputChange: (v: string) => void;
  onSend: () => void;
  onKey: (e: React.KeyboardEvent<HTMLInputElement>) => void;
  error: string | null;
}) {
  return (
    <div className="phone">
      <div className="phone-screen">
        <div className="phone-notch"></div>
        <div className="wa-header">
          <span className="wa-back">‹</span>
          <div className="wa-avatar">H</div>
          <div className="wa-contact">
            <span className="wa-name">HydrogenPay</span>
            <span className="wa-status">{isWaiting ? "typing…" : "online"}</span>
          </div>
          <div className="wa-icons">
            <span>📹</span>
            <span>📞</span>
            <span>⋮</span>
          </div>
        </div>
        <div className="wa-chat">
          <div className="day-divider">TODAY</div>
          {messages.map((m, i) => (
            <Bubble key={i} role={m.role} text={m.content} time={m.time} />
          ))}
          {isWaiting && (
            <div className="typing-indicator">
              <span></span>
              <span></span>
              <span></span>
            </div>
          )}
          {error && (
            <div
              style={{
                alignSelf: "center",
                background: "rgba(255, 90, 122, 0.12)",
                border: "1px solid rgba(255, 90, 122, 0.4)",
                color: "#a8001e",
                padding: "8px 12px",
                borderRadius: 8,
                fontSize: 11,
                maxWidth: "90%",
                textAlign: "center",
              }}
            >
              {error}
            </div>
          )}
          <div ref={chatEndRef} />
        </div>
        <div className="wa-input-bar">
          <input
            ref={inputRef}
            type="text"
            className="wa-input"
            placeholder={isWaiting ? "HydrogenPay is typing…" : `Reply as ${scenario.meta[0].value}…`}
            value={input}
            onChange={(e) => onInputChange(e.target.value)}
            onKeyDown={onKey}
            disabled={isWaiting}
          />
          <button
            className="wa-input-icon"
            onClick={onSend}
            disabled={isWaiting || !input.trim()}
            aria-label="Send message"
          >
            ➤
          </button>
        </div>
      </div>
    </div>
  );
}

function Bubble({ role, text, time }: { role: "user" | "assistant"; text: string; time: string }) {
  // Merchant's phone: user (the merchant) → "sent" (green, right). assistant (HydrogenPay AI) → "received" (white, left).
  const side = role === "user" ? "sent" : "received";
  return (
    <div className={`bubble ${side}`}>
      {text}
      <span className="bubble-time">
        {time}
        {side === "sent" && <span className="tick">✓✓</span>}
      </span>
    </div>
  );
}

function IntelligencePanel({ scenario }: { scenario: Scenario }) {
  return (
    <div className="intel">
      <div>
        <div className="intel-section-label">Conversation context</div>
        <div className="intel-card">
          <div className="scenario-meta">
            {scenario.meta.map((m, i) => (
              <div className="meta-pill" key={i}>
                <span className="dot"></span>
                <span>
                  <strong>{m.value}</strong> · {m.label}{" "}
                  <span style={{ color: "var(--text-muted)" }}>{m.sub}</span>
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div>
        <div className="intel-section-label">AI reasoning · live</div>
        <div className="intel-card live">
          <ul className="reasoning-list">
            {scenario.reasoning.map((r, i) => (
              <li className="reasoning-step" key={i}>
                <div className="step-num">{String(i + 1).padStart(2, "0")}</div>
                <div className="step-body">
                  <div className="step-title">{r.title}</div>
                  <div
                    className="step-detail"
                    dangerouslySetInnerHTML={{ __html: r.detail }}
                  />
                </div>
                <div className={`step-confidence ${r.tone}`}>{r.confidence}</div>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div>
        <div className="intel-section-label">Routing decision</div>
        <div className="intel-card">
          <div className="routing">
            {scenario.routing.map((r, i) => (
              <div className={`routing-card ${r.state}`} key={i}>
                <div className="routing-label">{r.label}</div>
                <div className="routing-value">{r.value}</div>
                <div className="routing-detail">{r.detail}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div>
        <div className="intel-section-label">Outcome</div>
        <div className={`outcome ${scenario.outcome.tone}`}>
          <div className="outcome-left">
            <div className="outcome-icon">{scenario.outcome.icon}</div>
            <div className="outcome-text">
              <div className="outcome-title">{scenario.outcome.title}</div>
              <div className="outcome-sub">{scenario.outcome.sub}</div>
            </div>
          </div>
          <div className="outcome-stats">
            {scenario.outcome.stats.map((s, i) => (
              <div className="outcome-stat" key={i}>
                <span className="outcome-stat-val">{s.val}</span>
                <span className="outcome-stat-lbl">{s.lbl}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
