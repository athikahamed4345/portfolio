import { useState } from 'react'
import H from '../data'
import HI from '../components/Icons'
import { Av, Stars, StatusBadge, Delta, Kpi, Banner, Empty, SkeletonRows, BarChart, Sparkline, CardHead, money } from '../components/SharedComponents'

/* ============ CoCafe Host — Workspace (Listing) ============ */
function PhotoTile({ p, onCover, onRemove }) {
  return (
    <div style={{ position: "relative", borderRadius: "var(--r)", overflow: "hidden", aspectRatio: "4/3", border: "1px solid var(--border)" }}>
      <img src={p.src} alt={p.label} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(transparent 55%, rgba(20,16,10,.6))" }} />
      {p.cover && <span className="badge" style={{ position: "absolute", top: 8, left: 8, background: "#fff", color: "var(--ink)" }}><HI.star s={11} style={{ color: "var(--amber)" }} />Cover</span>}
      <span style={{ position: "absolute", bottom: 7, left: 9, color: "#fff", fontSize: 12, fontWeight: 600 }}>{p.label}</span>
      <div className="row g4" style={{ position: "absolute", top: 7, right: 7 }}>
        {!p.cover && <button className="tb-icon" style={{ width: 28, height: 28, background: "rgba(255,255,255,.92)" }} title="Make cover" onClick={onCover}><HI.star s={14} /></button>}
        <button className="tb-icon" style={{ width: 28, height: 28, background: "rgba(255,255,255,.92)", color: "var(--red)" }} title="Remove" onClick={onRemove}><HI.trash s={14} /></button>
      </div>
    </div>
  );
}

