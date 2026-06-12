/* ── Reserve — Café Workspace Booking ──────────────────────────────────────── */
'use strict';

const DESK_SLOTS = [
  '07:00','08:00','09:00','10:00','11:00','12:00',
  '13:00','14:00','15:00','16:00','17:00','18:00','19:00',
];

// Always workspace booking — dining removed
const SEARCH_TYPE = 'work_desk';

// ── State ─────────────────────────────────────────────────────────────────────
let searchParams  = null;
let selectedVenue = null;
let selectedDesk  = null;

// ── Helpers ───────────────────────────────────────────────────────────────────
function fmt12(slot) {
  const [h, m] = slot.split(':').map(Number);
  const ap = h >= 12 ? 'PM' : 'AM';
  const h12 = h > 12 ? h - 12 : h === 0 ? 12 : h;
  return `${h12}:${String(m).padStart(2,'0')} ${ap}`;
}
function endTime(startSlot, durationMins) {
  const [h, m] = startSlot.split(':').map(Number);
  const total = h * 60 + m + durationMins;
  const eh = Math.floor(total / 60) % 24;
  const em = total % 60;
  return `${String(eh).padStart(2,'0')}:${String(em).padStart(2,'0')}`;
}
function fmtDate(ds) {
  return new Date(ds + 'T12:00:00').toLocaleDateString('en-IN', {
    weekday: 'short', month: 'short', day: 'numeric', year: 'numeric',
  });
}
function fmtDur(m) {
  if (m === 60)     return '1 hr';
  if (m % 60 === 0) return `${m / 60} hrs`;
  return `${Math.floor(m / 60)}h ${m % 60}m`;
}
function fmtPrice(p) {
  return p != null ? `₹${Number(p).toFixed(0)}` : null;
}
function fmtTotal(pricePerHour, durationMins) {
  if (pricePerHour == null) return null;
  return `₹${Math.round(pricePerHour * durationMins / 60)}`;
}
function today() { return new Date().toISOString().split('T')[0]; }
function esc(s)  {
  return String(s)
    .replace(/&/g,'&amp;').replace(/</g,'&lt;')
    .replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}
function showToast(msg) {
  document.querySelector('.toast')?.remove();
  const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg;
  document.body.appendChild(t); setTimeout(() => t.remove(), 2200);
}

