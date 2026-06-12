import React, { useState } from 'react'
import H from '../data'
import HI from '../components/Icons'
import { Av, Stars, StatusBadge, Delta, Kpi, Banner, Empty, SkeletonRows, BarChart, Sparkline, CardHead, money } from '../components/SharedComponents'

/* ============ CoCafe Host — Availability ============ */
function AvailabilityGrid({ grid, toggle }) {
  // grid[day][hour] = 'open' | 'closed' | 'booked'
  return (
    <div style={{ overflowX: "auto" }}>
      <div style={{ display: "grid", gridTemplateColumns: "56px repeat(7, 1fr)", gap: 4, minWidth: 620 }}>
        <div />
        {H.days.map((d) => <div key={d} className="t-xs" style={{ textAlign: "center", fontWeight: 700, color: "var(--ink-2)", paddingBottom: 4 }}>{d}</div>)}
        {H.HOURS.map((h) => (
          <React.Fragment key={h}>
            <div className="t-xs mono muted" style={{ textAlign: "right", paddingRight: 8, alignSelf: "center" }}>{H.hLabel(h)}</div>
            {H.days.map((d) => {
              const st = grid[d][h];
              const styleMap = {
                open: { background: "var(--green-weak)", color: "var(--green-ink)", border: "1px solid transparent" },
                booked: { background: "var(--green)", color: "#fff", border: "1px solid var(--green)" },
                closed: { background: "var(--surface-3)", color: "var(--faint)", border: "1px solid var(--border)" },
              };
              return (
                <button key={d + h} onClick={() => st !== "booked" && toggle(d, h)} disabled={st === "booked"}
                  title={st === "booked" ? "Booked — can't close" : st === "open" ? "Open · click to close" : "Closed · click to open"}
                  style={{ height: 26, borderRadius: 5, cursor: st === "booked" ? "default" : "pointer", fontSize: 10, fontWeight: 600, ...styleMap[st] }}>
                  {st === "booked" ? "•" : ""}
                </button>
              );
            })}
          </React.Fragment>
        ))}
      </div>
    </div>
  );
}

