import { useState, useRef, useEffect } from 'react'
import H from './data'
import HI from './components/Icons'
import {
  Av, Stars, StatusBadge, Delta, Kpi, Banner, Empty, SkeletonRows, BarChart, Sparkline,
  ConfirmDialog, Drawer, Sidebar, Topbar, LocationSwitcher, Toasts, CardHead, NAV
} from './components/SharedComponents'
import Dashboard from './screens/Dashboard'
import Bookings from './screens/Bookings'
import Availability from './screens/Availability'
import Pricing from './screens/Pricing'
import Workspace from './screens/Workspace'
import Analytics from './screens/Analytics'
import Reviews from './screens/Reviews'

function LoginScreen({ onLogin }) {
  const [email, setEmail] = useState("meera@loftworks.cafe")
  return (
    <div style={{ display: "grid", placeItems: "center", minHeight: "100vh", background: "var(--surface)", padding: 20 }}>
      <div style={{ width: "100%", maxWidth: 380 }}>
        <div style={{ textAlign: "center", marginBottom: 40 }}>
          <div style={{ fontSize: 32, fontWeight: 800, marginBottom: 8 }}>CoCafe Host</div>
          <div className="muted">Manage your workspace</div>
        </div>
        <div className="card">
          <div className="card-pad col g14">
            <div><div className="t-h3" style={{ marginBottom: 4 }}>Welcome back</div><div className="t-sm muted">Sign in to manage your listings</div></div>
            <div className="field"><span className="lbl">Email</span><input className="inp" type="email" value={email} onChange={(e) => setEmail(e.target.value)} /></div>
            <div className="field"><span className="lbl">Password</span><input className="inp" type="password" defaultValue="demo" /></div>
            <button className="btn btn-pri btn-block" onClick={() => onLogin(email)}>Sign in</button>
          </div>
        </div>
        <div className="t-xs muted" style={{ marginTop: 16, textAlign: "center" }}>Demo: Use any email to sign in</div>
      </div>
    </div>
  )
}

