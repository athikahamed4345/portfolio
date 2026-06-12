/* ============ CoCafe Host — app shell ============ */
function HelpScreen({ toast }) {
  const topics = [
    [<HI.calendar s={18} />, "Managing bookings", "Confirm, modify, cancel and handle no-shows."],
    [<HI.tag s={18} />, "Pricing & payouts", "Set rates, run promos, understand fees."],
    [<HI.clock s={18} />, "Availability", "Opening hours, blocking dates, holidays."],
    [<HI.star s={18} />, "Reviews", "Responding well and lifting your rating."],
    [<HI.shield s={18} />, "Policies & disputes", "Cancellation rules and guest issues."],
    [<HI.wallet s={18} />, "Getting paid", "Payout schedule and bank details."],
  ];
  return (
    <div className="page fade-in">
      <div className="page-head"><div className="ttl">Help & resources</div><div className="sub">Guides, answers and a real human when you need one.</div></div>
      <div className="card" style={{ marginBottom: 20 }}>
        <div className="card-pad row between wrap g16">
          <div className="row g12">
            <span style={{ width: 42, height: 42, borderRadius: 11, background: "var(--green-weak)", color: "var(--green)", display: "grid", placeItems: "center" }}><HI.message s={20} /></span>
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

function HostApp() {
  const [route, setRoute] = useState("dashboard");
  const [location, setLocation] = useState(H.locations[0]);
  const [locSwitch, setLocSwitch] = useState(false);
  const [toasts, setToasts] = useState([]);
  const [actions, setActions] = useState(H.actions);
  const [notifications, setNotifications] = useState(H.notifications);
  const [openBookingId, setOpenBookingId] = useState(null);
  const tid = useRef(0);

  const toast = (title, desc, kind) => {
    const id = ++tid.current;
    setToasts((t) => [...t, { id, title, desc, kind }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3600);
  };
  const dismiss = (id) => setToasts((t) => t.filter((x) => x.id !== id));

  const go = (r) => { setRoute(r); window.scrollTo(0, 0); };

  const resolveAction = (id, msg) => {
    setActions((a) => a.filter((x) => x.id !== id));
    toast(msg);
  };
  const onNotif = (cmd) => { if (cmd === "read-all") { setNotifications((n) => n.map((x) => ({ ...x, unread: false }))); toast("All caught up"); } };

  const openBooking = (bid) => { setOpenBookingId(bid); go("bookings"); };

  // contextual primary action for the topbar
  const primaryAction = {
    dashboard: <button className="btn btn-pri btn-sm hide-sm" onClick={() => go("availability")}><HI.block s={15} /> Block time</button>,
    bookings: null,
    reviews: null,
  }[route] || null;

  let screen = null;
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
      <Sidebar route={route} go={go} location={location} openLocSwitch={() => setLocSwitch(true)} actionsCount={actions.length} />
      <div className="main">
        <Topbar route={route} notifications={notifications} onNotif={onNotif} primaryAction={primaryAction} />
        <div className="main-scroll">{screen}</div>
      </div>

      {locSwitch && <LocationSwitcher current={location} onClose={() => setLocSwitch(false)}
        onPick={(l) => { setLocation(l); setLocSwitch(false); toast("Switched to " + l.name, l.area + ", " + l.city); }} />}
      <Toasts items={toasts} dismiss={dismiss} />
    </div>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(<HostApp />);