// ── Step indicator ────────────────────────────────────────────────────────────
function goTo(step) {
  document.getElementById('stepSearch').classList.toggle('hidden', step !== 1);
  document.getElementById('stepResults').classList.toggle('hidden', step !== 2);
  document.getElementById('stepForm').classList.toggle('hidden', step !== 3);
  [1,2,3,4].forEach(n => {
    const el = document.getElementById(`si${n}`);
    el.classList.remove('active','done');
    if (n === step) el.classList.add('active');
    if (n < step)   el.classList.add('done');
  });
  ['sl12','sl23','sl34'].forEach((id,i) => {
    document.getElementById(id)?.classList.toggle('done', i + 1 < step);
  });
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ── Static workspace venues (Indian locations, fallback when API unavailable) ──
const STATIC_VENUES = [
  {
    id:'v1', name:'The Garden Café', type:'cafe',
    cuisine:'Coffee & Light Bites',
    address:'27 5th Avenue, Anna Nagar, Chennai',
    opening_hours:'Mon – Sun  7:00 AM – 9:00 PM',
    image_emoji:'🌿', work_desks:3,
    min_desk_price:120, max_desk_price:150,
  },
  {
    id:'v3', name:'The Grand Bistro', type:'workspace',
    cuisine:'Café & Snacks',
    address:'55 Montieth Road, Nungambakkam, Chennai',
    opening_hours:'Daily  6:30 AM – 10:00 PM',
    image_emoji:'🏢', work_desks:1,
    min_desk_price:250, max_desk_price:250,
  },
  {
    id:'v4', name:'Urban Co-Work Café', type:'workspace',
    cuisine:'Café & Snacks',
    address:'88 Velachery Main Road, Velachery, Chennai',
    opening_hours:'Mon – Sat  7:00 AM – 8:00 PM',
    image_emoji:'💻', work_desks:4,
    min_desk_price:180, max_desk_price:220,
  },
  {
    id:'v7', name:'Bean & Brew', type:'cafe',
    cuisine:'Coffee & Artisan Bites',
    address:'5 Lattice Bridge Road, Adyar, Chennai',
    opening_hours:'Mon – Fri  6:30 AM – 6:00 PM · Sat – Sun  7:30 AM – 4:00 PM',
    image_emoji:'☕', work_desks:2,
    min_desk_price:150, max_desk_price:150,
  },
];

// Fallback areas shown when API data has no parseable addresses
const STATIC_AREAS = [
  { value:'Velachery',    label:'Velachery, Chennai' },
  { value:'Anna Nagar',   label:'Anna Nagar, Chennai' },
  { value:'Adyar',        label:'Adyar, Chennai' },
  { value:'Nungambakkam', label:'Nungambakkam, Chennai' },
];

// ── Area dropdown ─────────────────────────────────────────────────────────────
let _venueCache = null;

async function loadAreaOptions() {
  const sel = document.getElementById('sLocation');
  const currentVal = sel.value;

  if (!_venueCache) {
    try {
      const res  = await fetch('/api/venues');
      const data = await res.json();
      _venueCache = Array.isArray(data) && data.length > 0 ? data : STATIC_VENUES;
    } catch {
      _venueCache = STATIC_VENUES;
    }
  }

  // Extract unique areas from venues that have work desks
  const areaMap = new Map();
  _venueCache
    .filter(v => (v.work_desks ?? 0) > 0 && v.address)
    .forEach(v => {
      const parts = v.address.split(',');
      if (parts.length >= 2) {
        const area = parts[parts.length - 2].trim();
        const city = parts[parts.length - 1].trim();
        if (area && !areaMap.has(area)) areaMap.set(area, `${area}, ${city}`);
      }
    });

  const areas = areaMap.size > 0
    ? [...areaMap.entries()].map(([val, lbl]) => ({ value: val, label: lbl }))
    : STATIC_AREAS;

  sel.innerHTML = '<option value="">— Select your area —</option>' +
    areas.map(a => `<option value="${esc(a.value)}">📍 ${esc(a.label)}</option>`).join('');

  if (currentVal && [...sel.options].some(o => o.value === currentVal)) sel.value = currentVal;
  updateSearchBtn();
}

function updateSearchBtn() {
  const btn = document.getElementById('btnSearch');
  const loc = document.getElementById('sLocation').value;
  btn.disabled = !loc;
  btn.title    = loc ? '' : 'Please select an area first';
}

// ── Init ──────────────────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  const dateEl = document.getElementById('sDate');
  dateEl.min   = today();
  dateEl.value = today();

  populateTimeSlots();
  loadAreaOptions();
  document.getElementById('sLocation').addEventListener('change', updateSearchBtn);
  bindSearchForm();
  bindFormControls();
  bindModalButtons();

  document.getElementById('logoHome').addEventListener('click', resetToSearch);
  document.getElementById('btnBackSearch').addEventListener('click', () => goTo(1));
  document.getElementById('btnBackResults').addEventListener('click', () => goTo(2));
});

function resetToSearch() {
  document.getElementById('bookingForm')?.reset();
  document.getElementById('sLocation').value = '';
  document.getElementById('accessNotesWrap').classList.add('hidden');
  document.getElementById('formError').classList.add('hidden');
  updateSearchBtn();
  searchParams = null; selectedVenue = null; selectedDesk = null;
  goTo(1);
}

function populateTimeSlots() {
  const sel = document.getElementById('sTime');
  sel.innerHTML = '<option value="">Select start time…</option>' +
    DESK_SLOTS.map(s => `<option value="${s}">${fmt12(s)}</option>`).join('');
}