function HelpScreen({ toast }) {
  const topics = [
    [HI.calendar({ s: 18 }), "Managing bookings", "Confirm, modify, cancel and handle no-shows."],
    [HI.tag({ s: 18 }), "Pricing & payouts", "Set rates, run promos, understand fees."],
    [HI.clock({ s: 18 }), "Availability", "Opening hours, blocking dates, holidays."],
    [HI.star({ s: 18 }), "Reviews", "Responding well and lifting your rating."],
    [HI.shield({ s: 18 }), "Policies & disputes", "Cancellation rules and guest issues."],
    [HI.wallet({ s: 18 }), "Getting paid", "Payout schedule and bank details."],
  ];
  return (
    <div className="page fade-in">
      <div className="page-head"><div className="ttl">Help & resources</div><div className="sub">Guides, answers and a real human when you need one.</div></div>
      <div className="card" style={{ marginBottom: 20 }}>
        <div className="card-pad row between wrap g16">
          <div className="row g12">
            <span style={{ width: 42, height: 42, borderRadius: 11, background: "var(--green-weak)", color: "var(--green)", display: "grid", placeItems: "center" }}>
              {HI.message({ s: 20 })}
            </span>
            <div><div className="t-h3">Talk to host support</div><div className="t-sm muted">Avg. reply under 30 min, 8am–10pm IST.</div></div>
          </div>
          <button className="btn btn-pri" onClick={() => toast("Chat started", "A host specialist will join shortly")}>Start a chat</button>
        </div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 16 }}>
        {topics.map(([ic, t, d], i) => (
          <button key={i} className="card card-pad" style={{ textAlign: "left" }} onClick={() => toast("Opening guide", t)}>
            <span style={{ color: "var(--green)" }}>{ic}</span>
            <div className="t-h3" style={{ margin: "10px 0 4px" }}>{t}</div>
            <div className="t-sm muted" style={{ lineHeight: 1.5 }}>{d}</div>
          </button>
        ))}
      </div>
    </div>
  );
}

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(true)
  const [route, setRoute] = useState("dashboard")
  const [location, setLocation] = useState(H.locations[0])
  const [locSwitch, setLocSwitch] = useState(false)
  const [toasts, setToasts] = useState([])
  const [actions, setActions] = useState(() => JSON.parse(localStorage.getItem("cocafe_actions") || JSON.stringify(H.actions)))
  const [notifications, setNotifications] = useState(() => JSON.parse(localStorage.getItem("cocafe_notifications") || JSON.stringify(H.notifications)))
  const [openBookingId, setOpenBookingId] = useState(null)
  const [locations, setLocations] = useState(H.locations)
  const [addingSpace, setAddingSpace] = useState(false)
  const [newSpaceName, setNewSpaceName] = useState("")
  const tid = useRef(0)

  useEffect(() => { localStorage.setItem("cocafe_actions", JSON.stringify(actions)); }, [actions])
  useEffect(() => { localStorage.setItem("cocafe_notifications", JSON.stringify(notifications)); }, [notifications])

  const toast = (title, desc, kind) => {
    const id = ++tid.current
    setToasts((t) => [...t, { id, title, desc, kind }])
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3600)
  }
  const dismiss = (id) => setToasts((t) => t.filter((x) => x.id !== id))

  const go = (r) => { setRoute(r); window.scrollTo(0, 0); }

  const resolveAction = (id, msg) => {
    setActions((a) => a.filter((x) => x.id !== id))
    toast(msg)
  }
  const onNotif = (cmd) => { if (cmd === "read-all") { setNotifications((n) => n.map((x) => ({ ...x, unread: false }))); toast("All caught up"); } }

  const handleLogin = (email) => { setIsLoggedIn(true); toast("Signed in", email); }
  const handleLogout = () => { setIsLoggedIn(false); toast("Signed out", "You've been logged out successfully"); }
  const handleAddSpace = () => {
    if (!newSpaceName.trim()) return;
    const newLoc = { id: `loc_${Date.now()}`, name: newSpaceName, area: "New area", city: "Chennai", address: "TBA", thumb: H.locations[0].thumb, status: "paused", seats: 4, rating: 0, reviews: 0 };
    setLocations([...locations, newLoc]);
    setLocation(newLoc);
    setAddingSpace(false);
    setNewSpaceName("");
    toast("Space added", newSpaceName + " added to your account");
  }

  const openBooking = (bid) => { setOpenBookingId(bid); go("bookings"); }

  if (!isLoggedIn) return <LoginScreen onLogin={handleLogin} />

  const primaryAction = {
    dashboard: <button className="btn btn-pri btn-sm hide-sm" onClick={() => go("availability")}>{HI.block({ s: 15 })} Block time</button>,
    bookings: null,
    reviews: null,
  }[route] || null;

  let screen = null
  if (route === "dashboard") screen = <Dashboard go={go} toast={toast} openBooking={openBooking} actions={actions} resolveAction={resolveAction} />;
  else if (route === "bookings") screen = <Bookings toast={toast} openId={openBookingId} clearOpen={() => setOpenBookingId(null)} />;
  else if (route === "availability") screen = <Availability toast={toast} />;
  else if (route === "pricing") screen = <Pricing toast={toast} />;
  else if (route === "workspace") screen = <Workspace toast={toast} />;
  else if (route === "analytics") screen = <Analytics toast={toast} />;
  else if (route === "reviews") screen = <Reviews toast={toast} />;
  else if (route === "help") screen = <HelpScreen toast={toast} />;
  else screen = <Dashboard go={go} toast={toast} openBooking={openBooking} actions={actions} resolveAction={resolveAction} />;

  return (
    <div className="shell">
      <Sidebar route={route} go={go} location={location} openLocSwitch={() => setLocSwitch(true)} actionsCount={actions.length} onLogout={handleLogout} />
      <div className="main">
        <Topbar route={route} notifications={notifications} onNotif={onNotif} primaryAction={primaryAction} />
        <div className="main-scroll">{screen}</div>
      </div>

      {locSwitch && <LocationSwitcher current={location} locations={locations} onClose={() => setLocSwitch(false)} onAddSpace={() => { setAddingSpace(true); setLocSwitch(false); }}
        onPick={(l) => { setLocation(l); setLocSwitch(false); toast("Switched to " + l.name, l.area + ", " + l.city); }} />}

      {addingSpace && (
        <div className="modal">
          <div className="scrim" onClick={() => setAddingSpace(false)} />
          <div className="modal-card">
            <div className="modal-b">
              <div className="t-h2" style={{ marginBottom: 14 }}>Add a new space</div>
              <div className="col g14">
                <div className="field"><span className="lbl">Space name</span><input className="inp" placeholder="e.g., Downtown Coffee Lounge" value={newSpaceName} onChange={(e) => setNewSpaceName(e.target.value)} autoFocus /></div>
                <div className="field"><span className="lbl">Area</span><input className="inp" placeholder="e.g., Downtown" /></div>
                <div className="field"><span className="lbl">Address</span><input className="inp" placeholder="Full address" /></div>
              </div>
            </div>
            <div className="modal-f">
              <button className="btn btn-ghost" onClick={() => { setAddingSpace(false); setNewSpaceName(""); }}>Cancel</button>
              <button className="btn btn-pri" disabled={!newSpaceName.trim()} onClick={handleAddSpace}>Create space</button>
            </div>
          </div>
        </div>
      )}

      <Toasts items={toasts} dismiss={dismiss} />
    </div>
  )
}
