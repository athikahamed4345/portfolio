import { useState } from 'react'
import H from '../data'
import HI from '../components/Icons'
import { Av, Stars, StatusBadge, Delta, Kpi, Banner, Empty, SkeletonRows, BarChart, Sparkline, CardHead, money } from '../components/SharedComponents'

/* ============ CoCafe Host — Reviews ============ */
function ReviewCard({ r, onRespond }) {
  const [replying, setReplying] = useState(false);
  const [text, setText] = useState("");
  return (
    <div className="card card-pad" style={{ borderColor: r.flag === "needs-response" ? "color-mix(in srgb, var(--clay) 32%, var(--border))" : "var(--border)" }}>
      <div className="row between" style={{ marginBottom: 10 }}>
        <div className="row g10">
          <Av name={r.guest} c={r.c} size="md" />
          <div>
            <div className="t-sm" style={{ fontWeight: 700 }}>{r.guest}</div>
            <div className="row g8" style={{ marginTop: 2 }}><Stars value={r.stars} size={13} /><span className="t-xs muted">· {r.date} · {r.booking}</span></div>
          </div>
        </div>
        {r.flag === "needs-response" && <span className="badge clay"><span className="bd" />Needs response</span>}
      </div>

      <p className="t-sm" style={{ lineHeight: 1.6, color: "var(--ink-2)", margin: "0 0 10px" }}>"{r.text}"</p>
      <div className="row g6 wrap">{r.tags.map((t) => <span key={t} className="chip" style={{ padding: "3px 9px", fontSize: 11.5 }}>{t}</span>)}</div>

      {/* response */}
      {r.responded ? (
        <div style={{ marginTop: 12, padding: "11px 13px", background: "var(--surface-2)", borderRadius: "var(--r)", borderLeft: "3px solid var(--green)" }}>
          <div className="row g8" style={{ marginBottom: 4 }}><Av name={H.host.name} c={0} size="sm" /><span className="t-xs" style={{ fontWeight: 700 }}>You replied</span></div>
          <div className="t-sm" style={{ color: "var(--ink-2)", lineHeight: 1.5 }}>{r.response}</div>
        </div>
      ) : replying ? (
        <div style={{ marginTop: 12 }}>
          <textarea className="ta" placeholder={"Reply to " + r.guest + "… A warm, specific response works best."} value={text} onChange={(e) => setText(e.target.value)} style={{ minHeight: 70 }} />
          <div className="row g8" style={{ marginTop: 8, justifyContent: "flex-end" }}>
            <button className="btn btn-ghost btn-sm" onClick={() => setReplying(false)}>Cancel</button>
            <button className="btn btn-pri btn-sm" disabled={!text.trim()} onClick={() => { onRespond(r.id, text); setReplying(false); }}>Post reply</button>
          </div>
        </div>
      ) : (
        <button className="btn btn-ghost btn-sm" style={{ marginTop: 12 }} onClick={() => setReplying(true)}><HI.reply s={14} /> Respond</button>
      )}
    </div>
  );
}

function Reviews({ toast }) {
  const [reviews, setReviews] = useState(H.reviews);
  const [filter, setFilter] = useState("all");
  const total = H.locations[0].reviews;
  const avg = 4.9;
  const maxN = Math.max(...H.ratingBreakdown.map((b) => b.n));

  const respond = (id, text) => {
    setReviews((rs) => rs.map((r) => r.id === id ? { ...r, responded: true, response: text + " — " + H.host.name, flag: null } : r));
    toast("Reply posted", "Your response is now public");
  };

  let list = reviews;
  if (filter === "unanswered") list = reviews.filter((r) => !r.responded);
  else if (filter === "critical") list = reviews.filter((r) => r.stars <= 3);

  const unanswered = reviews.filter((r) => !r.responded).length;

  return (
    <div className="page fade-in">
      <div className="page-head row between wrap g16">
        <div>
          <div className="ttl">Reviews</div>
          <div className="sub">214 guests have reviewed Loftworks Coffee.</div>
        </div>
        {unanswered > 0 && <span className="badge clay"><span className="bd" />{unanswered} awaiting your reply</span>}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "320px 1fr", gap: 20, alignItems: "start" }}>
        {/* summary rail */}
        <div className="col g20" style={{ position: "sticky", top: 80 }}>
          <div className="card card-pad" style={{ textAlign: "center" }}>
            <div style={{ fontSize: 46, fontWeight: 800, letterSpacing: "-.02em", lineHeight: 1 }}>{avg}</div>
            <div style={{ margin: "8px 0 6px", display: "flex", justifyContent: "center" }}><Stars value={5} size={18} /></div>
            <div className="t-xs muted">Based on {total} reviews · <span className="green" style={{ fontWeight: 700 }}>Superhost</span></div>
            <hr className="hr" style={{ margin: "16px 0" }} />
            <div className="col g7">
              {H.ratingBreakdown.map((b) => (
                <div key={b.star} className="row g8">
                  <span className="t-xs mono muted" style={{ width: 10 }}>{b.star}</span>
                  <HI.star s={12} style={{ color: "var(--amber)" }} />
                  <div className="meter grow"><span style={{ width: (b.n / maxN * 100) + "%", background: b.star <= 2 ? "var(--amber)" : "var(--green)" }} /></div>
                  <span className="t-xs muted" style={{ width: 26, textAlign: "right" }}>{b.n}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="card">
            <CardHead title="Rated by category" />
            <div className="card-pad col g12">
              {H.ratingDims.map((d) => (
                <div key={d.label}>
                  <div className="row between t-sm" style={{ marginBottom: 4 }}>
                    <span style={{ fontWeight: 600 }}>{d.label}</span>
                    <span className="mono" style={{ fontWeight: 700, color: d.v < 4.7 ? "var(--amber)" : "var(--ink)" }}>{d.v.toFixed(1)}</span>
                  </div>
                  <div className="meter"><span style={{ width: (d.v / 5 * 100) + "%", background: d.v < 4.7 ? "var(--amber)" : "var(--green)" }} /></div>
                </div>
              ))}
            </div>
            <div className="card-foot t-xs muted">WiFi & power is your lowest category — guests notice. A small network upgrade would lift it fastest.</div>
          </div>
        </div>

        {/* review list */}
        <div>
          <div className="row between wrap g12" style={{ marginBottom: 14 }}>
            <div className="seg">
              {[["all", "All"], ["unanswered", "Unanswered"], ["critical", "Critical"]].map(([k, l]) => (
                <button key={k} className={filter === k ? "on" : ""} onClick={() => setFilter(k)}>{l}</button>
              ))}
            </div>
            <span className="t-xs muted">Your reply rate: <strong className="ink2">96%</strong> · usually within a day</span>
          </div>

          {list.length === 0 ? (
            <div className="tbl-wrap"><Empty icon={<HI.checkCircle s={22} />} title="All caught up" desc={filter === "unanswered" ? "You've replied to every review. Nicely done — guests notice hosts who respond." : "No reviews match this filter."} /></div>
          ) : (
            <div className="col g14">
              {list.map((r) => <ReviewCard key={r.id} r={r} onRespond={respond} />)}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Reviews;