// ── Search ────────────────────────────────────────────────────────────────────
function bindSearchForm() {
  document.getElementById('btnSearch').addEventListener('click', handleSearch);
}

async function handleSearch() {
  const area      = document.getElementById('sLocation').value.trim();
  const date      = document.getElementById('sDate').value;
  const time_slot = document.getElementById('sTime').value;
  const duration  = parseInt(document.getElementById('sDuration').value, 10);

  const errEl = document.getElementById('searchError');
  errEl.classList.add('hidden');

  if (!area)      { errEl.textContent = 'Please select an area.';      errEl.classList.remove('hidden'); return; }
  if (!date)      { errEl.textContent = 'Please select a date.';       errEl.classList.remove('hidden'); return; }
  if (!time_slot) { errEl.textContent = 'Please select a start time.'; errEl.classList.remove('hidden'); return; }

  const btn = document.getElementById('btnSearch');
  btn.disabled = true;
  btn.querySelector('.btn-search-label').textContent = 'Searching…';

  try {
    const qp = new URLSearchParams({ date, time_slot, party_size: '1', type: SEARCH_TYPE, location: area });
    const res  = await fetch(`/api/venues/search?${qp}`);
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Search failed');

    searchParams = { date, time_slot, area, duration_minutes: duration, party_size: 1, type: SEARCH_TYPE };
    renderResults(data);
    goTo(2);

  } catch (err) {
    errEl.textContent = err.message;
    errEl.classList.remove('hidden');
  } finally {
    btn.disabled = false;
    btn.querySelector('.btn-search-label').textContent = 'Search Available';
  }
}

// ── Render results ────────────────────────────────────────────────────────────
function renderResults(data) {
  const end = endTime(searchParams.time_slot, searchParams.duration_minutes);

  document.getElementById('searchPill').innerHTML =
    `<span>📍</span><span>${esc(searchParams.area)}</span>
     <span class="dot">·</span>
     <span>📅</span><span>${fmtDate(searchParams.date)}</span>
     <span class="dot">·</span>
     <span>🕐</span><span>${fmt12(searchParams.time_slot)} → ${fmt12(end)}</span>
     <span class="dot">·</span>
     <span>⏱️</span><span>${fmtDur(searchParams.duration_minutes)}</span>`;

  const countEl = document.getElementById('resultsCount');
  countEl.innerHTML = data.count === 0 ? '' :
    `<span class="highlight">${data.count}</span> ${data.count === 1 ? 'café workspace' : 'café workspaces'} found in <strong>${esc(searchParams.area)}</strong>`;

  const grid = document.getElementById('resultsGrid');
  if (data.count === 0) {
    grid.innerHTML = `
      <div class="no-results" style="grid-column:1/-1">
        <div class="no-results-icon">🔍</div>
        <h3>No workspaces available</h3>
        <p>No desks are free in <strong>${esc(searchParams.area)}</strong> for this slot.<br>
        Try a different time, date, or nearby area.</p>
      </div>`;
    return;
  }

  grid.innerHTML = data.results.map(v => {
    let priceHtml = '';
    if (v.min_price_per_hour != null) {
      const priceLabel = v.min_price_per_hour === v.max_price_per_hour
        ? `${fmtPrice(v.min_price_per_hour)}/hr`
        : `${fmtPrice(v.min_price_per_hour)} – ${fmtPrice(v.max_price_per_hour)}/hr`;
      priceHtml = `<div class="vc-price">💳 ${priceLabel}</div>`;
    }
    return `
      <div class="venue-card">
        <div class="vc-top">
          <span class="vc-emoji" aria-hidden="true">${esc(v.image_emoji)}</span>
          <span class="vc-badge workspace">Workspace</span>
        </div>
        <div class="vc-body">
          <div class="vc-name">${esc(v.name)}</div>
          <div class="vc-desc">${esc(v.description ?? '')}</div>
          <div class="vc-meta">
            <div class="vc-meta-row"><span class="mi">📍</span>${esc(v.address ?? '')}</div>
            <div class="vc-meta-row"><span class="mi">⏰</span>${esc(v.opening_hours ?? '')}</div>
          </div>
        </div>
        ${priceHtml}
        <div class="vc-avail">
          ${v.available_count} ${v.available_count === 1 ? 'desk' : 'desks'} available
        </div>
        <button class="btn-book-venue" onclick='selectVenue(${JSON.stringify(v).replace(/'/g,"&#39;")})'>
          Book a desk →
        </button>
      </div>`;
  }).join('');
}

