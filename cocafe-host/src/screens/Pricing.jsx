import { useState } from 'react'
import H from '../data'
import HI from '../components/Icons'
import { Av, Stars, StatusBadge, Delta, Kpi, Banner, Empty, SkeletonRows, BarChart, Sparkline, CardHead, money } from '../components/SharedComponents'

/* ============ CoCafe Host — Pricing ============ */
function Pricing({ toast }) {
  const [sessions, setSessions] = useState(H.pricing.sessions);
  const [addons, setAddons] = useState(H.pricing.addons);
  const [surcharge, setSurcharge] = useState(H.pricing.weekendSurcharge);
  const [promos, setPromos] = useState(H.pricing.promos);
  const [dirty, setDirty] = useState(false);
  const [creating, setCreating] = useState(false);

  const setPrice = (key, v) => { setSessions((s) => s.map((x) => x.key === key ? { ...x, price: Math.max(0, v) } : x)); setDirty(true); };
  const toggleAddon = (key) => { setAddons((a) => a.map((x) => x.key === key ? { ...x, on: !x.on } : x)); setDirty(true); };

  return (
    <div className="page fade-in">
      <div className="page-head row between wrap g16">
        <div>
          <div className="ttl">Pricing</div>
          <div className="sub">Set your rates per session length, plus add-ons and offers. Changes apply to new bookings only.</div>
        </div>
        <div className="row g8">
          {dirty && <span className="badge amber"><span className="bd" />Unsaved</span>}
          <button className="btn btn-pri" disabled={!dirty} onClick={() => { setDirty(false); toast("Pricing updated", "New rates are live for guests"); }}>Save pricing</button>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1.5fr 1fr", gap: 20, alignItems: "start" }}>
        <div className="col g20">
          {/* session rates */}
          <div className="card">
            <CardHead title="Session rates" sub="Price per desk, before add-ons" />
            <div style={{ padding: 6 }}>
              {sessions.map((s, i) => (
                <div key={s.key} className="row between" style={{ padding: "12px 14px", borderBottom: i < sessions.length - 1 ? "1px solid var(--border)" : "none" }}>
                  <div>
                    <div className="t-sm" style={{ fontWeight: 700 }}>{s.label}</div>
                    <div className="t-xs muted">{s.key === "day" ? "Full-day access (up to 10h)" : "Per " + s.label.toLowerCase()}</div>
                  </div>
                  <div className="row g10">
                    <div className="inp-affix" style={{ width: 130 }}>
                      <span className="pre">₹</span>
                      <input type="number" value={s.price} onChange={(e) => setPrice(s.key, parseInt(e.target.value || 0))} />
                    </div>
                    <div className="row g4">
                      <button className="btn btn-soft btn-icon btn-sm" onClick={() => setPrice(s.key, s.price - 10)}><HI.minus s={14} /></button>
                      <button className="btn btn-soft btn-icon btn-sm" onClick={() => setPrice(s.key, s.price + 10)}><HI.plus s={14} /></button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div className="card-foot row between">
              <div>
                <div className="t-sm" style={{ fontWeight: 600 }}>Weekend surcharge</div>
                <div className="t-xs muted">Applied automatically Sat & Sun</div>
              </div>
              <div className="row g8">
                {[0, 10, 15, 20].map((v) => (
                  <button key={v} className={"chip" + (surcharge === v ? " sel" : "")} onClick={() => { setSurcharge(v); setDirty(true); }} style={{ cursor: "pointer" }}>+{v}%</button>
                ))}
              </div>
            </div>
          </div>

          {/* add-ons */}
          <div className="card">
            <CardHead title="Add-ons" sub="Optional extras guests can buy at checkout" />
            <div style={{ padding: 6 }}>
              {addons.map((a, i) => (
                <div key={a.key} className="row between" style={{ padding: "12px 14px", borderBottom: i < addons.length - 1 ? "1px solid var(--border)" : "none" }}>
                  <div className="row g10">
                    <button className={"toggle" + (a.on ? " on" : "")} onClick={() => toggleAddon(a.key)} aria-label="Toggle" />
                    <div>
                      <div className="t-sm" style={{ fontWeight: 650, color: a.on ? "var(--ink)" : "var(--muted)" }}>{a.label}</div>
                      <div className="t-xs muted">{a.unit}</div>
                    </div>
                  </div>
                  <div className="inp-affix" style={{ width: 110, opacity: a.on ? 1 : .5 }}>
                    <span className="pre">₹</span>
                    <input type="number" value={a.price} disabled={!a.on} onChange={(e) => { setAddons((x) => x.map((y) => y.key === a.key ? { ...y, price: parseInt(e.target.value || 0) } : y)); setDirty(true); }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* right: preview + promos */}
        <div className="col g20">
          {/* guest preview */}
          <div className="card">
            <CardHead title="What guests see" />
            <div className="card-pad">
              <div className="t-eyebrow" style={{ marginBottom: 10 }}>Loftworks Coffee · from</div>
              <div className="row" style={{ alignItems: "baseline", gap: 4, marginBottom: 14 }}>
                <span className="mono" style={{ fontSize: 30, fontWeight: 800 }}>{money(sessions[0].price)}</span>
                <span className="muted">/ hour</span>
              </div>
              <div className="col g6">
                {sessions.map((s) => (
                  <div key={s.key} className="row between t-sm">
                    <span className="muted">{s.label}</span>
                    <span className="mono" style={{ fontWeight: 600 }}>{money(s.price)}</span>
                  </div>
                ))}
              </div>
              {surcharge > 0 && <div className="t-xs muted" style={{ marginTop: 12, paddingTop: 12, borderTop: "1px solid var(--border)" }}>+{surcharge}% on weekends · coffee included on every session</div>}
            </div>
          </div>

          {/* promos */}
          <div className="card">
            <CardHead title="Offers & promo codes" right={<button className="btn btn-soft btn-sm" onClick={() => setCreating(true)}><HI.plus s={14} /> New</button>} />
            <div className="card-pad col g10">
              {promos.map((p) => (
                <div key={p.code} style={{ padding: 12, border: "1px solid var(--border)", borderRadius: "var(--r)", opacity: p.status === "ended" ? .6 : 1 }}>
                  <div className="row between" style={{ marginBottom: 5 }}>
                    <span className="row g8"><span style={{ color: "var(--clay)" }}><HI.megaphone s={15} /></span><span className="mono" style={{ fontWeight: 700, fontSize: 13 }}>{p.code}</span></span>
                    {p.status === "active" ? <span className="badge green"><span className="bd" />Active</span> : <span className="badge gray">Ended</span>}
                  </div>
                  <div className="t-xs muted" style={{ lineHeight: 1.45 }}>{p.desc}</div>
                  <div className="row between" style={{ marginTop: 9 }}>
                    <span className="t-xs muted">{p.uses}{p.cap ? " / " + p.cap : ""} used · {p.ends}</span>
                    {p.status === "active" && <button className="link t-xs" onClick={() => { setPromos((x) => x.map((y) => y.code === p.code ? { ...y, status: "ended", ends: "Ended today" } : y)); toast("Promo paused", p.code + " is no longer active"); }}>End</button>}
                  </div>
                  {p.cap && p.status === "active" && <div className="meter" style={{ marginTop: 8 }}><span style={{ width: (p.uses / p.cap * 100) + "%" }} /></div>}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {creating && (
        <div className="modal">
          <div className="scrim" onClick={() => setCreating(false)} />
          <div className="modal-card">
            <div className="modal-b">
              <div className="t-h2" style={{ marginBottom: 14 }}>Create a promo</div>
              <div className="col g14">
                <div className="field"><span className="lbl">Promo code</span><input className="inp mono" placeholder="HAPPYHOUR" defaultValue="HAPPYHOUR" /></div>
                <div className="row g12">
                  <div className="field grow"><span className="lbl">Discount</span>
                    <select className="sel"><option>15% off</option><option>20% off</option><option>₹100 off</option></select></div>
                  <div className="field grow"><span className="lbl">Applies to</span>
                    <select className="sel"><option>Evening slots (after 6pm)</option><option>All sessions</option><option>Day passes</option></select></div>
                </div>
                <div className="field"><span className="lbl">Usage cap (optional)</span><input className="inp" type="number" placeholder="100" /></div>
              </div>
            </div>
            <div className="modal-f">
              <button className="btn btn-ghost" onClick={() => setCreating(false)}>Cancel</button>
              <button className="btn btn-pri" onClick={() => { setPromos((x) => [{ code: "HAPPYHOUR", desc: "15% off evening slots after 6pm", value: "15%", uses: 0, cap: 100, status: "active", ends: "31 Jul" }, ...x]); setCreating(false); toast("Promo created", "HAPPYHOUR is now live"); }}>Create promo</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Pricing;
