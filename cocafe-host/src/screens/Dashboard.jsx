import { useState } from 'react'
import H from '../data'
import HI from '../components/Icons'
import { Av, Stars, StatusBadge, Delta, Kpi, Banner, Empty, SkeletonRows, BarChart, Sparkline, CardHead, money } from '../components/SharedComponents'

/* ============ CoCafe Host — Dashboard ============ */
function ActionItem({ a, onResolve, go }) {
  const icons = { cancellation: <HI.alert s={17} />, review: <HI.star s={17} />, modify: <HI.refresh s={17} /> };
  const tone = { cancellation: "amber", review: "clay", modify: "blue" }[a.kind];
  return (
    <div className="row g12" style={{ padding: "14px 0", borderBottom: "1px solid var(--border)", alignItems: "flex-start" }}>
      <span style={{ color: `var(--${tone})`, marginTop: 1 }}>{icons[a.kind]}</span>
      <div className="grow">
        <div className="t-sm" style={{ fontWeight: 700 }}>{a.title}</div>
        <div className="t-xs muted" style={{ lineHeight: 1.5, marginTop: 2 }}>{a.detail}</div>
        <div className="t-xs muted" style={{ marginTop: 5 }}>{a.time}</div>
      </div>
      <div className="row g8" style={{ flexShrink: 0 }}>
        {a.kind === "cancellation" && <>
          <button className="btn btn-soft btn-sm" onClick={() => onResolve(a.id, "Refund declined")}>Decline</button>
          <button className="btn btn-pri btn-sm" onClick={() => onResolve(a.id, "Refund approved · " + money(a.amount))}>Approve refund</button>
        </>}
        {a.kind === "review" && <button className="btn btn-pri btn-sm" onClick={() => go("reviews")}>Respond</button>}
        {a.kind === "modify" && <>
          <button className="btn btn-soft btn-sm" onClick={() => onResolve(a.id, "Reschedule declined")}>Decline</button>
          <button className="btn btn-pri btn-sm" onClick={() => onResolve(a.id, "Booking rescheduled")}>Accept</button>
        </>}
      </div>
    </div>
  );
}

function TodaySchedule({ openBooking }) {
  const now = 11; // pretend current hour for the "now" line
  const items = H.today;
  return (
    <div className="col" style={{ gap: 0 }}>
      {items.map((b, i) => {
        const live = b.status === "checked-in";
        return (
          <div key={b.id}>
            {b.start > now && items[i - 1] && items[i - 1].start <= now && (
              <div className="row g8" style={{ padding: "2px 0 10px" }}>
                <span className="t-xs mono" style={{ color: "var(--clay)", fontWeight: 700 }}>NOW · {H.hLabel(now)}</span>
                <span style={{ flex: 1, height: 1, background: "var(--clay)", opacity: .4 }} />
              </div>
            )}
            <button className="row g12" onClick={() => openBooking(b.id)}
              style={{ width: "100%", textAlign: "left", padding: "11px 12px", borderRadius: "var(--r)", border: "1px solid var(--border)", background: "var(--surface)", marginBottom: 8 }}>
              <div className="col center" style={{ width: 52, flexShrink: 0 }}>
                <span className="mono" style={{ fontWeight: 700, fontSize: 13 }}>{H.hLabel(b.start)}</span>
                <span className="t-xs muted">{b.dur}</span>
              </div>
              <span className="vr" style={{ height: 34 }} />
              <Av name={b.guest} initials={b.initials} c={b.c} size="md" />
              <div className="grow" style={{ minWidth: 0 }}>
                <div className="row g8" style={{ minWidth: 0 }}>
                  <span className="t-sm nowrap" style={{ fontWeight: 700, overflow: "hidden", textOverflow: "ellipsis" }}>{b.guest}</span>
                  {b.repeat && <span className="badge gray" style={{ padding: "1px 7px", flexShrink: 0 }}>Regular</span>}
                </div>
                <div className="t-xs muted nowrap" style={{ marginTop: 1, overflow: "hidden", textOverflow: "ellipsis" }}>
                  {b.seats} {b.seats > 1 ? "desks" : "desk"} · {b.note || "No special requests"}
                </div>
              </div>
              {live ? <span className="badge green" style={{ flexShrink: 0 }}><span className="bd" />In now</span> : <span className="t-xs muted nowrap" style={{ flexShrink: 0 }}>{H.hLabel(b.start)}–{H.hLabel(b.end)}</span>}
            </button>
          </div>
        );
      })}
    </div>
  );
}

function InsightCard({ ins, go, toast }) {
  const Ico = HI[ins.icon] || HI.info;
  return (
    <div className="card card-pad" style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
      <span style={{ width: 34, height: 34, borderRadius: 9, background: `var(--${ins.tone}-weak)`, color: `var(--${ins.tone})`, display: "grid", placeItems: "center", flexShrink: 0 }}>
        <Ico s={18} />
      </span>
      <div className="grow">
        <div className="t-h3">{ins.title}</div>
        <div className="t-sm muted" style={{ lineHeight: 1.5, marginTop: 3 }}>{ins.body}</div>
        {ins.action && <button className="btn btn-ghost btn-sm" style={{ marginTop: 11 }}
          onClick={() => { if (ins.action === "Review pricing") go("pricing"); else if (ins.action === "Create promo") go("pricing"); else toast(ins.action); }}>
          {ins.action} <HI.arrowR s={14} /></button>}
      </div>
    </div>
  );
}