// ── Select venue ──────────────────────────────────────────────────────────────
async function selectVenue(venue) {
  selectedVenue = typeof venue === 'string' ? JSON.parse(venue) : venue;
  selectedDesk  = null;

  document.getElementById('venueBanner').innerHTML = `
    <span class="vb-emoji" aria-hidden="true">${esc(selectedVenue.image_emoji)}</span>
    <div>
      <div class="vb-name">${esc(selectedVenue.name)}</div>
      <div class="vb-meta">${esc(selectedVenue.address ?? '')}</div>
    </div>`;

  renderBookingSummary();
  document.getElementById('deskPickerWrap').classList.remove('hidden');
  await loadDesks();
  goTo(3);
}
window.selectVenue = selectVenue;

function renderBookingSummary(deskInfo = null) {
  const start = searchParams.time_slot;
  const end   = endTime(start, searchParams.duration_minutes);

  const priceInfo = deskInfo?.price_per_hour != null
    ? `<span class="bs-sep">·</span>
       <span class="bs-item" style="color:var(--primary)">💳 <strong>${fmtPrice(deskInfo.price_per_hour)}/hr</strong></span>
       <span class="bs-sep">·</span>
       <span class="bs-item">Total: <strong style="color:var(--primary)">${fmtTotal(deskInfo.price_per_hour, searchParams.duration_minutes)}</strong></span>`
    : '';

  document.getElementById('bookingSummary').innerHTML = `
    <span class="bs-item">📅 <strong>${fmtDate(searchParams.date)}</strong></span>
    <span class="bs-sep">·</span>
    <span class="bs-item">🕐 <strong>${fmt12(start)} → ${fmt12(end)}</strong></span>
    <span class="bs-sep">·</span>
    <span class="bs-item">⏱️ <strong>${fmtDur(searchParams.duration_minutes)}</strong></span>
    ${priceInfo}`;
}

// ── Desk picker ───────────────────────────────────────────────────────────────
async function loadDesks() {
  const grid  = document.getElementById('deskGrid');
  const errEl = document.getElementById('deskError');
  errEl.classList.add('hidden');
  grid.innerHTML = '<p style="color:var(--n500);font-size:.875rem;padding:.5rem 0">Loading available desks…</p>';

  try {
    const qp = new URLSearchParams({
      date: searchParams.date, time_slot: searchParams.time_slot,
      type: 'work_desk', party_size: '1', venue_id: selectedVenue.id,
    });
    const res  = await fetch(`/api/tables/available?${qp}`);
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Could not load desks');

    if (!data.tables?.length) {
      grid.innerHTML = `<p style="color:var(--n500);text-align:center;padding:1.5rem;grid-column:1/-1">
        No desks available for this slot. Please go back and try a different time.</p>`;
      return;
    }

    const end = endTime(searchParams.time_slot, searchParams.duration_minutes);

    grid.innerHTML = data.tables.map(d => {
      const price    = d.price_per_hour != null ? fmtPrice(d.price_per_hour) : null;
      const total    = fmtTotal(d.price_per_hour, searchParams.duration_minutes);
      const accBadge = d.is_accessible ? `<span class="desk-accessible">♿ Accessible</span>` : '';
      return `
        <div class="desk-card" id="dc-${d.id}" onclick="pickDesk(${JSON.stringify(d).replace(/'/g,"&#39;")})">
          <div class="desk-top">
            <span class="desk-num">${esc(d.number)}</span>
            ${accBadge}
          </div>
          <div class="desk-name">${esc(d.description ?? d.number)}</div>
          <div class="desk-location">📍 ${esc(d.location ?? '')}</div>
          <div class="desk-amenities">${esc(d.amenities ?? '')}</div>
          ${price ? `
          <div class="desk-price-row">
            <div class="desk-price">${price}<small>/hr</small></div>
            ${total ? `<div class="desk-total">${fmt12(searchParams.time_slot)} → ${fmt12(end)} = ${total}</div>` : ''}
          </div>` : ''}
        </div>`;
    }).join('');

  } catch (err) {
    grid.innerHTML = '';
    errEl.textContent = err.message;
    errEl.classList.remove('hidden');
  }
}

