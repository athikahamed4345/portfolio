import React from 'react'

/* ============ CoCafe Host — icon set ============ */
const HIc = ({ d, s = 18, fill = "none", sw = 1.7, ...p }) => (
  <svg width={s} height={s} viewBox="0 0 24 24" fill={fill} stroke="currentColor"
    strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" {...p}>{d}</svg>
);

// Create a Proxy to make icons work as React components
const createIconProxy = (iconObj) => {
  return new Proxy(iconObj, {
    get: (target, prop) => {
      if (prop in target) {
        const iconFn = target[prop];
        // Return a React component
        return (props) => iconFn(props);
      }
      return undefined;
    }
  });
};

const HI = {
  dash: (p) => <HIc {...p} d={<><rect x="3" y="3" width="8" height="8" rx="2" /><rect x="13" y="3" width="8" height="5" rx="2" /><rect x="13" y="10" width="8" height="11" rx="2" /><rect x="3" y="13" width="8" height="8" rx="2" /></>} />,
  calendar: (p) => <HIc {...p} d={<><rect x="3.5" y="5" width="17" height="15" rx="2.5" /><path d="M3.5 9.5h17M8 3v4M16 3v4" /></>} />,
  clock: (p) => <HIc {...p} d={<><circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 1.8" /></>} />,
  tag: (p) => <HIc {...p} d={<><path d="M3.5 11.5 11 4h7v7l-7.5 7.5a2 2 0 0 1-2.8 0l-4.2-4.2a2 2 0 0 1 0-2.8Z" /><circle cx="14.5" cy="7.5" r="1.3" fill="currentColor" stroke="none" /></>} />,
  chart: (p) => <HIc {...p} d={<><path d="M4 20V10M10 20V4M16 20v-7M22 20H2" /></>} />,
  store: (p) => <HIc {...p} d={<><path d="M4 9.5 5.2 4h13.6L20 9.5M4 9.5h16M4 9.5a2.5 2.5 0 0 0 5 0 2.5 2.5 0 0 0 5 0 2.5 2.5 0 0 0 5 0M5.5 11.5V20h13v-8.5" /><path d="M9.5 20v-5h5v5" /></>} />,
  star: (p) => <HIc {...p} fill={p && p.fill === "none" ? "none" : "currentColor"} sw={p && p.off ? 1.6 : 0} d={<path d="m12 3 2.5 5.3 5.8.8-4.2 4 .9 5.7L12 16.9 7 19.6l.9-5.7-4.2-4 5.8-.8L12 3Z" />} />,
  starLine: (p) => <HIc {...p} d={<path d="m12 3 2.5 5.3 5.8.8-4.2 4 .9 5.7L12 16.9 7 19.6l.9-5.7-4.2-4 5.8-.8L12 3Z" />} />,
  bell: (p) => <HIc {...p} d={<><path d="M6 9a6 6 0 0 1 12 0c0 5 2 6 2 6H4s2-1 2-6Z" /><path d="M10 19a2 2 0 0 0 4 0" /></>} />,
  search: (p) => <HIc {...p} d={<><circle cx="11" cy="11" r="7" /><path d="m20 20-3.2-3.2" /></>} />,
  help: (p) => <HIc {...p} d={<><circle cx="12" cy="12" r="9" /><path d="M9.2 9.3a2.8 2.8 0 0 1 5.4 1c0 1.8-2.6 2.2-2.6 4" /><circle cx="12" cy="17" r="1" fill="currentColor" stroke="none" /></>} />,
  settings: (p) => <HIc {...p} d={<><circle cx="12" cy="12" r="3" /><path d="M19.4 14.5a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-2.9 1.2 2 2 0 0 1-4 0 1.7 1.7 0 0 0-2.9-1.2l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0-1.2-2.9 2 2 0 0 1 0-4 1.7 1.7 0 0 0 1.2-2.9l-.1-.1A2 2 0 1 1 7.2 3.6l.1.1a1.7 1.7 0 0 0 2.9-1.2 2 2 0 0 1 4 0 1.7 1.7 0 0 0 2.9 1.2l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.9Z" /></>} />,
  wallet: (p) => <HIc {...p} d={<><rect x="3" y="6" width="18" height="13" rx="2.5" /><path d="M3 10h18" /><circle cx="16.5" cy="14" r="1.2" fill="currentColor" stroke="none" /></>} />,
  wifi: (p) => <HIc {...p} d={<><path d="M2.5 8.5a16 16 0 0 1 19 0" /><path d="M5.5 12a11 11 0 0 1 13 0" /><path d="M8.5 15.5a6 6 0 0 1 7 0" /><circle cx="12" cy="19" r="1" fill="currentColor" stroke="none" /></>} />,
  plug: (p) => <HIc {...p} d={<><path d="M9 2v5M15 2v5" /><path d="M6 7h12v3a6 6 0 0 1-12 0V7Z" /><path d="M12 16v6" /></>} />,
  volume: (p) => <HIc {...p} d={<><path d="M4 9v6h4l5 4V5L8 9H4Z" /><path d="M17 9a4 4 0 0 1 0 6" /></>} />,
  coffee: (p) => <HIc {...p} d={<><path d="M4 9h13v4a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5V9Z" /><path d="M17 10h2.5a2.5 2.5 0 0 1 0 5H17" /><path d="M8 3c-.5.8-.5 1.6 0 2.4M12 3c-.5.8-.5 1.6 0 2.4" /></>} />,
  seat: (p) => <HIc {...p} d={<><path d="M6 10V6a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v4" /><path d="M5 10h14a1 1 0 0 1 1 1v3a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-3a1 1 0 0 1 1-1Z" /><path d="M7 16v3M17 16v3" /></>} />,
  users: (p) => <HIc {...p} d={<><circle cx="9" cy="8" r="3.2" /><path d="M3.5 19a5.5 5.5 0 0 1 11 0" /><path d="M16 5.2a3.2 3.2 0 0 1 0 6M21 19a5.5 5.5 0 0 0-4-5.3" /></>} />,
  user: (p) => <HIc {...p} d={<><circle cx="12" cy="8" r="3.6" /><path d="M5 20a7 7 0 0 1 14 0" /></>} />,
  pin: (p) => <HIc {...p} d={<><path d="M12 21s-6.5-5.5-6.5-10a6.5 6.5 0 0 1 13 0c0 4.5-6.5 10-6.5 10Z" /><circle cx="12" cy="11" r="2.4" /></>} />,
  trend: (p) => <HIc {...p} d={<><path d="M3 17l5-5 3.5 3.5L20 7" /><path d="M15 7h5v5" /></>} />,
  trendDown: (p) => <HIc {...p} d={<><path d="M3 7l5 5 3.5-3.5L20 17" /><path d="M15 17h5v-5" /></>} />,
  alert: (p) => <HIc {...p} d={<><path d="M12 3.5 22 19.5H2L12 3.5Z" /><path d="M12 10v4" /><circle cx="12" cy="17" r="1" fill="currentColor" stroke="none" /></>} />,
  info: (p) => <HIc {...p} d={<><circle cx="12" cy="12" r="9" /><path d="M12 11v5" /><circle cx="12" cy="8" r="1" fill="currentColor" stroke="none" /></>} />,
  check: (p) => <HIc {...p} d={<path d="m5 12.5 4.5 4.5L19 7" />} />,
  checkCircle: (p) => <HIc {...p} d={<><circle cx="12" cy="12" r="9" /><path d="m8 12 2.5 2.5L16 9" /></>} />,
  x: (p) => <HIc {...p} d={<path d="M6 6l12 12M18 6 6 18" />} />,
  plus: (p) => <HIc {...p} d={<path d="M12 5v14M5 12h14" />} />,
  minus: (p) => <HIc {...p} d={<path d="M5 12h14" />} />,
  chevD: (p) => <HIc {...p} d={<path d="m6 9 6 6 6-6" />} />,
  chevR: (p) => <HIc {...p} d={<path d="m9 6 6 6-6 6" />} />,
  chevL: (p) => <HIc {...p} d={<path d="m15 6-6 6 6 6" />} />,
  arrowR: (p) => <HIc {...p} d={<><path d="M5 12h14" /><path d="m13 6 6 6-6 6" /></>} />,
  arrowUpR: (p) => <HIc {...p} d={<><path d="M7 17 17 7" /><path d="M8 7h9v9" /></>} />,
  edit: (p) => <HIc {...p} d={<><path d="M4 20h4L18.5 9.5a2 2 0 0 0-3-3L5 17v3Z" /><path d="M13.5 7.5l3 3" /></>} />,
  trash: (p) => <HIc {...p} d={<><path d="M4 7h16M9 7V5a1.5 1.5 0 0 1 1.5-1.5h3A1.5 1.5 0 0 1 15 5v2M6 7l1 12.5A1.5 1.5 0 0 0 8.5 21h7a1.5 1.5 0 0 0 1.5-1.5L18 7" /></>} />,
  dots: (p) => <HIc {...p} d={<><circle cx="5" cy="12" r="1.4" fill="currentColor" stroke="none" /><circle cx="12" cy="12" r="1.4" fill="currentColor" stroke="none" /><circle cx="19" cy="12" r="1.4" fill="currentColor" stroke="none" /></>} />,
  image: (p) => <HIc {...p} d={<><rect x="3" y="4" width="18" height="16" rx="2.5" /><circle cx="8.5" cy="9.5" r="1.6" /><path d="m4 17 4.5-4.5a2 2 0 0 1 2.8 0L17 18" /><path d="m13 14 2-2a2 2 0 0 1 2.8 0L21 15" /></>} />,
  eye: (p) => <HIc {...p} d={<><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" /><circle cx="12" cy="12" r="3" /></>} />,
  eyeOff: (p) => <HIc {...p} d={<><path d="M10.6 6.1A9.8 9.8 0 0 1 12 6c6 0 9.5 6 9.5 6a16 16 0 0 1-2.4 3M6.2 7.8A15.5 15.5 0 0 0 2.5 12S6 18 12 18a9.3 9.3 0 0 0 3.6-.7" /><path d="M9.9 9.9A3 3 0 0 0 14 14M4 4l16 16" /></>} />,
  lock: (p) => <HIc {...p} d={<><rect x="5" y="11" width="14" height="9" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></>} />,
  download: (p) => <HIc {...p} d={<><path d="M12 4v11M7 11l5 5 5-5" /><path d="M5 20h14" /></>} />,
  upload: (p) => <HIc {...p} d={<><path d="M12 20V9M7 12l5-5 5 5" /><path d="M5 4h14" /></>} />,
  filter: (p) => <HIc {...p} d={<path d="M4 6h16M7 12h10M10 18h4" />} />,
  refresh: (p) => <HIc {...p} d={<><path d="M4 12a8 8 0 0 1 13.7-5.6L20 8" /><path d="M20 4v4h-4" /><path d="M20 12a8 8 0 0 1-13.7 5.6L4 16" /><path d="M4 20v-4h4" /></>} />,
  megaphone: (p) => <HIc {...p} d={<><path d="M3 11v2a1 1 0 0 0 1 1h2l5 4V6L6 10H4a1 1 0 0 0-1 1Z" /><path d="M14 8a4 4 0 0 1 0 8" /><path d="M6 14v3a1.5 1.5 0 0 0 3 0v-1.5" /></>} />,
  percent: (p) => <HIc {...p} d={<><path d="M19 5 5 19" /><circle cx="7.5" cy="7.5" r="2" /><circle cx="16.5" cy="16.5" r="2" /></>} />,
  reply: (p) => <HIc {...p} d={<><path d="M9 7 4 12l5 5" /><path d="M4 12h10a6 6 0 0 1 6 6v1" /></>} />,
  message: (p) => <HIc {...p} d={<path d="M4 5h16a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H9l-4 3v-3H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Z" />} />,
  copy: (p) => <HIc {...p} d={<><rect x="9" y="9" width="11" height="11" rx="2" /><path d="M5 15V5a2 2 0 0 1 2-2h8" /></>} />,
  external: (p) => <HIc {...p} d={<><path d="M14 4h6v6M20 4l-9 9" /><path d="M18 14v4a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4" /></>} />,
  logout: (p) => <HIc {...p} d={<><path d="M9 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h3" /><path d="M16 16l4-4-4-4M20 12H9" /></>} />,
  print: (p) => <HIc {...p} d={<><path d="M7 8V3h10v5" /><rect x="4" y="8" width="16" height="8" rx="2" /><path d="M7 14h10v6H7z" /></>} />,
  shield: (p) => <HIc {...p} d={<><path d="M12 3l7 3v5c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6l7-3Z" /><path d="m9 12 2 2 4-4" /></>} />,
  building: (p) => <HIc {...p} d={<><rect x="5" y="3" width="14" height="18" rx="1.5" /><path d="M9 7h2M13 7h2M9 11h2M13 11h2M9 15h2M13 15h2" /></>} />,
  desk: (p) => <HIc {...p} d={<><path d="M3 7h18M5 7v12M19 7v12M5 13h14" /></>} />,
  block: (p) => <HIc {...p} d={<><circle cx="12" cy="12" r="9" /><path d="M5.6 5.6 18.4 18.4" /></>} />,
  sun: (p) => <HIc {...p} d={<><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4 12H2M22 12h-2M5 5l1.5 1.5M17.5 17.5 19 19M19 5l-1.5 1.5M6.5 17.5 5 19" /></>} />,
  gift: (p) => <HIc {...p} d={<><rect x="3.5" y="8" width="17" height="4" rx="1" /><path d="M5 12v8h14v-8M12 8v12" /><path d="M12 8S10.5 4 8.5 4a2 2 0 0 0 0 4Zm0 0s1.5-4 3.5-4a2 2 0 0 1 0 4Z" /></>} />,
  rupee: (p) => <HIc {...p} d={<><path d="M7 5h10M7 9h10M16 5c0 4-3 5-6 5h-3l7 9" /></>} />,
};

// Export both the raw object and the proxied version
const HI_Proxy = createIconProxy(HI);

export { HIc };
export default HI_Proxy;