function Dashboard({ go, toast, openBooking, actions, resolveAction }) {
  const [metric, setMetric] = useState("rev");
  const todayRev = H.today.reduce((s, b) => s + b.amount, 0);
  const checkedIn = H.today.filter((b) => b.status === "checked-in").length;
  const occ = 78;
  const metricCfg = {
    rev: { key: "rev", fmt: (v) => "₹" + (v / 1000).toFixed(1) + "k", label: "Revenue" },
    occ: { key: "occ", fmt: (v) => v + "%", label: "Occupancy" },
    bookings: { key: "bookings", fmt: (v) => v, label: "Bookings" },
  }[metric];

  return (
    <div className="page fade-in">
      {/* greeting */}
      <div className="page-head row between wrap g16">
        <div>
          <div className="t-eyebrow" style={{ marginBottom: 6 }}>Tuesday, 10 June · Loftworks Coffee</div>
          <div className="ttl">Good morning, {H.host.name} 👋</div>
          <div className="sub">You have {H.today.length} bookings today and {actions.length} things that need a look.</div>
        </div>
        <div className="row g8">
          <button className="btn btn-ghost" onClick={() => go("availability")}><HI.block s={16} /> Block time</button>
          <button className="btn btn-pri" onClick={() => go("bookings")}><HI.calendar s={16} /> View bookings</button>
        </div>
      </div>

      {/* needs attention */}
      {actions.length > 0 && (
        <div className="card" style={{ marginBottom: 20, borderColor: "color-mix(in srgb, var(--clay) 28%, var(--border))" }}>
          <div className="card-h" style={{ background: "var(--clay-weak)", borderRadius: "var(--r-lg) var(--r-lg) 0 0", borderColor: "color-mix(in srgb, var(--clay) 20%, var(--border))" }}>
            <div className="row g8"><span style={{ color: "var(--clay)" }}><HI.alert s={17} /></span><span className="ttl">Needs your attention</span><span className="badge clay" style={{ marginLeft: 2 }}>{actions.length}</span></div>
            <span className="t-xs muted">Acting fast protects your response rate</span>
          </div>
          <div style={{ padding: "0 18px" }}>
            {actions.map((a) => <ActionItem key={a.id} a={a} onResolve={resolveAction} go={go} />)}
          </div>
        </div>
      )}

      {/* KPIs */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 16, marginBottom: 20 }}>
        <Kpi label="Bookings today" icon={<HI.calendar s={15} />} value={H.today.length}
          footer={<><span className="muted">{checkedIn} checked in · {H.today.length - checkedIn} to come</span></>} />
        <Kpi label="Revenue today" icon={<HI.wallet s={15} />} value={money(todayRev)}
          footer={<><Delta value={18} /><span className="muted">vs last Tue</span></>} />
        <Kpi label="Occupancy" icon={<HI.seat s={15} />} value={occ + "%"}
          footer={<><Delta value={6} /><span className="muted">desk-hours filled</span></>} />
        <Kpi label="Overall rating" icon={<HI.star s={15} />} value="4.9"
          footer={<><span className="muted">{H.locations[0].reviews} reviews · </span><span className="green" style={{ fontWeight: 700 }}>Superhost</span></>} />
      </div>

      {/* chart + today schedule */}
      <div style={{ display: "grid", gridTemplateColumns: "1.4fr 1fr", gap: 20, marginBottom: 20, alignItems: "start" }}>
        <div className="card">
          <CardHead title="This week" sub="Mon–Sun · resets Sunday midnight"
            right={<div className="seg">
              {Object.keys(metricCfg ? { rev: 1, occ: 1, bookings: 1 } : {}).length ? null : null}
              {["rev", "occ", "bookings"].map((m) => (
                <button key={m} className={metric === m ? "on" : ""} onClick={() => setMetric(m)}>
                  {m === "rev" ? "Revenue" : m === "occ" ? "Occupancy" : "Bookings"}
                </button>
              ))}
            </div>} />
          <div className="card-pad">
            <BarChart data={H.week} valueKey={metricCfg.key} height={170}
              format={metric === "rev" ? (v) => "₹" + (v / 1000).toFixed(1) + "k" : metric === "occ" ? (v) => v + "%" : (v) => v} />
          </div>
          <div className="card-foot row between">
            <span className="t-sm muted">Best day · <strong className="ink2">Saturday</strong> ({metric === "rev" ? money(3880) : metric === "occ" ? "96%" : "12 bookings"})</span>
            <button className="link t-sm" onClick={() => go("analytics")}>Full analytics <HI.arrowR s={13} style={{ verticalAlign: -1 }} /></button>
          </div>
        </div>

        <div className="card">
          <CardHead title="Today's schedule" sub={H.today.length + " bookings · 7am–9pm"}
            right={<button className="btn btn-quiet btn-sm" onClick={() => go("bookings")}>All</button>} />
          <div className="card-pad" style={{ maxHeight: 340, overflowY: "auto" }}>
            <TodaySchedule openBooking={openBooking} />
          </div>
        </div>
      </div>

      {/* insights */}
      <div className="row between" style={{ marginBottom: 12 }}>
        <div className="t-h2 nowrap">Insights for you</div>
        <span className="t-xs muted">Updated daily from your booking data</span>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 16 }}>
        {H.insights.map((ins, i) => <InsightCard key={i} ins={ins} go={go} toast={toast} />)}
      </div>
    </div>
  );
}

export default Dashboard;
