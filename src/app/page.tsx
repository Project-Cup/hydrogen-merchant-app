import MerchantStage from "@/components/MerchantStage";

export default function Home() {
  return (
    <>
      <div className="top-bar">
        <div className="brand">
          <div className="brand-mark">H</div>
          <div className="brand-text">
            <div className="brand-name">
              Hydrogen<em>AI</em>
            </div>
            <div className="brand-sub">Merchant Assistant · v1</div>
          </div>
        </div>
        <div className="demo-pill">
          <span className="pulse-dot"></span>
          Live · Powered by Claude
        </div>
      </div>

      <section className="hero">
        <h1>
          Every merchant query, <em>answered in under two minutes.</em>
        </h1>
        <p>
          An AI assistant that lives where Nigerian merchants already are — WhatsApp. Speaks
          English and Pidgin. Resolves settlement queries, terminal errors and reconciliation
          requests autonomously. Escalates the cases that genuinely need a human, with full
          context attached.
        </p>
      </section>

      <MerchantStage />

      <section className="kpi-strip">
        <div className="kpi-strip-title">
          Projected impact at <em>11,000 merchants</em>
        </div>
        <div className="kpi-strip-sub">Modeled on current ticket mix · 90-day production rollout</div>
        <div className="kpi-grid">
          <div className="kpi">
            <div className="kpi-lbl">Tier-1 query automation</div>
            <div className="kpi-val">
              <em>
                80<span style={{ fontSize: 24 }}>%</span>
              </em>
            </div>
            <div className="kpi-trend">↑ from 15% baseline</div>
          </div>
          <div className="kpi">
            <div className="kpi-lbl">Avg response time</div>
            <div className="kpi-val">
              &lt; 2<span style={{ fontSize: 18, color: "var(--text-muted)" }}>min</span>
            </div>
            <div className="kpi-trend">↓ from 15min baseline</div>
          </div>
          <div className="kpi">
            <div className="kpi-lbl">Annual support savings</div>
            <div className="kpi-val">
              ₦<em>180M</em>
            </div>
            <div className="kpi-trend">50% of ₦360M base</div>
          </div>
          <div className="kpi">
            <div className="kpi-lbl">Languages supported</div>
            <div className="kpi-val">4</div>
            <div className="kpi-trend">EN · Pidgin · YO · IG</div>
          </div>
        </div>
      </section>

      <footer>
        <em>HydrogenAI Merchant Assistant</em> · v1 functional · January 2026
      </footer>
    </>
  );
}