function Availability({ toast }) {
  // build grid from openHours + a few booked cells
  const booked = { Tue: [10, 11, 12], Thu: [9, 14, 15], Fri: [16, 17, 18], Sat: [10, 11] };
  const build = () => {
    const g = {};
    H.days.forEach((d) => {
      g[d] = {};
      const [o, c] = H.openHours[d];
      H.HOURS.forEach((h) => { g[d][h] = h >= o && h < c ? "open" : "closed"; });
      (booked[d] || []).forEach((h) => { if (g[d][h] === "open") g[d][h] = "booked"; });
    });
    return g;
  };
  const [grid, setGrid] = useState(build);
  const [dirty, setDirty] = useState(false);
  const [blocks, setBlocks] = useState(H.blockedDates);
  const [adding, setAdding] = useState(false);

  const toggle = (d, h) => { setGrid((g) => ({ ...g, [d]: { ...g[d], [h]: g[d][h] === "open" ? "closed" : "open" } })); setDirty(true); };

  const openCount = H.days.reduce((s, d) => s + H.HOURS.filter((h) => grid[d][h] === "open" || grid[d][h] === "booked").length, 0);

  return (
    <div className="page fade-in">
      <div className="page-head row between wrap g16">
        <div>
          <div className="ttl">Availability</div>
          <div className="sub">Set when guests can book. Booked slots can't be closed — cancel the booking first.</div>
        </div>
        <div className="row g8">
          {dirty && <span className="badge amber"><span className="bd" />Unsaved changes</span>}
          <button className="btn btn-ghost" onClick={() => { setGrid(build()); setDirty(false); }} disabled={!dirty}>Reset</button>
          <button className="btn btn-pri" disabled={!dirty} onClick={() => { setDirty(false); toast("Availability saved", "Guests can now book your updated hours"); }}>Save changes</button>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1.6fr 1fr", gap: 20, alignItems: "start" }}>
        {/* weekly grid */}
        <div className="card">
          <CardHead title="Weekly schedule" sub={openCount + " open desk-hours per week"}
            right={<div className="row g10 t-xs muted">
              <span className="row g4"><span style={{ width: 11, height: 11, borderRadius: 3, background: "var(--green-weak)" }} /> Open</span>
              <span className="row g4"><span style={{ width: 11, height: 11, borderRadius: 3, background: "var(--green)" }} /> Booked</span>
              <span className="row g4"><span style={{ width: 11, height: 11, borderRadius: 3, background: "var(--surface-3)", border: "1px solid var(--border)" }} /> Closed</span>
            </div>} />
          <div className="card-pad">
            <AvailabilityGrid grid={grid} toggle={toggle} />
          </div>
          <div className="card-foot">
            <Banner tone="blue" icon={<HI.info s={16} />}>Tip: closing your quiet 6–8pm midweek slots concentrates demand and keeps your occupancy score high. Re-open them for a promo when needed.</Banner>
          </div>
        </div>

        {/* right column */}
        <div className="col g20">
          {/* opening hours quick edit */}
          <div className="card">
            <CardHead title="Opening hours" sub="Default daily window" />
            <div className="card-pad col g8">
              {H.days.map((d) => {
                const [o, c] = H.openHours[d];
                return (
                  <div key={d} className="row between" style={{ padding: "4px 0" }}>
                    <span className="t-sm" style={{ fontWeight: 600, width: 44 }}>{d}</span>
                    <div className="row g6">
                      <span className="chip" style={{ padding: "4px 9px" }}>{H.hLabel(o)}</span>
                      <span className="muted">–</span>
                      <span className="chip" style={{ padding: "4px 9px" }}>{H.hLabel(c)}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* blocked dates */}
          <div className="card">
            <CardHead title="Blocked dates & holidays" sub={blocks.length + " upcoming"}
              right={<button className="btn btn-soft btn-sm" onClick={() => setAdding(true)}><HI.plus s={14} /> Block</button>} />
            <div className="card-pad col g8">
              {blocks.length === 0 ? (
                <Empty icon={<HI.calendar s={20} />} title="Nothing blocked" desc="Block a date for events, maintenance or holidays." />
              ) : blocks.map((b, i) => {
                const tone = { event: "purple", maintenance: "amber", holiday: "blue" }[b.kind];
                const ic = { event: <HI.users s={15} />, maintenance: <HI.settings s={15} />, holiday: <HI.sun s={15} /> }[b.kind];
                return (
                  <div key={i} className="row g10" style={{ padding: "9px 10px", border: "1px solid var(--border)", borderRadius: "var(--r)" }}>
                    <span style={{ color: `var(--${tone})` }}>{ic}</span>
                    <div className="grow"><div className="t-sm" style={{ fontWeight: 650 }}>{b.date}</div><div className="t-xs muted">{b.reason}</div></div>
                    <button className="btn btn-quiet btn-icon btn-sm" onClick={() => { setBlocks((x) => x.filter((_, j) => j !== i)); toast("Block removed", b.date + " is open again"); }}><HI.trash s={15} /></button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {adding && (
        <div className="modal">
          <div className="scrim" onClick={() => setAdding(false)} />
          <div className="modal-card">
            <div className="modal-b">
              <div className="t-h2" style={{ marginBottom: 14 }}>Block a date</div>
              <div className="col g14">
                <div className="field"><span className="lbl">Date</span><input className="inp" type="date" /></div>
                <div className="field"><span className="lbl">Type</span>
                  <select className="sel"><option>Private event — full buyout</option><option>Maintenance</option><option>Public holiday</option></select></div>
                <div className="field"><span className="lbl">Note for your records</span><input className="inp" placeholder="e.g. Birthday buyout, 20 guests" /></div>
              </div>
            </div>
            <div className="modal-f">
              <button className="btn btn-ghost" onClick={() => setAdding(false)}>Cancel</button>
              <button className="btn btn-pri" onClick={() => { setBlocks((x) => [...x, { date: "24 Jun", reason: "Private event — full buyout", kind: "event" }]); setAdding(false); toast("Date blocked", "24 Jun is now closed to bookings"); }}>Block date</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Availability;