function pickDesk(desk) {
  selectedDesk = typeof desk === 'string' ? JSON.parse(desk) : desk;
  document.querySelectorAll('.desk-card').forEach(el => el.classList.remove('selected'));
  document.getElementById(`dc-${selectedDesk.id}`)?.classList.add('selected');
  renderBookingSummary(selectedDesk);
  document.getElementById('deskError').classList.add('hidden');
}
window.pickDesk = pickDesk;

// ── Booking form ──────────────────────────────────────────────────────────────
function bindFormControls() {
  document.getElementById('fAccessible').addEventListener('change', e => {
    document.getElementById('accessNotesWrap').classList.toggle('hidden', !e.target.checked);
  });
  document.getElementById('bookingForm').addEventListener('submit', handleBooking);
}

async function handleBooking(e) {
  e.preventDefault();
  const errEl = document.getElementById('formError');
  errEl.classList.add('hidden');

  if (!selectedDesk) {
    const deskErr = document.getElementById('deskError');
    deskErr.textContent = 'Please select a work desk above before confirming.';
    deskErr.classList.remove('hidden');
    deskErr.scrollIntoView({ behavior: 'smooth', block: 'center' });
    return;
  }

  const btn = document.getElementById('btnSubmit');
  btn.disabled = true;
  btn.querySelector('.btn-label').textContent = 'Securing reservation…';

  try {
    const form        = e.target;
    const needsAccess = document.getElementById('fAccessible').checked;

    const payload = {
      venue_id:            selectedVenue.id,
      table_id:            selectedDesk.id,
      customer_name:       form.customer_name.value.trim(),
      customer_email:      form.customer_email.value.trim(),
      customer_phone:      form.customer_phone.value.trim() || undefined,
      booking_date:        searchParams.date,
      time_slot:           searchParams.time_slot,
      party_size:          1,
      booking_type:        'work_desk',
      duration_minutes:    searchParams.duration_minutes,
      needs_accessibility: needsAccess,
      accessibility_notes: needsAccess ? (form.accessibility_notes?.value.trim() || undefined) : undefined,
      special_requests:    form.special_requests?.value.trim() || undefined,
    };

    if (!payload.customer_name)  throw new Error('Please enter your full name.');
    if (!payload.customer_email) throw new Error('Please enter your email address.');

    const res  = await fetch('/api/bookings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Booking failed. Please try again.');

    renderConfirmation(data.booking, data.confirmation_code);
    openModal('confirmModal');

    [1,2,3].forEach(n => {
      const el = document.getElementById(`si${n}`);
      el.classList.remove('active'); el.classList.add('done');
    });
    document.getElementById('si4').classList.add('active');
    document.querySelectorAll('.sl-line').forEach(el => el.classList.add('done'));

  } catch (err) {
    errEl.textContent = err.message;
    errEl.classList.remove('hidden');
    errEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  } finally {
    btn.disabled = false;
    btn.querySelector('.btn-label').textContent = 'Confirm Reservation';
  }
}