function Workspace({ toast }) {
  const loc = H.locations[0];
  const [visible, setVisible] = useState(true);
  const [photos, setPhotos] = useState(H.gallery);
  const [amenities, setAmenities] = useState(H.amenityGroups);
  const [wifi, setWifi] = useState({ down: 240, up: 90, tested: "41 days ago" });
  const [seats, setSeats] = useState(loc.seats);
  const [dirty, setDirty] = useState(false);

  const setCover = (id) => { setPhotos((ps) => ps.map((p) => ({ ...p, cover: p.id === id }))); setDirty(true); toast("Cover photo updated"); };
  const remove = (id) => { setPhotos((ps) => ps.filter((p) => p.id !== id)); setDirty(true); };
  const toggleAm = (gi, k) => { setAmenities((g) => g.map((grp, i) => i === gi ? { ...grp, items: grp.items.map((it) => it.k === k ? { ...it, on: !it.on } : it) } : grp)); setDirty(true); };

  const amOnCount = amenities.reduce((s, g) => s + g.items.filter((i) => i.on).length, 0);

  return (
    <div className="page fade-in">
      <div className="page-head row between wrap g16">
        <div>
          <div className="ttl">Workspace</div>
          <div className="sub">How your space appears to guests on CoCafe.</div>
        </div>
        <div className="row g8">
          <button className="btn btn-ghost" onClick={() => toast("Opening live listing")}><HI.external s={16} /> View live listing</button>
          <button className="btn btn-pri" disabled={!dirty} onClick={() => { setDirty(false); toast("Listing saved", "Your changes are live"); }}>Save changes</button>
        </div>
      </div>

      {/* wifi re-test reminder */}
      <div style={{ marginBottom: 20 }}>
        <Banner tone="amber" icon={<HI.wifi s={18} />} title="Time to re-test your WiFi"
          action={<button className="btn btn-ghost btn-sm" onClick={() => { setWifi({ ...wifi, tested: "just now" }); toast("Speed test started", "We'll update your badge in a minute"); }}>Run speed test</button>}>
          Your verified speed is {wifi.tested}. Guests trust fresh numbers — re-test to keep your “Verified WiFi” badge.
        </Banner>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1.55fr 1fr", gap: 20, alignItems: "start" }}>
        {/* LEFT */}
        <div className="col g20">
          {/* details */}
          <div className="card">
            <CardHead title="Listing details" />
            <div className="card-pad col g14">
              <div className="field"><span className="lbl">Workspace name</span><input className="inp" defaultValue={loc.name} onChange={() => setDirty(true)} /></div>
              <div className="field"><span className="lbl">Tagline</span><input className="inp" defaultValue="A skylit loft built for deep-focus mornings" onChange={() => setDirty(true)} />
                <span className="hint">Shown under your name in search. Keep it under 60 characters.</span></div>
              <div className="field"><span className="lbl">About this space</span>
                <textarea className="ta" onChange={() => setDirty(true)} defaultValue="A skylit loft of warm oak desks and slow filter coffee. Built for deep-focus mornings — the quietest room in Nungambakkam. Power at every seat, a phone booth for calls, and bottomless filter coffee while you work." /></div>
              <div className="field"><span className="lbl">Address</span><input className="inp" defaultValue={loc.address} onChange={() => setDirty(true)} /></div>
            </div>
          </div>

          {/* photos */}
          <div className="card">
            <CardHead title="Photos" sub={photos.length + " photos · drag to reorder"}
              right={<button className="btn btn-soft btn-sm" onClick={() => toast("Upload photos", "Drag images here or browse")}><HI.upload s={14} /> Add</button>} />
            <div className="card-pad">
              {photos.length === 0 ? (
                <Empty icon={<HI.image s={22} />} title="No photos yet" desc="Listings with 5+ photos get up to 2× more bookings. Add your best room shots." action={<button className="btn btn-pri btn-sm"><HI.upload s={14} /> Upload photos</button>} />
              ) : (
                <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 12 }}>
                  {photos.map((p) => <PhotoTile key={p.id} p={p} onCover={() => setCover(p.id)} onRemove={() => remove(p.id)} />)}
                </div>
              )}
            </div>
          </div>

          {/* amenities */}
          <div className="card">
            <CardHead title="Amenities" sub={amOnCount + " offered"} />
            <div className="card-pad col g18">
              {amenities.map((g, gi) => (
                <div key={g.group}>
                  <div className="t-eyebrow" style={{ marginBottom: 10 }}>{g.group}</div>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(2,1fr)", gap: 8 }}>
                    {g.items.map((it) => (
                      <button key={it.k} className="row g10" onClick={() => toggleAm(gi, it.k)}
                        style={{ padding: "9px 11px", borderRadius: "var(--r)", border: "1px solid " + (it.on ? "var(--green)" : "var(--border-2)"), background: it.on ? "var(--green-weaker)" : "var(--surface)", textAlign: "left" }}>
                        <span style={{ width: 20, height: 20, borderRadius: 6, background: it.on ? "var(--green)" : "var(--surface-3)", color: it.on ? "#fff" : "var(--faint)", display: "grid", placeItems: "center", flexShrink: 0 }}>
                          {it.on ? <HI.check s={13} /> : <HI.plus s={13} />}
                        </span>
                        <span className="t-sm" style={{ fontWeight: 600, color: it.on ? "var(--ink)" : "var(--ink-2)" }}>{it.label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* RIGHT */}
        <div className="col g20">
          {/* visibility */}
          <div className="card">
            <CardHead title="Visibility" />
            <div className="card-pad">
              <div className="row between" style={{ marginBottom: 12 }}>
                <div className="row g10">
                  <span style={{ width: 36, height: 36, borderRadius: 9, background: visible ? "var(--green-weak)" : "var(--surface-3)", color: visible ? "var(--green)" : "var(--muted)", display: "grid", placeItems: "center" }}>
                    {visible ? <HI.eye s={18} /> : <HI.eyeOff s={18} />}
                  </span>
                  <div>
                    <div className="t-sm" style={{ fontWeight: 700 }}>{visible ? "Listed & bookable" : "Hidden from search"}</div>
                    <div className="t-xs muted">{visible ? "Guests can find and book you" : "Existing bookings are unaffected"}</div>
                  </div>
                </div>
                <button className={"toggle" + (visible ? " on" : "")} onClick={() => { setVisible((v) => !v); toast(visible ? "Listing paused" : "Listing is live", visible ? "You won't get new bookings until you re-list" : "Guests can book you again"); }} />
              </div>
              {!visible && <Banner tone="amber" icon={<HI.alert s={16} />}>While paused, you'll keep honoring confirmed bookings but won't appear in search.</Banner>}
            </div>
          </div>

          {/* seating */}
          <div className="card">
            <CardHead title="Seating capacity" />
            <div className="card-pad">
              <div className="row between">
                <div><div className="t-sm" style={{ fontWeight: 650 }}>Bookable desks</div><div className="t-xs muted">Max guests per time slot</div></div>
                <div className="row g8">
                  <button className="btn btn-soft btn-icon btn-sm" onClick={() => { setSeats((s) => Math.max(1, s - 1)); setDirty(true); }}><HI.minus s={14} /></button>
                  <span className="mono" style={{ fontWeight: 700, fontSize: 17, width: 28, textAlign: "center" }}>{seats}</span>
                  <button className="btn btn-soft btn-icon btn-sm" onClick={() => { setSeats((s) => s + 1); setDirty(true); }}><HI.plus s={14} /></button>
                </div>
              </div>
            </div>
          </div>

          {/* wifi */}
          <div className="card">
            <CardHead title="WiFi" right={<span className="badge green"><span className="bd" />Verified</span>} />
            <div className="card-pad">
              <div className="row g16">
                <div className="grow"><div className="t-xs muted">Download</div><div className="mono" style={{ fontWeight: 700, fontSize: 20 }}>{wifi.down}<span className="t-xs muted"> Mbps</span></div></div>
                <span className="vr" style={{ height: 38 }} />
                <div className="grow"><div className="t-xs muted">Upload</div><div className="mono" style={{ fontWeight: 700, fontSize: 20 }}>{wifi.up}<span className="t-xs muted"> Mbps</span></div></div>
              </div>
              <div className="t-xs muted" style={{ marginTop: 10 }}>Last tested {wifi.tested}</div>
            </div>
          </div>

          {/* policies */}
          <div className="card">
            <CardHead title="Policies" />
            <div className="card-pad col g12">
              <div className="field"><span className="lbl">Cancellation</span>
                <select className="sel" onChange={() => setDirty(true)} defaultValue="flex"><option value="flex">Flexible — free up to 1h before</option><option value="mod">Moderate — free up to 24h before</option><option value="strict">Strict — 50% refund</option></select></div>
              <div className="row between" style={{ padding: "4px 0" }}>
                <div><div className="t-sm" style={{ fontWeight: 600 }}>No-show fee</div><div className="t-xs muted">Charge 50% if a guest doesn't show</div></div>
                <button className="toggle on" onClick={() => toast("Policy updated")} />
              </div>
              <div className="row between" style={{ padding: "4px 0" }}>
                <div><div className="t-sm" style={{ fontWeight: 600 }}>Instant book</div><div className="t-xs muted">Guests book without approval</div></div>
                <button className="toggle on" onClick={() => toast("Policy updated")} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Workspace;