// ── Confirmation ticket ───────────────────────────────────────────────────────
function renderConfirmation(b, code) {
  const end = endTime(b.time_slot, b.duration_minutes ?? searchParams?.duration_minutes ?? 60);
  const priceLine = b.price_per_hour != null
    ? row('💳', `${fmtPrice(b.price_per_hour)}/hr · Total: ${fmtTotal(b.price_per_hour, b.duration_minutes ?? searchParams?.duration_minutes)}`)
    : '';

  document.getElementById('confirmTicket').innerHTML = `
    <div class="ticket-header">
      <div>
        <div class="ticket-header-label">Confirmation Code</div>
        <div class="ticket-code" onclick="copyCode('${code}')" title="Click to copy"
             role="button" tabindex="0" onkeydown="if(event.key==='Enter')copyCode('${code}')">
          ${code} <span aria-hidden="true">📋</span>
        </div>
      </div>
      <div style="text-align:right;font-size:.75rem;opacity:.75">Work Desk</div>
    </div>
    <div class="ticket-body">
      ${b.venue_name ? row(b.venue_emoji ?? '🏪', b.venue_name) : ''}
      ${row('👤', b.customer_name)}
      ${row('📅', fmtDate(b.booking_date))}
      ${row('🕐', `${fmt12(b.time_slot)} → ${fmt12(end)}`)}
      ${row('⏱️', fmtDur(b.duration_minutes ?? searchParams?.duration_minutes ?? 60))}
      ${row('💻', `Desk ${b.table_number}`)}
      ${priceLine}
      ${b.needs_accessibility ? row('♿', 'Accessibility assistance noted') : ''}
      ${b.special_requests    ? row('📝', b.special_requests) : ''}
    </div>
    <div class="ticket-footer">
      <span>Sent to <strong>${esc(b.customer_email)}</strong></span>
      <button class="ticket-cancel-link" onclick="promptCancel('${code}')">Cancel booking</button>
    </div>`;
}

function row(icon, text) {
  return `<div class="ticket-row">
    <span class="ticket-row-icon" aria-hidden="true">${icon}</span>
    <span class="ticket-row-text">${esc(String(text))}</span>
  </div>`;
}

function copyCode(code) {
  navigator.clipboard.writeText(code)
    .then(() => showToast(`Code ${code} copied!`))
    .catch(() => showToast(code));
}
window.copyCode = copyCode;

// ── Cancel ────────────────────────────────────────────────────────────────────
async function promptCancel(code) {
  if (!confirm(`Cancel booking ${code}?\n\nThis cannot be undone.`)) return;
  try {
    const res  = await fetch(`/api/bookings/${code}`, { method: 'DELETE' });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Could not cancel');
    closeModal('confirmModal');
    showToast(`Booking ${code} cancelled.`);
  } catch (err) { alert(err.message); }
}
window.promptCancel = promptCancel;

// ── Modal ─────────────────────────────────────────────────────────────────────
function openModal(id)  { document.getElementById(id).classList.remove('hidden'); document.body.style.overflow = 'hidden'; }
function closeModal(id) { document.getElementById(id).classList.add('hidden');    document.body.style.overflow = ''; }

function bindModalButtons() {
  document.getElementById('btnNewBooking').addEventListener('click', () => {
    closeModal('confirmModal');
    document.getElementById('bookingForm').reset();
    document.getElementById('accessNotesWrap').classList.add('hidden');
    document.getElementById('formError').classList.add('hidden');
    searchParams = null; selectedVenue = null; selectedDesk = null;
    goTo(1);
  });
  document.getElementById('btnCloseModal').addEventListener('click', () => closeModal('confirmModal'));
  document.getElementById('confirmModal').addEventListener('click', e => {
    if (e.target === e.currentTarget) closeModal('confirmModal');
  });
}

document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal('confirmModal'); });
