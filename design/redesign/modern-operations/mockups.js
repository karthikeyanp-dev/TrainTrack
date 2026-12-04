const paths = {
  dashboard: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="4" rx="1.5"/><rect x="14" y="11" width="7" height="10" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/>',
  ticket: '<path d="M3 8a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v2a2 2 0 0 0 0 4v2a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-2a2 2 0 0 0 0-4Z"/><path d="M13 6v12"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
  sparkles: '<path d="m12 3 1.4 3.6L17 8l-3.6 1.4L12 13l-1.4-3.6L7 8l3.6-1.4Z"/><path d="m19 14 .8 2.2L22 17l-2.2.8L19 20l-.8-2.2L16 17l2.2-.8Z"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  bell: '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9"/><path d="M10 21h4"/>',
  moon: '<path d="M21 12.8A9 9 0 1 1 11.2 3 7 7 0 0 0 21 12.8Z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41 1.41M17.66 19.34l1.41-1.41"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  check: '<circle cx="12" cy="12" r="9"/><path d="m8 12 2.6 2.6L16 9"/>',
  hourglass: '<path d="M7 3h10M7 21h10M8 3v3a4 4 0 0 0 1.2 2.8L12 11l2.8-2.2A4 4 0 0 0 16 6V3M8 21v-3a4 4 0 0 1 1.2-2.8L12 13l2.8 2.2A4 4 0 0 1 16 18v3"/>',
  alert: '<path d="M10.3 3.7 2.6 17a2 2 0 0 0 1.7 3h15.4a2 2 0 0 0 1.7-3L13.7 3.7a2 2 0 0 0-3.4 0Z"/><path d="M12 9v4M12 17h.01"/>',
  xcircle: '<circle cx="12" cy="12" r="9"/><path d="m9 9 6 6M15 9l-6 6"/>',
  userx: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="m17 8 5 5M22 8l-5 5"/>',
  train: '<rect x="5" y="3" width="14" height="15" rx="3"/><path d="M5 11h14M9 15h.01M15 15h.01M8 18l-2 3M16 18l2 3"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  chevron: '<path d="m9 18 6-6-6-6"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
  copy: '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
  edit: '<path d="M20 11h-9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z"/>',
  share: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="8" cy="19" r="3"/><path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4"/>',
  trash: '<path d="M3 6h18M8 6V4h8v2M6 6l1 15h10l1-15M10 11v6M14 11v6"/>',
  layers: '<path d="m12 2 9 5-9 5-9-5 9-5Z"/><path d="m3 12 9 5 9-5M3 17l9 5 9-5"/>',
  receipt: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2Z"/><path d="M9 8h6M9 12h6"/>',
  eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
  wallet: '<path d="M4 6h15a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z"/><path d="M16 12h5M18 12h.01"/>',
  lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  key: '<circle cx="7.5" cy="15.5" r="4.5"/><path d="m10.7 12.3 8.8-8.8M17 6l3 3M14 9l3 3"/>',
  more: '<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>',
  refresh: '<path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 4v7h-7"/>',
  home: '<path d="m3 11 9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1Z"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  filter: '<path d="M4 5h16M7 12h10M10 19h4"/>',
  shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/><path d="m9 12 2 2 4-4"/>',
  card: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10h18M7 15h3"/>',
  x: '<path d="M18 6 6 18M6 6l12 12"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  history: '<path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v5h5M12 7v5l3 2"/>',
  map: '<circle cx="12" cy="10" r="3"/><path d="M12 21s7-5.5 7-11a7 7 0 0 0-14 0c0 5.5 7 11 7 11Z"/>',
  swap: '<path d="M7 16V4m0 0L3 8m4-4 4 4M17 8v12m0 0 4-4m-4 4-4-4"/>',
  download: '<path d="M12 3v12m0 0 4-4m-4 4-4-4M4 19h16"/>',
  command: '<path d="M15 6a3 3 0 1 0 3 3V6a3 3 0 1 0-3 3H6a3 3 0 1 0 3 3V6a3 3 0 1 0-3 3Z"/>',
};

const icon = (name, cls = '') => `<svg class="icon ${cls}" viewBox="0 0 24 24">${paths[name] || paths.more}</svg>`;

const status = (tone, label, iconName, pulse = false) =>
  `<span class="status ${tone} ${pulse ? 'pulse' : ''}">${icon(iconName)}${label}</span>`;

// Production renders the status as an interactive Select, not a static pill.
const statusSelect = (tone, label, iconName, pulse = false) =>
  `<span class="status select ${tone} ${pulse ? 'pulse' : ''}">${icon(iconName)}${label}${icon('down', 'caret')}</span>`;

const statusChip = (tone, label, count, active = false) =>
  `<span class="chip ${active ? 'active' : ''}"><i class="dot" style="background:var(--${tone})"></i>${label}<b class="num">${count}</b></span>`;

const dob = (value) => `<span class="dob" title="Date of birth">${value}</span>`;

const pill = (kind, label, title = '') => `<span class="pill ${kind}"${title ? ` title="${title}"` : ''}>${label}</span>`;

const passengerRow = (p, index) => `
  <div class="passenger ${p.cancelled ? 'cancelled' : ''}">
    <span class="p-index num">${index + 1}.</span>
    <span class="p-name">${p.name}</span>
    <span class="sep">•</span>
    <span class="age num">${p.age}</span>
    <span class="sep">•</span>
    <span class="gender">${p.gender}</span>
    ${p.dob ? dob(p.dob) : ''}
    ${p.berth ? `<span class="berth">${p.berth}</span>` : ''}
    ${p.child ? `<span class="child ${p.berth ? 'ok' : 'no'}">${p.berth ? icon('check') : icon('x')}${p.berth ? 'Berth' : 'No berth'}</span>` : ''}
  </div>`;

const bookingCard = ({
  category,
  source,
  destination,
  customer,
  classCode,
  classTone,
  classQualifier = '',
  statusHtml,
  journey,
  bookBy,
  train,
  upgrade = false,
  remarks = '',
  passengers,
  detail = '',
  ids = '',
  reason = '',
  grouped = false,
  partlyCancelled = '',
  timestamps = ['Dec 03, 2026 (Thu)', 'Dec 03, 2026 (Thu)'],
  compact = false,
  dense = false,
  actions = true,
  selectable = false,
  selected = false,
  requirements = 0,
}) => {
  const type = category === 'general' ? 'G' : 'T';
  const sorted = [...passengers].sort((a, b) => a.name.localeCompare(b.name));
  const travelling = sorted.filter((p) => !p.cancelled).length;
  const passengersHead = partlyCancelled
    ? `PASSENGERS (${travelling} of ${sorted.length} travelling)`
    : `PASSENGERS (${sorted.length})`;
  return `
    <article class="booking-card ${category} ${compact ? 'compact' : ''}">
      <div class="booking-top">
        <div class="route">${selectable ? `<span class="checkbox ${selected ? 'on' : ''}">${selected ? icon('check') : ''}</span>` : ''}${source}<span>${icon('arrow')}</span>${destination}</div>
        ${statusHtml}
      </div>
      <div class="customer-row">
        <div class="customer">For <strong>${customer}</strong>${grouped ? pill('grouped', 'Grouped') : ''}${partlyCancelled ? pill('partial', 'Partly cancelled', partlyCancelled) : ''}</div>
        <span class="type-badge">${type}<span class="muted" style="margin:0 2px;font-weight:400">-</span><span class="class-${classTone}">${classCode}</span>${classQualifier ? `<span class="class-qual">${classQualifier}</span>` : ''}</span>
      </div>
      ${dense ? `<div class="meta-line"><span class="meta-item">${icon('calendar')}<span class="num">${journey}</span></span><span class="meta-item">${icon('clock')}<span class="num">Book by ${bookBy}</span></span>${train ? `<span class="meta-item">${icon('train')}<span>${train}</span></span>` : ''}</div>` : `<div class="meta-panel">
        <div class="meta-row">${icon('calendar')}<label>Journey</label><strong class="num">${journey}</strong></div>
        <div class="meta-row">${icon('clock')}<label>Book By</label><strong class="num">${bookBy}</strong></div>
        ${train ? `<div class="meta-row">${icon('train')}<label>Train</label><strong>${train}</strong></div>` : ''}
        ${upgrade ? `<div class="meta-row upgrade">${icon('check')}<label>Upgrade</label><strong>Yes</strong></div>` : ''}
        ${remarks ? `<div class="meta-row remarks">${icon('edit')}<label>Remarks</label><strong>${remarks}</strong></div>` : ''}
      </div>`}
      <div class="passengers">
        <div class="passengers-head"><span>${passengersHead}</span></div>
        ${sorted.map(passengerRow).join('')}
      </div>
      ${reason}
      ${ids}
      ${detail}
      ${compact ? '' : `<div class="card-foot"><div class="timestamps"><div><label>Created:</label> <span class="num">${timestamps[0]}</span></div><div><label>Updated:</label> <span class="num">${timestamps[1]}</span></div></div>${actions ? `<div class="actions"><span class="mini-action" title="Duplicate">${icon('copy')}</span><span class="mini-action" title="Edit">${icon('edit')}</span><span class="mini-action" title="Share">${icon('share')}</span><span class="mini-action" title="Cancel passengers">${icon('userx')}</span><span class="mini-action" title="Booking Requirements">${icon('card')}${requirements ? `<b class="badge num">${requirements}</b>` : ''}</span><span class="mini-action danger" title="Delete">${icon('trash')}</span></div>` : ''}</div>`}
    </article>`;
};

const idsAccordion = (count, rows) => `
  <div class="acc">
    <div class="acc-head"><span>ID(s) for Booking</span><b class="acc-count num">${count}</b>${icon('down', 'caret')}</div>
    <div class="acc-body">
      ${rows.map((r) => `
        <div class="acc-row">
          <strong>Account #${r.n}</strong>
          <span class="tag ${r.master ? 'master' : 'slave'}">${r.master ? 'Master ✓' : 'Master ✗'}</span>
          <span class="num">Wallet (₹${r.wallet})</span>
        </div>
        <div class="acc-line"><label>User:</label><span class="mono">${r.user}</span></div>
        <div class="acc-line"><label>Pass:</label><span class="mono">${r.pass}</span></div>
        <div class="acc-line"><label>Handler:</label><span>${r.handler}</span></div>`).join('')}
    </div>
  </div>`;

const bookedDetail = ({ amount, commission, bookedBy, account, method, train, bookedStatus }) => `
  <div class="detail booked-detail">
    <div class="detail-title"><span>Booked Details</span><strong class="num">₹${amount} + ₹${commission} (comm)</strong></div>
    <div class="detail-grid">
      <div><span>Booked By</span><strong>${bookedBy}</strong></div>
      <div><span>Amount</span><strong class="num">₹${amount}</strong></div>
      <div><span>Account Used</span><strong class="mono">${account}</strong></div>
      <div><span>Payment Method</span><strong>${method}</strong></div>
      <div><span>Train</span><strong>${train}</strong></div>
      <div><span>Booked Status</span><strong>${bookedStatus}</strong></div>
    </div>
  </div>`;

const reasonBlock = (text, handler) => `
  <div class="reason">
    <div><label>Status Reason:</label> <span>${text}</span></div>
    <div><label>Handler:</label> <span>${handler}</span></div>
  </div>`;

const cancellationPanel = ({ title, meta, legs }) => `
  <div class="detail cancellation">
    <div class="detail-title"><span>${title}</span><span class="mini-action" title="Undo">${icon('history')}</span></div>
    <div class="cancel-meta num">${meta}</div>
    ${legs.map((leg) => `
      <div class="leg">
        <div class="leg-head"><span>${leg.name}</span><span class="chip-mini ${leg.tone}">${leg.chip}</span></div>
        <div class="leg-body">${leg.body}</div>
        <div class="leg-actions"><span class="btn xs outline">${leg.action}</span></div>
      </div>`).join('')}
  </div>`;

const refundPanel = ({ title, status, action }) => `
  <div class="detail refund">
    <div class="detail-title"><span>${title}</span>${icon('receipt')}</div>
    <div class="detail-grid">
      <div><span>Status</span><strong>${status}</strong></div>
      <div><span>Action</span><strong>${action}</strong></div>
    </div>
  </div>`;

const sidebar = (active) => `
  <aside class="sidebar">
    <div class="brand"><span class="brand-mark">TT</span>TrainTrack</div>
    <div class="nav">
      <div class="nav-label">Workspace</div>
      <div class="nav-item ${active === 'bookings' ? 'active' : ''}">${icon('ticket')}Bookings</div>
      <div class="nav-item ${active === 'accounts' ? 'active' : ''}">${icon('users')}Accounts</div>
      <div class="nav-item ${active === 'dashboard' ? 'active' : ''}">${icon('dashboard')}Dashboard</div>
    </div>
    <div class="sidebar-foot">
      <div class="nav-item">${icon('lock')}Lock app</div>
      <div class="nav-item">${icon('key')}Change PIN</div>
      <div class="nav-item">${icon('download')}Re-download all data</div>
      <div class="copyright">© 2026 TrainTrack</div>
    </div>
  </aside>`;

const topbar = (label, mode = 'light') => `
  <header class="topbar">
    <div class="topbar-title">${label}</div>
    <div class="topbar-tools">
      <div class="search-open">${icon('search')}<span>Search...</span><span class="search-clear">${icon('x')}</span></div>
      <span class="icon-btn" title="Theme">${icon(mode === 'dark' ? 'sun' : 'moon')}</span>
    </div>
  </header>`;

const appShell = ({ theme, palette, active, label, content }) => `
  <div class="frame theme ${theme}" data-palette="${palette}">
    <div class="app">
      ${sidebar(active)}
      <div class="workspace">
        ${topbar(label, theme)}
        <div class="content">${content}</div>
      </div>
    </div>
  </div>`;

const chart = (values, secondary, labels, { benchmark = null, cols = null } = {}) => `
  <div class="chart">
    <div class="chart-y"><span>120</span><span>90</span><span>60</span><span>30</span><span>0</span></div>
    <div class="chart-plot" style="--cols:${cols || labels.length}">
      ${benchmark ? `<i class="benchmark" style="bottom:calc(${benchmark}% + 24px)"><span>Annual Average (${benchmark}%)</span></i>` : ''}
      ${values.map((v, i) => `<div class="bar-group"><i class="bar secondary" style="height:${secondary[i]}%"></i><i class="bar" style="height:${v}%"></i><span class="bar-label">${labels[i]}</span></div>`).join('')}
    </div>
  </div>`;

const kpiTile = (title, value, note, iconName) => `
  <div class="card kpi">
    <div class="kpi-top"><span>${title}</span><span class="kpi-icon">${icon(iconName)}</span></div>
    <div class="kpi-value num">${value}</div>
    <div class="kpi-note">${note}</div>
  </div>`;

const dashboardContent = () => `
  <div class="page-head"><div><h2>Dashboard</h2><p>Overview of your train booking operations</p></div></div>
  <div class="kpi-grid">
    ${kpiTile('Total Bookings', '248', 'All time bookings', 'ticket')}
    ${kpiTile('Booked', '171', 'Successfully booked', 'check')}
    ${kpiTile('Pending', '18', 'Awaiting action', 'clock')}
    ${kpiTile('Failed', '21', 'Booking failed', 'xcircle')}
    ${kpiTile('User Cancelled', '14', 'Cancelled by user', 'userx')}
    ${kpiTile('Refund Pending', '6', 'IRCTC ₹12,450 · Customers ₹18,450', 'receipt')}
  </div>
  <div class="dashboard-grid">
    <section class="snapshot">
      <div class="snapshot-top"><span class="eyebrow">Current Month Snapshot (Dec)</span><span class="year">2026 ${icon('down')}</span></div>
      <div class="snapshot-total"><strong class="num">248</strong><span>total requests</span></div>
      <div class="snapshot-main">
        <div class="snapshot-metric"><span>Successfully Booked</span><strong class="num">171</strong><div class="progress"><i style="width:69%"></i></div></div>
        <div class="snapshot-metric"><span>Pending</span><strong class="num">18</strong></div>
        <div class="snapshot-metric"><span>Failed</span><strong class="num">21</strong></div>
        <div class="snapshot-metric"><span>Cancelled</span><strong class="num">14</strong></div>
      </div>
    </section>
    <section class="card card-pad">
      <div class="chart-head"><div><h3 class="section-title">Recent Bookings</h3><div class="section-sub">Latest operational activity</div></div><span class="link">View All</span></div>
      <div class="recent-list">
        <div class="recent-row"><span class="recent-icon">${icon('ticket')}</span><div class="recent-main"><strong>MAS → CBE</strong><span>Rajesh Kumar · Dec 18, 2026</span></div>${status('booked', 'Booked (CNF)', 'check')}</div>
        <div class="recent-row"><span class="recent-icon">${icon('ticket')}</span><div class="recent-main"><strong>TEN → MS</strong><span>Meena Iyer · Dec 19, 2026</span></div>${status('requested', 'Requested', 'clock', true)}</div>
        <div class="recent-row"><span class="recent-icon">${icon('ticket')}</span><div class="recent-main"><strong>SBC → MAS</strong><span>Arun Prakash · Dec 20, 2026</span></div>${status('waitlist', 'Booked (WL)', 'hourglass')}</div>
        <div class="recent-row"><span class="recent-icon">${icon('ticket')}</span><div class="recent-main"><strong>CBE → MDU</strong><span>Kavya Nair · Dec 21, 2026</span></div>${status('cancelled', 'Cancelled', 'userx')}</div>
        <div class="recent-row"><span class="recent-icon">${icon('ticket')}</span><div class="recent-main"><strong>MAS → TPJ</strong><span>Suresh Babu · Dec 22, 2026</span></div>${status('cnf-cancelled', 'CNF & Cancelled', 'userx')}</div>
      </div>
    </section>
  </div>
  <section class="card chart-card">
    <div class="chart-head">
      <div><h3 class="section-title">Monthly Booking Progress</h3><div class="section-sub">Deep dive into requests, success rates, cancellation trends, and booking channels.</div></div>
      <div class="chart-controls">
        <span class="year-switch"><b class="on">2026</b><b>2025</b></span>
        <span class="segmented"><span class="active">Volume</span><span>Success Rate</span><span>Tatkal vs General</span></span>
      </div>
    </div>
    <div class="series-toggles"><span class="series-label">Metrics:</span><span class="chip active">Total Requests</span><span class="chip">Successful (Booked)</span><span class="chip">Failed</span><span class="chip">Cancelled</span></div>
    ${chart([40, 52, 48, 64, 70, 58, 78, 84, 92, 88, 96, 74], [30, 36, 40, 44, 50, 46, 58, 62, 68, 64, 70, 54], ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], { benchmark: 78 })}
    <div class="annual-strip">
      <div><span>Annual Requests</span><strong class="num">248</strong></div>
      <div><span>Successful Bookings</span><strong class="num">171</strong><em>69% overall conversion</em></div>
      <div><span>Avg Success Rate</span><strong class="num">78%</strong><em>Excludes user cancels &amp; pending</em></div>
      <div><span>Peak Month</span><strong>November</strong></div>
    </div>
  </section>
  <div class="dashboard-grid">
    <section class="card card-pad">
      <div class="chart-head"><div><h3 class="section-title">Monthly Breakdown</h3><div class="section-sub">2026 • 12 months</div></div></div>
      <div class="month-grid">
        ${[['Jan', 40, 30, 4, 3], ['Feb', 52, 36, 5, 4], ['Mar', 48, 40, 3, 2], ['Apr', 64, 44, 6, 5], ['May', 70, 50, 7, 6], ['Jun', 58, 46, 4, 3], ['Jul', 78, 58, 8, 6], ['Aug', 84, 62, 9, 7], ['Sep', 92, 68, 8, 8], ['Oct', 88, 64, 7, 7], ['Nov', 96, 70, 9, 8], ['Dec', 74, 54, 6, 5]].map(([m, total, booked, failed, cancelled]) => `
          <div class="month-card">
            <div class="month-head"><strong>${m}</strong><span class="rate num">${Math.round((booked / total) * 100)}%</span></div>
            <div class="month-rows"><span>Total <b class="num">${total}</b></span><span>Booked <b class="num">${booked}</b></span><span>Failed <b class="num">${failed}</b></span><span>Cancelled <b class="num">${cancelled}</b></span></div>
          </div>`).join('')}
      </div>
    </section>
    <section class="card card-pad">
      <div class="chart-head"><div><h3 class="section-title">Deep Breakdown</h3><div class="section-sub num">+12% requests (+9% booked) vs Nov 2026</div></div></div>
      <div class="deep-grid">
        <div class="deep-card"><span>Total Requests</span><strong class="num">74</strong></div>
        <div class="deep-card"><span>Successful</span><strong class="num">54</strong></div>
        <div class="deep-card"><span>Pending Requests</span><strong class="num">6</strong></div>
        <div class="deep-card"><span>Failed</span><strong class="num">6</strong><em>adjusted</em></div>
        <div class="deep-card"><span>Cancelled</span><strong class="num">5</strong></div>
        <div class="deep-card"><span>Success Rate</span><strong class="num">73%</strong></div>
      </div>
      <div class="deep-split">
        <span><b>Tatkal:</b> <i class="num">61%</i></span>
        <span><b>General:</b> <i class="num">39%</i></span>
      </div>
      <div class="deep-foot num">Total Passengers: 412 (388 boarded)</div>
    </section>
  </div>`;

const scopeSearch = (scope = 'All', query = 'Search bookings') => `
  <div class="search-wide"><span class="search-scope">${scope} ${icon('down')}</span><span class="query">${query}</span></div>`;

const pendingBookings = () => `
  <div class="page-head"><div><h2>Pending Bookings</h2><p>6 dates with pending requests</p></div><span class="btn primary lg">${icon('plus')}New Booking</span></div>
  <div class="toolbar">
    ${scopeSearch('All', 'Search bookings')}
    <span class="chip active">All 18</span><span class="chip">Requested 12</span><span class="chip">Grouped 4</span>
    <span class="btn outline">${icon('filter')}Sort</span>
  </div>
  <div class="tabs"><span class="tab active">Pending</span><span class="tab">Completed</span><span class="tab">Upcoming</span><span class="tab">Refunds</span></div>
  <div class="group-toolbar"><span class="pill selected num">2 Selected</span><span class="btn ghost sm">Cancel</span><span class="btn primary sm">${icon('layers')}Group Selected</span></div>
  <div class="date-heading"><h3>Dec 4, 2026 (Friday)</h3><span>4 bookings</span></div>
  <div class="sub-heading general">General Bookings</div>
  <div class="booking-grid">
    ${bookingCard({
      category: 'general', source: 'TEN', destination: 'MS', customer: 'Rajesh Kumar', classCode: '3A', classTone: '3a',
      statusHtml: statusSelect('requested', 'Requested', 'clock', true),
      journey: 'Dec 18, 2026 (Fri)', bookBy: 'Dec 4, 2026 (Fri)', train: '12675 Kovai Express', upgrade: true,
      remarks: 'Window preference, lower berth for senior passenger',
      selectable: true, selected: true, requirements: 2,
      passengers: [
        { name: 'Rajesh Kumar', age: '34', gender: 'M', dob: '14-06-1992' },
        { name: 'Anitha R', age: '31', gender: 'F', dob: '02-09-1995' },
      ],
    })}
    ${bookingCard({
      category: 'general', source: 'CBE', destination: 'MDU', customer: 'Arun Prakash', classCode: 'CC', classTone: 'cc',
      classQualifier: 'CC-V',
      statusHtml: statusSelect('requested', 'Requested', 'clock', true),
      journey: 'Dec 19, 2026 (Sat)', bookBy: 'Dec 4, 2026 (Fri)',
      passengers: [{ name: 'Arun Prakash', age: '41', gender: 'M', dob: '21-11-1985' }],
    })}
    ${bookingCard({
      category: 'general', source: 'MAS', destination: 'TPJ', customer: 'Suresh Babu', classCode: 'SL', classTone: 'sl',
      statusHtml: statusSelect('requested', 'Requested', 'clock', true),
      journey: 'Dec 20, 2026 (Sun)', bookBy: 'Dec 4, 2026 (Fri)', train: '12657 Chennai Mail',
      passengers: [
        { name: 'Suresh Babu', age: '45', gender: 'M', dob: '08-03-1981' },
        { name: 'Lakshmi S', age: '42', gender: 'F', dob: '19-07-1984' },
      ],
    })}
  </div>
  <div class="sub-heading ac">Tatkal - AC Bookings</div>
  <div class="booking-grid">
    ${bookingCard({
      category: 'ac', source: 'MAS', destination: 'CBE', customer: 'Meena Iyer', classCode: '2A', classTone: '2a',
      classQualifier: 'Non Veg',
      statusHtml: statusSelect('requested', 'Requested', 'clock', true),
      journey: 'Dec 19, 2026 (Sat)', bookBy: 'Dec 4, 2026 (Fri)', train: '12675 Kovai Express',
      selectable: true, selected: true,
      passengers: [{ name: 'Meena Iyer', age: '29', gender: 'F', dob: '27-02-1997' }],
    })}
    ${bookingCard({
      category: 'ac', source: 'SBC', destination: 'MAS', customer: 'Kavya Nair', classCode: '1A', classTone: '1a',
      statusHtml: statusSelect('requested', 'Requested', 'clock', true),
      journey: 'Dec 21, 2026 (Mon)', bookBy: 'Dec 4, 2026 (Fri)', upgrade: true,
      passengers: [
        { name: 'Kavya Nair', age: '36', gender: 'F', dob: '11-04-1990' },
        { name: 'Rohan Nair', age: '8', gender: 'M', dob: '05-10-2018', child: true, berth: false },
      ],
    })}
  </div>
  <div class="sub-heading sl">Tatkal - SL Bookings</div>
  <div class="booking-grid">
    ${bookingCard({
      category: 'sl', source: 'MAS', destination: 'CBE', customer: 'Nisha Rao', classCode: 'SL', classTone: 'sl',
      statusHtml: statusSelect('requested', 'Requested', 'clock', true),
      journey: 'Dec 18, 2026 (Fri)', bookBy: 'Dec 4, 2026 (Fri)', train: '12675 Kovai Express',
      passengers: [
        { name: 'Nisha Rao', age: '27', gender: 'F', dob: '30-01-1999' },
        { name: 'Kiran Rao', age: '30', gender: 'M', dob: '16-08-1996' },
      ],
    })}
  </div>
  <div class="group-card">
    <div class="group-head">
      <div class="group-title">${icon('layers')}<div><strong>Group Booking</strong><span> · 2 bookings · 4 passengers</span></div></div>
      <div class="group-actions"><span class="mini-action" title="Share">${icon('share')}</span><span class="mini-action" title="Booking Requirements">${icon('card')}<b class="badge num">2</b></span><span class="mini-action" title="Cancel passengers">${icon('userx')}</span><span class="mini-action danger" title="Ungroup">${icon('layers')}</span></div>
    </div>
    <div class="group-route">MAS ${icon('arrow')} CBE <span class="type-badge">T<span class="muted" style="margin:0 2px;font-weight:400">-</span><span class="class-2a">2A</span></span><span class="type-badge">T<span class="muted" style="margin:0 2px;font-weight:400">-</span><span class="class-sl">SL</span></span></div>
    <div class="group-body">
      <div>
        <div class="sub-heading plain">Individual Bookings</div>
        <div style="display:grid;gap:10px">
          ${bookingCard({ category: 'ac', source: 'MAS', destination: 'CBE', customer: 'Rajesh Kumar', classCode: '2A', classTone: '2a', statusHtml: statusSelect('requested', 'Requested', 'clock', true), journey: 'Dec 18, 2026 (Fri)', bookBy: 'Dec 4, 2026 (Fri)', train: '12675 Kovai Express', compact: true, grouped: true, passengers: [{ name: 'Rajesh Kumar', age: '34', gender: 'M', dob: '14-06-1992' }, { name: 'Anitha R', age: '31', gender: 'F', dob: '02-09-1995' }] })}
          ${bookingCard({ category: 'sl', source: 'MAS', destination: 'CBE', customer: 'Nisha Rao', classCode: 'SL', classTone: 'sl', statusHtml: statusSelect('requested', 'Requested', 'clock', true), journey: 'Dec 18, 2026 (Fri)', bookBy: 'Dec 4, 2026 (Fri)', train: '12675 Kovai Express', compact: true, grouped: true, passengers: [{ name: 'Nisha Rao', age: '27', gender: 'F', dob: '30-01-1999' }, { name: 'Kiran Rao', age: '30', gender: 'M', dob: '16-08-1996' }] })}
        </div>
      </div>
      <div>
        ${idsAccordion(2, [{ n: 1, master: true, wallet: '4,210.50', user: 'irctc_karthik', pass: '••••••••••', handler: 'Vignesh K' }, { n: 2, master: false, wallet: '1,880.00', user: 'rail_meena', pass: '••••••••••', handler: 'Karthik R' }])}
      </div>
    </div>
    <div class="group-status"><span>Update Group Booking Status:</span><span class="select-like">Mixed Status ${icon('down')}</span></div>
  </div>
  <div class="list-end">You've reached the end of the list.</div>`;

const completedBookings = () => `
  <div class="page-head"><div><h2>Completed Bookings</h2><p>Booked, missed, failed and cancelled requests</p></div><span class="btn primary lg">${icon('plus')}New Booking</span></div>
  <div class="toolbar">
    ${scopeSearch('Customer (Request By)', 'Search by customer name')}
    <span class="chip active">All 42</span><span class="chip">Booked 28</span><span class="chip">Missed 5</span><span class="chip">Failed 6</span><span class="chip">Cancelled 3</span>
    <span class="link">Clear filter</span>
  </div>
  <div class="tabs"><span class="tab">Pending</span><span class="tab active">Completed</span><span class="tab">Upcoming</span><span class="tab">Refunds</span></div>
  <div class="date-heading"><h3>Dec 3, 2026 (Thursday)</h3><span>4 bookings</span></div>
  <div class="booking-grid">
    ${bookingCard({
      category: 'ac', source: 'MAS', destination: 'CBE', customer: 'Rajesh Kumar', classCode: '2A', classTone: '2a',
      statusHtml: statusSelect('booked', 'Booked (CNF)', 'check'),
      journey: 'Dec 18, 2026 (Fri)', bookBy: 'Dec 2, 2026 (Wed)', train: '12675 Kovai Express',
      passengers: [
        { name: 'Rajesh Kumar', age: '34', gender: 'M', dob: '14-06-1992' },
        { name: 'Anitha R', age: '31', gender: 'F', dob: '02-09-1995' },
      ],
      ids: idsAccordion(1, [{ n: 1, master: true, wallet: '4,210.50', user: 'irctc_karthik', pass: '••••••••••', handler: 'Vignesh K' }]),
      detail: bookedDetail({ amount: '2,480', commission: '180', bookedBy: 'Vignesh', account: 'irctc_karthik', method: 'UPI', train: '12675 Kovai Express', bookedStatus: 'CNF' }),
      requirements: 2,
    })}
    ${bookingCard({
      category: 'sl', source: 'MAS', destination: 'CBE', customer: 'Nisha Rao', classCode: 'SL', classTone: 'sl',
      statusHtml: statusSelect('waitlist', 'Booked (WL)', 'hourglass'),
      journey: 'Dec 18, 2026 (Fri)', bookBy: 'Dec 2, 2026 (Wed)', train: '12675 Kovai Express',
      passengers: [{ name: 'Nisha Rao', age: '27', gender: 'F', dob: '30-01-1999' }],
      detail: bookedDetail({ amount: '1,940', commission: '120', bookedBy: 'Karthik R', account: 'rail_meena', method: 'Wallet', train: '12675 Kovai Express', bookedStatus: 'WL/27' }),
    })}
    ${bookingCard({
      category: 'general', source: 'TEN', destination: 'MS', customer: 'Meena Iyer', classCode: '3A', classTone: '3a',
      statusHtml: statusSelect('missed', 'Missed', 'alert'),
      journey: 'Dec 19, 2026 (Sat)', bookBy: 'Dec 2, 2026 (Wed)',
      passengers: [{ name: 'Meena Iyer', age: '29', gender: 'F', dob: '27-02-1997' }],
      reason: reasonBlock('Chart prepared too late; no berth available in 3A.', 'Vignesh K'),
    })}
  </div>
  <div class="date-heading"><h3>Dec 2, 2026 (Wednesday)</h3><span>3 bookings</span></div>
  <div class="booking-grid">
    ${bookingCard({
      category: 'ac', source: 'MAS', destination: 'TPJ', customer: 'Suresh Babu', classCode: '2A', classTone: '2a',
      statusHtml: statusSelect('failed', 'Failed (Paid)', 'xcircle'),
      journey: 'Dec 21, 2026 (Mon)', bookBy: 'Dec 1, 2026 (Tue)',
      passengers: [
        { name: 'Suresh Babu', age: '45', gender: 'M', dob: '08-03-1981' },
        { name: 'Lakshmi S', age: '42', gender: 'F', dob: '19-07-1984' },
      ],
      reason: reasonBlock('Payment gateway timeout after amount deducted.', 'Karthik R'),
      detail: refundPanel({ title: 'Refund · Failed (Paid)', status: 'Awaiting IRCTC', action: 'Update refund' }),
    })}
    ${bookingCard({
      category: 'sl', source: 'CBE', destination: 'MDU', customer: 'Arun Prakash', classCode: 'SL', classTone: 'sl',
      statusHtml: statusSelect('failed', 'Failed', 'xcircle'),
      journey: 'Dec 20, 2026 (Sun)', bookBy: 'Dec 1, 2026 (Tue)',
      passengers: [{ name: 'Arun Prakash', age: '41', gender: 'M', dob: '21-11-1985' }],
      reason: reasonBlock('No berth available in Tatkal SL quota.', 'Sathish P'),
    })}
    ${bookingCard({
      category: 'general', source: 'SBC', destination: 'MAS', customer: 'Kavya Nair', classCode: '3A', classTone: '3a',
      statusHtml: statusSelect('cnf-cancelled', 'CNF & Cancelled', 'userx'),
      journey: 'Dec 20, 2026 (Sun)', bookBy: 'Dec 2, 2026 (Wed)',
      partlyCancelled: '1 of 2 passengers cancelled',
      passengers: [
        { name: 'Kavya Nair', age: '36', gender: 'F', dob: '11-04-1990', cancelled: true },
        { name: 'Rohan Nair', age: '39', gender: 'M', dob: '23-12-1986' },
      ],
      detail: cancellationPanel({
        title: 'Cancelled: Kavya Nair',
        meta: 'Dec 02, 2026 · by Vignesh K · Fare ₹1,120 · Charge ₹120',
        legs: [
          { name: 'IRCTC refund', chip: 'Pending', tone: 'pending', body: '₹1,000 to Wallet on Dec 05, 2026 · short by ₹120', action: 'Update' },
          { name: 'Customer payback', chip: 'Pending', tone: 'pending', body: '₹1,300 to Kavya Nair on Dec 05, 2026 by Vignesh K (UPI) · promised by evening', action: 'Edit' },
        ],
      }),
    })}
  </div>`;

const upcomingAndRefunds = () => `
  <div class="split-board">
    <div class="frame theme light" data-palette="indigo">
      <div class="mini-top"><strong>Upcoming Journeys</strong><span class="btn outline sm">${icon('filter')}Filter</span></div>
      <div class="mini-content">
        <div class="tabs" style="margin-bottom:12px"><span class="tab">Pending</span><span class="tab">Completed</span><span class="tab active">Upcoming</span><span class="tab">Refunds</span></div>
        <div class="date-heading"><h3>Journey Date: Dec 18, 2026 (Friday)</h3><span>2 bookings · 4 passengers</span></div>
        <div class="group-card" style="margin-top:0">
          <div class="group-head">
            <div class="group-title">${icon('layers')}<div><strong>Group Booking</strong><span> · 2 bookings · 4 passengers</span></div></div>
            <div class="group-actions"><span class="mini-action" title="Share">${icon('share')}</span><span class="mini-action" title="Booking Requirements">${icon('card')}<b class="badge num">2</b></span><span class="mini-action" title="Cancel passengers">${icon('userx')}</span><span class="mini-action danger" title="Ungroup">${icon('layers')}</span></div>
          </div>
          <div class="group-route">MAS ${icon('arrow')} CBE <span class="type-badge">T<span class="muted" style="margin:0 2px;font-weight:400">-</span><span class="class-2a">2A</span></span><span class="type-badge">T<span class="muted" style="margin:0 2px;font-weight:400">-</span><span class="class-sl">SL</span></span>${status('booked', 'Booked (CNF)', 'check')}</div>
          <div class="sub-heading plain">Individual Bookings</div>
          <div style="display:grid;gap:10px">
            ${bookingCard({ category: 'ac', source: 'MAS', destination: 'CBE', customer: 'Rajesh Kumar', classCode: '2A', classTone: '2a', statusHtml: statusSelect('booked', 'Booked (CNF)', 'check'), journey: 'Dec 18, 2026 (Fri)', bookBy: 'Dec 2, 2026 (Wed)', train: '12675 Kovai Express', compact: true, grouped: true, passengers: [{ name: 'Rajesh Kumar', age: '34', gender: 'M', dob: '14-06-1992' }, { name: 'Anitha R', age: '31', gender: 'F', dob: '02-09-1995' }] })}
            ${bookingCard({ category: 'sl', source: 'MAS', destination: 'CBE', customer: 'Nisha Rao', classCode: 'SL', classTone: 'sl', statusHtml: statusSelect('booked', 'Booked (CNF)', 'check'), journey: 'Dec 18, 2026 (Fri)', bookBy: 'Dec 2, 2026 (Wed)', train: '12675 Kovai Express', compact: true, grouped: true, passengers: [{ name: 'Nisha Rao', age: '27', gender: 'F', dob: '30-01-1999' }, { name: 'Kiran Rao', age: '30', gender: 'M', dob: '16-08-1996' }] })}
          </div>
          <div class="shared" style="margin-top:12px">
            <div class="shared-head"><h4>Booked Details</h4><span class="tag master">Status: Booked</span><b class="acc-count num">2 Bookings</b><span class="mini-action" title="Edit">${icon('edit')}</span></div>
            <div class="detail-grid">
              <div><span>Total Amount</span><strong class="num">₹4,420 + ₹300 (comm)</strong></div>
              <div><span>Account Used</span><strong class="mono">irctc_karthik</strong></div>
              <div><span>Payment Method</span><strong>UPI</strong></div>
              <div><span>Train</span><strong>12675 Kovai Express</strong></div>
              <div><span>Booked Status</span><strong>CNF</strong></div>
              <div><span>Booked By</span><strong>Vignesh</strong></div>
            </div>
            <div class="split-title">Split per booking</div>
            <div class="split-row"><span>2 pax • Rajesh Kumar</span><strong class="num">₹2,480</strong></div>
            <div class="split-row"><span>2 pax • Nisha Rao</span><strong class="num">₹1,940</strong></div>
            <div class="shared-note">Details are applied to all bookings in this group.</div>
          </div>
          <div class="group-status"><span>Update Group Booking Status:</span><span class="select-like">Mixed Status ${icon('down')}</span></div>
        </div>
        <div class="dialog ungroup">
          <div class="dialog-head"><div><h3>Ungroup Bookings?</h3><p>The 2 bookings in this group will become individual bookings. Shared booked details and fare splits are preserved.</p></div><span class="icon-btn">${icon('x')}</span></div>
          <div class="form-actions"><span class="btn outline">Cancel</span><span class="btn danger">Ungroup</span></div>
        </div>
      </div>
    </div>
    <div class="frame theme light" data-palette="indigo">
      <div class="mini-top"><strong>Refund Tracking</strong><span class="btn outline sm">${icon('filter')}Filter</span></div>
      <div class="mini-content">
        <div class="filter-row" style="margin-top:0"><span class="chip active">Open: 6</span><span class="chip">Awaiting IRCTC 3</span><span class="chip">Owed to customer 3</span></div>
        <div class="refund-summary">
          <div class="card"><span>Awaiting from IRCTC</span><strong class="num">₹12,450</strong><em>3 refunds</em></div>
          <div class="card"><span>Owed to customers</span><strong class="num">₹18,450</strong><em>3 paybacks</em></div>
        </div>
        ${bookingCard({
          category: 'general', source: 'SBC', destination: 'MAS', customer: 'Kavya Nair', classCode: '3A', classTone: '3a',
          statusHtml: statusSelect('cnf-cancelled', 'CNF & Cancelled', 'userx'),
          journey: 'Dec 20, 2026 (Sun)', bookBy: 'Dec 2, 2026 (Wed)',
          partlyCancelled: '1 of 2 passengers cancelled',
          passengers: [
            { name: 'Kavya Nair', age: '36', gender: 'F', dob: '11-04-1990', cancelled: true },
            { name: 'Rohan Nair', age: '39', gender: 'M', dob: '23-12-1986' },
          ],
          detail: cancellationPanel({
            title: 'Cancelled: Kavya Nair',
            meta: 'Dec 02, 2026 · by Vignesh K · Fare ₹1,120 · Charge ₹120',
            legs: [
              { name: 'IRCTC refund', chip: 'Pending', tone: 'pending', body: '₹1,000 to Wallet on Dec 05, 2026 · short by ₹120', action: 'Update' },
              { name: 'Customer payback', chip: 'Pending', tone: 'pending', body: '₹1,300 to Kavya Nair on Dec 05, 2026 by Vignesh K (UPI) · promised by evening', action: 'Edit' },
            ],
          }),
        })}
        ${bookingCard({
          category: 'ac', source: 'MAS', destination: 'TPJ', customer: 'Suresh Babu', classCode: '2A', classTone: '2a',
          statusHtml: statusSelect('failed', 'Failed (Paid)', 'xcircle'),
          journey: 'Dec 21, 2026 (Mon)', bookBy: 'Dec 1, 2026 (Tue)',
          passengers: [
            { name: 'Suresh Babu', age: '45', gender: 'M', dob: '08-03-1981' },
            { name: 'Lakshmi S', age: '42', gender: 'F', dob: '19-07-1984' },
          ],
          detail: refundPanel({ title: 'Refund · Failed (Paid)', status: 'Awaiting IRCTC', action: 'Update refund' }),
        })}
        <div class="empty">No pending refunds found.</div>
      </div>
    </div>
  </div>`;

const passengerForm = ({ name, age, dobValue, gender, child = false, berth = false, cancelled = false }) => `
  <div class="passenger-form-row ${cancelled ? 'locked' : ''}">
    ${cancelled ? `<div class="row-flag">${pill('partial', 'Cancelled')}</div>` : ''}
    <div class="passenger-form-grid">
      <div class="field"><label>Name</label><div class="input">${name}</div></div>
      <div class="field"><label>Age</label><div class="input num">${age}</div></div>
      <div class="field"><label>Date of Birth</label><div class="input dob-input num">${dobValue}<span class="cal">${icon('calendar')}</span></div></div>
      <div class="field"><label>Gender</label><div class="radio-group"><span class="radio ${gender === 'Male' ? 'on' : ''}">Male</span><span class="radio ${gender === 'Female' ? 'on' : ''}">Female</span><span class="radio ${gender === 'Other' ? 'on' : ''}">Other</span></div></div>
    </div>
    ${child ? `<label class="check"><span class="checkbox ${berth ? 'on' : ''}">${berth ? icon('check') : ''}</span><span>Berth Required (Child Passenger)<em>Check if a separate berth is needed for this child</em></span></label>` : ''}
    ${cancelled ? '' : `<span class="row-remove" title="Remove passenger">${icon('x')}</span>`}
  </div>`;

const formAndDetails = () => `
  <div class="split-board">
    <div class="frame theme light" data-palette="indigo">
      <div class="mini-top"><strong>Add New Booking Request</strong><span class="btn outline sm">Cancel</span></div>
      <div class="mini-content">
        <div class="field" style="margin-bottom:14px"><label>Booking Type</label><div class="radio-cards"><div class="radio-card active">${icon('sparkles')}Tatkal</div><div class="radio-card">${icon('ticket')}General</div></div></div>
        <div class="form-grid">
          <div class="field"><label>Source</label><div class="input placeholder">e.g., TEN</div></div>
          <div class="field"><label>Destination</label><div class="input placeholder">e.g., MS</div></div>
        </div>
        <div class="swap-row"><span class="swap-btn" title="Swap source and destination">${icon('swap')}</span></div>
        <div class="form-grid">
          <div class="field"><label>Date of Journey</label><div class="input num">Dec 18, 2026</div><div class="weekday">Friday</div></div>
          <div class="field"><label>Date to be Booked By</label><div class="input num">Dec 04, 2026</div><div class="weekday">Friday</div></div>
          <div class="field"><label>Train Class</label><div class="input">2A · 2-Tier AC</div></div>
          <div class="field"><label>Requested by</label><div class="input">Rajesh Kumar</div></div>
          <div class="field"><label>Train Preference (Optional)</label><div class="input">12675 · Kovai Express</div></div>
          <div class="field"><label>Upgrade Preferred</label><div class="input">Yes</div></div>
        </div>
        <div class="field full" style="margin-top:14px"><label>Passenger Details</label>
          <div class="passenger-form">
            ${passengerForm({ name: 'Rajesh Kumar', age: '34', dobValue: '14-06-1992', gender: 'Male' })}
            ${passengerForm({ name: 'Anitha R', age: '31', dobValue: '02-09-1995', gender: 'Female' })}
            ${passengerForm({ name: 'Rohan Nair', age: '8', dobValue: '05-10-2018', gender: 'Male', child: true, berth: true })}
            ${passengerForm({ name: 'Kavya Nair', age: '36', dobValue: '11-04-1990', gender: 'Female', cancelled: true })}
            <span class="btn outline sm" style="margin-top:10px">${icon('plus')}Add Passenger</span>
          </div>
        </div>
        <div class="field full" style="margin-top:12px"><label>Remarks (Optional)</label><div class="input">Window preference</div></div>
        <div class="error-text" style="margin-top:10px">Enter a valid date as dd-mm-yyyy.</div>
        <div class="error-text">All passenger details (name, age, gender) must be filled before saving.</div>
        <div class="form-actions"><span class="btn outline">Cancel</span><span class="btn primary">${icon('check')}Save Booking Request</span></div>
      </div>
    </div>
    <div class="frame theme dark" data-palette="indigo">
      <div class="mini-top"><strong>Booked Details</strong>${status('booked', 'Booked (CNF)', 'check')}</div>
      <div class="mini-content" style="display:grid;gap:14px">
        <div class="dialog">
          <div class="dialog-head"><div><h3>Update Booking Record</h3><p>Operational record for this booked ticket.</p></div><span class="icon-btn">${icon('x')}</span></div>
          <div class="total-card"><span>Total Transaction Amount</span><strong class="num">Ticket ₹2,480 + Commission ₹180</strong></div>
          <div class="form-grid">
            <div class="field"><label>Booked By</label><div class="input">Vignesh</div></div>
            <div class="field"><label>Method Used</label><div class="input">Wallet · ₹4,210.50</div></div>
            <div class="field"><label>Train Name / No. (Optional)</label><div class="input">12675 · Kovai Express</div></div>
            <div class="field"><label>Booked Status (Optional)</label><div class="input placeholder">e.g., CNF/S6/16/SU or WL/27</div></div>
          </div>
          <div class="form-actions"><span class="btn danger sm">${icon('trash')}Delete record</span><span style="flex:1"></span><span class="btn outline">Close</span><span class="btn primary">Update Record</span></div>
        </div>
        <div class="dialog">
          <div class="dialog-head"><div><h3>Booking Requirements</h3><p>Accounts and handler assigned to this booking.</p></div><span class="icon-btn">${icon('x')}</span></div>
          <div class="req-row"><b>Account #1</b><span class="tag master">Master ✓</span></div>
          <div class="form-grid">
            <div class="field"><label>Account</label><div class="input">irctc_karthik</div></div>
            <div class="field"><label>Handling By</label><div class="input">Vignesh K</div></div>
          </div>
          <div class="check-row"><label class="check"><span class="checkbox on">${icon('check')}</span><span>Master Added</span></label><label class="check"><span class="checkbox on">${icon('check')}</span><span>Wallet Loaded</span></label></div>
          <div class="form-actions"><span class="btn outline sm">${icon('plus')}Add Account</span><span style="flex:1"></span><span class="btn primary">Save Requirements</span></div>
        </div>
        <div class="dialog">
          <div class="dialog-head"><div><h3>Update Status to "Missed"</h3><p>Record why this booking was not booked.</p></div><span class="icon-btn">${icon('x')}</span></div>
          <div class="form-grid">
            <div class="field"><label>Handler</label><div class="input">Vignesh K</div></div>
            <div class="field"><label>Reason (Required)</label><div class="input placeholder">Enter reason for Missed...</div></div>
          </div>
          <div class="form-actions"><span class="btn outline">Cancel</span><span class="btn primary">Update Status</span></div>
        </div>
        <div class="dialog">
          <div class="dialog-head"><div><h3>Cancel passengers</h3><p>Cancellation charges and expected refund.</p></div><span class="icon-btn">${icon('x')}</span></div>
          <div class="form-grid">
            <div class="field"><label>Cancelled on</label><div class="input num">Dec 02, 2026</div></div>
            <div class="field"><label>Cancelling person</label><div class="input">Vignesh K</div></div>
            <div class="field"><label>Fare of cancelled (₹)</label><div class="input num">1,120</div></div>
            <div class="field"><label>Cancellation charge (₹)</label><div class="input num">120</div></div>
            <div class="field"><label>Expected refund (₹)</label><div class="input num">1,000</div></div>
            <div class="field"><label>Amount to pay back (₹)</label><div class="input num">1,300</div></div>
            <div class="field"><label>Customer payback</label><div class="input">Kavya Nair</div></div>
            <div class="field"><label>Reason (optional)</label><div class="input placeholder">Enter reason...</div></div>
          </div>
          <div class="form-actions"><span class="btn outline">Cancel</span><span class="btn danger">Cancel passengers</span></div>
        </div>
      </div>
    </div>
  </div>`;

const accountCard = ({ name, verified, railOne, taken, username, password, wallet, month, last, lastBooked }) => `
  <article class="card account-card ${verified ? 'is-verified' : 'is-unverified'}">
    <div class="account-head">
      <div class="account-name"><div><strong class="mono">${name}</strong><div class="section-sub">IRCTC Account</div></div>${verified ? `<span class="verified" title="Verified">${icon('check')}</span>` : ''}${railOne ? `<span class="railone" title="Registered on RailOne">${icon('check')}</span>` : ''}</div>
      <div class="account-tools">${taken ? `<span class="taken">${icon('lock')}Taken</span>` : `<span class="chip">Available</span>`}<span class="mini-action" title="Edit">${icon('edit')}</span><span class="mini-action danger" title="Delete">${icon('trash')}</span></div>
    </div>
    <div class="credential"><div class="credential-row"><label>Username</label><strong class="mono">${username}</strong>${icon('copy')}</div><div class="credential-row"><label>Password</label><strong class="mono">${password}</strong><span style="display:flex;gap:6px">${icon('copy')}${icon('eye')}</span></div></div>
    <div class="wallet-row"><span>Wallet</span><strong class="num">₹${wallet}</strong><span class="btn outline sm">${icon('plus')}Add</span></div>
    <div class="stat-tiles"><div class="stat-tile"><span>This Month (Dec)</span><strong class="num">${month}</strong></div><div class="stat-tile"><span>Last Month (Nov)</span><strong class="num">${last}</strong></div></div>
    <div class="card-caption"><span>Last Booked</span><strong class="num">${lastBooked}</strong></div>
  </article>`;

const handlerCard = ({ initials, name, state, amount, note, opening, bookings, lastBooked, paid, settled, payments }) => `
  <article class="card handler-card">
    <div class="handler-head"><div class="account-name"><span class="handler-avatar">${initials}</span><div><strong>${name}</strong><div class="section-sub"><i class="live-dot"></i>Active Handler</div></div></div><span class="chip">${state}</span></div>
    <div class="balance ${state.toLowerCase()}"><span>Outstanding Balance</span><strong class="num">${amount}</strong><div class="section-sub" style="margin-top:3px">${note}</div><div class="section-sub num">Includes ₹${opening} opening balance</div></div>
    <div class="stat-tiles"><div class="stat-tile"><span>Bookings since Jan '26</span><strong class="num">${bookings}</strong></div><div class="stat-tile"><span>Last Booked on</span><strong class="num">${lastBooked}</strong></div></div>
    <div class="paid">
      <div class="paid-head"><span>Total Bookings Paid</span><strong class="num">₹${paid.total}</strong>${icon('down', 'caret')}</div>
      <div class="paid-rows">
        <div><span>UPI</span><b class="num">₹${paid.upi}</b></div>
        <div><span>Wallet</span><b class="num">₹${paid.wallet}</b></div>
        <div><span>Others</span><b class="num">₹${paid.others}</b></div>
        <div><span>Commissions Included</span><b class="num">₹${paid.commission}</b></div>
      </div>
    </div>
    <div class="handler-foot"><span class="link">View booking breakdown</span><span class="btn primary sm">${state === 'Due' ? 'Pay' : 'Settle'}</span></div>
    <div class="card-caption"><span>Settled: ${settled}</span><span class="btn outline sm">${payments} Payments</span></div>
  </article>`;

const accountsAndHandlers = () => `
  <div class="page-head"><div><h2>Accounts</h2><p>IRCTC credentials, booking activity and handler settlements</p></div><span class="btn primary lg">${icon('plus')}Add Account</span></div>
  <div class="toolbar"><div class="search-wide"><span class="search-scope">All accounts ${icon('down')}</span><span class="query">Search username or handler</span></div><span class="chip active">All</span><span class="chip">Taken</span><span class="chip">Not Taken</span><span class="btn outline">${icon('filter')}Sort</span></div>
  <div class="date-heading"><h3>Verified Accounts</h3><span>3 accounts</span></div>
  <div class="account-grid">
    ${accountCard({ name: 'irctc_karthik', verified: true, railOne: true, taken: true, username: 'irctc_karthik', password: '••••••••••', wallet: '4,210.50', month: 14, last: 11, lastBooked: 'Dec 02, 2026' })}
    ${accountCard({ name: 'rail_meena', verified: true, railOne: false, taken: false, username: 'rail_meena', password: '••••••••••', wallet: '1,880.00', month: 9, last: 12, lastBooked: 'Dec 01, 2026' })}
    ${accountCard({ name: 'kovai_express', verified: true, railOne: true, taken: false, username: 'kovai_express', password: '••••••••••', wallet: '920.75', month: 6, last: 8, lastBooked: 'Nov 29, 2026' })}
  </div>
  <div class="date-heading" style="margin-top:20px"><h3>Handlers</h3><span>3 handlers</span></div>
  <div class="handler-grid">
    ${handlerCard({ initials: 'VK', name: 'Vignesh K', state: 'Due', amount: '₹18,450', note: 'Payable to handler', opening: '2,000', bookings: 42, lastBooked: 'Dec 02, 2026', settled: 'Nov 24, 2026', payments: 12, paid: { total: '42,800', upi: '26,400', wallet: '11,200', others: '5,200', commission: '3,150' } })}
    ${handlerCard({ initials: 'KR', name: 'Karthik R', state: 'Credit', amount: '₹6,200', note: 'Advance credit available', opening: '0', bookings: 31, lastBooked: 'Dec 01, 2026', settled: 'Nov 28, 2026', payments: 9, paid: { total: '31,650', upi: '19,800', wallet: '8,450', others: '3,400', commission: '2,240' } })}
    ${handlerCard({ initials: 'SP', name: 'Sathish P', state: 'Settled', amount: '₹0', note: 'All settled', opening: '1,500', bookings: 27, lastBooked: 'Nov 29, 2026', settled: 'Dec 01, 2026', payments: 15, paid: { total: '27,900', upi: '17,100', wallet: '6,900', others: '3,900', commission: '1,980' } })}
  </div>`;

const phone = ({ theme = 'light', title, content, active = 'bookings', fab = false }) => `
  <div class="phone theme ${theme}" data-palette="indigo">
    <div class="phone-notch"></div>
    <div class="phone-head"><span>${title}</span><span class="phone-tools">${icon('command')}${icon(theme === 'dark' ? 'sun' : 'moon')}${icon('lock')}${icon('menu')}</span></div>
    <div class="phone-content">${content}</div>
    ${fab ? `<div class="fab">${icon('plus', 'lg')}</div>` : ''}
    <div class="phone-bottom"><span class="${active === 'bookings' ? 'active' : ''}">${icon('ticket')}<b>Bookings</b></span><span class="${active === 'accounts' ? 'active' : ''}">${icon('users')}<b>Accounts</b></span><span class="${active === 'dashboard' ? 'active' : ''}">${icon('dashboard')}<b>Dashboard</b></span></div>
  </div>`;

const mobileBoard = () => `
  <div class="phone-row">
    ${phone({ title: 'Dashboard', active: 'dashboard', content: `<div class="kpi-grid"><div class="card kpi"><div class="kpi-top"><span>Total</span><span class="kpi-icon">${icon('ticket')}</span></div><div class="kpi-value num">248</div></div><div class="card kpi"><div class="kpi-top"><span>Booked</span><span class="kpi-icon">${icon('check')}</span></div><div class="kpi-value num">171</div></div><div class="card kpi"><div class="kpi-top"><span>Pending</span><span class="kpi-icon">${icon('clock')}</span></div><div class="kpi-value num">18</div></div><div class="card kpi"><div class="kpi-top"><span>Refunds</span><span class="kpi-icon">${icon('receipt')}</span></div><div class="kpi-value num">6</div></div></div><section class="snapshot" style="min-height:166px;padding:11px"><div class="snapshot-top"><span class="eyebrow">Current Month (Dec)</span></div><div class="snapshot-total"><strong class="num" style="font-size:22px">248</strong><span>total requests</span></div><div class="snapshot-main" style="grid-template-columns:1fr 1fr;gap:7px;margin-top:8px"><div class="snapshot-metric" style="padding:7px"><span>Successfully Booked</span><strong class="num" style="font-size:18px">171</strong></div><div class="snapshot-metric" style="padding:7px"><span>Pending</span><strong class="num" style="font-size:18px">18</strong></div><div class="snapshot-metric" style="padding:7px"><span>Failed</span><strong class="num" style="font-size:18px">21</strong></div><div class="snapshot-metric" style="padding:7px"><span>Cancelled</span><strong class="num" style="font-size:18px">14</strong></div></div></section><section class="card chart-card" style="padding:12px"><h3 class="section-title" style="font-size:13px">Monthly Progress</h3>${chart([40, 52, 48, 64, 70, 58], [30, 36, 40, 44, 50, 46], ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'])}</section>` })}
    ${phone({ title: 'Bookings', fab: true, content: `<div class="tabs" style="width:100%"><span class="tab active">Pending</span><span class="tab">Done</span><span class="tab">Upcoming</span></div><div class="search-wide" style="height:36px"><span class="query">Search bookings</span></div><div class="date-heading" style="margin:6px 0"><h3 style="font-size:12px">Dec 4, 2026 (Friday)</h3></div>${bookingCard({ category: 'general', source: 'TEN', destination: 'MS', customer: 'Rajesh Kumar', classCode: '3A', classTone: '3a', statusHtml: statusSelect('requested', 'Requested', 'clock', true), journey: 'Dec 18, 2026 (Fri)', bookBy: 'Dec 4, 2026 (Fri)', passengers: [{ name: 'Rajesh Kumar', age: '34', gender: 'M', dob: '14-06-1992' }, { name: 'Anitha R', age: '31', gender: 'F', dob: '02-09-1995' }], compact: true, dense: true })}${bookingCard({ category: 'ac', source: 'MAS', destination: 'CBE', customer: 'Meena Iyer', classCode: '2A', classTone: '2a', classQualifier: 'Non Veg', statusHtml: statusSelect('requested', 'Requested', 'clock', true), journey: 'Dec 19, 2026 (Sat)', bookBy: 'Dec 4, 2026 (Fri)', passengers: [{ name: 'Meena Iyer', age: '29', gender: 'F', dob: '27-02-1997' }], compact: true, dense: true })}` })}
    ${phone({ title: 'Group Booking', content: `<section class="group-card" style="margin-top:0;padding:10px"><div class="group-head"><div class="group-title">${icon('layers')}<div><strong style="font-size:12px">Group Booking</strong><span> · 2 bookings</span></div></div></div><div class="sub-heading plain" style="margin-top:8px">Individual Bookings</div><div style="display:grid;gap:8px;margin-top:6px">${bookingCard({ category: 'ac', source: 'MAS', destination: 'CBE', customer: 'Rajesh Kumar', classCode: '2A', classTone: '2a', statusHtml: statusSelect('booked', 'CNF', 'check'), journey: 'Dec 18, 2026', bookBy: 'Dec 2, 2026', passengers: [{ name: 'Rajesh Kumar', age: '34', gender: 'M', dob: '14-06-1992' }, { name: 'Anitha R', age: '31', gender: 'F', dob: '02-09-1995' }], compact: true, dense: true, grouped: true })}${bookingCard({ category: 'sl', source: 'MAS', destination: 'CBE', customer: 'Nisha Rao', classCode: 'SL', classTone: 'sl', statusHtml: statusSelect('booked', 'CNF', 'check'), journey: 'Dec 18, 2026', bookBy: 'Dec 2, 2026', passengers: [{ name: 'Nisha Rao', age: '27', gender: 'F', dob: '30-01-1999' }, { name: 'Kiran Rao', age: '30', gender: 'M', dob: '16-08-1996' }], compact: true, dense: true, grouped: true })}</div><div class="shared" style="margin-top:9px;padding:9px"><div class="shared-head"><h4>Booked Details</h4><b class="acc-count num">2</b></div><div class="detail-grid"><div><span>Total Amount</span><strong class="num">₹4,420 + ₹300</strong></div><div><span>Booked Status</span><strong>CNF</strong></div></div><div class="split-title">Split per booking</div><div class="split-row"><span>2 pax • Rajesh</span><strong class="num">₹2,480</strong></div><div class="split-row"><span>2 pax • Nisha</span><strong class="num">₹1,940</strong></div></div></section>` })}
    ${phone({ theme: 'dark', title: 'Cancellation', content: `${bookingCard({ category: 'general', source: 'SBC', destination: 'MAS', customer: 'Kavya Nair', classCode: '3A', classTone: '3a', statusHtml: statusSelect('cnf-cancelled', 'CNF & Cancelled', 'userx'), journey: 'Dec 20, 2026 (Sun)', bookBy: 'Dec 2, 2026 (Wed)', partlyCancelled: '1 of 2 passengers cancelled', passengers: [{ name: 'Kavya Nair', age: '36', gender: 'F', dob: '11-04-1990', cancelled: true }, { name: 'Rohan Nair', age: '39', gender: 'M', dob: '23-12-1986' }], detail: cancellationPanel({ title: 'Cancelled: Kavya Nair', meta: 'Dec 02 · by Vignesh K · Fare ₹1,120 · Charge ₹120', legs: [{ name: 'IRCTC refund', chip: 'Pending', tone: 'pending', body: '₹1,000 to Wallet on Dec 05 · short by ₹120', action: 'Update' }, { name: 'Customer payback', chip: 'Pending', tone: 'pending', body: '₹1,300 to Kavya Nair by Vignesh K (UPI)', action: 'Edit' }] }) + refundPanel({ title: 'Refund Tracking', status: 'Awaiting IRCTC', action: 'Update refund' }), compact: true, dense: true })}` })}
    ${phone({ title: 'New Booking', content: `<div class="field"><label>Booking Type</label><div class="radio-cards"><div class="radio-card active" style="height:44px;padding:0 9px">${icon('sparkles')}Tatkal</div><div class="radio-card" style="height:44px;padding:0 9px">${icon('ticket')}General</div></div></div><div class="form-grid"><div class="field"><label>Source</label><div class="input placeholder">e.g., TEN</div></div><div class="field"><label>Destination</label><div class="input placeholder">e.g., MS</div></div><div class="field"><label>Journey</label><div class="input num">Dec 18, 2026</div></div><div class="field"><label>Book by</label><div class="input num">Dec 04, 2026</div></div><div class="field"><label>Train Class</label><div class="input">2A</div></div><div class="field"><label>Requested by</label><div class="input">Rajesh Kumar</div></div></div><div class="field"><label>Passenger Details</label><div class="passenger-form"><div class="passenger-form-row"><div class="passenger-form-grid"><div class="field"><label>Name</label><div class="input">Rajesh Kumar</div></div><div class="field"><label>Age</label><div class="input num">34</div></div><div class="field"><label>Date of Birth</label><div class="input dob-input num">14-06-1992<span class="cal">${icon('calendar')}</span></div></div><div class="field"><label>Gender</label><div class="radio-group"><span class="radio on">Male</span><span class="radio">Female</span></div></div></div></div><span class="btn outline sm" style="margin-top:9px">${icon('plus')}Add Passenger</span></div></div><span class="btn primary lg" style="width:100%">${icon('check')}Save Booking Request</span>` })}
  </div>`;

const foundationBoard = () => `
  <div class="foundation">
    <section class="card foundation-card">
      <h3 class="section-title">Typography · Geist</h3><div class="section-sub">Compact, geometric and highly legible for dense operations</div>
      <div style="margin-top:12px"><div class="type-row"><span>Page</span><b class="t-page">Dashboard</b></div><div class="type-row"><span>KPI</span><b class="t-kpi num">₹1,84,250</b></div><div class="type-row"><span>Card</span><b class="t-card">Monthly Booking Progress</b></div><div class="type-row"><span>Body</span><b class="t-body">Overview of your train booking operations</b></div><div class="type-row"><span>Meta</span><b class="t-meta">Dec 18, 2026 (Fri) · 12675 Kovai Express</b></div><div class="type-row"><span>Label</span><b class="t-label">BOOK BY · PASSENGERS · COMMISSION</b></div><div class="type-row"><span>Credential</span><b class="mono">irctc_karthik · 14-06-1992</b></div></div>
      <h3 class="section-title" style="margin-top:18px">Controls</h3>
      <div class="controls"><span class="btn primary">${icon('plus')}New Booking</span><span class="btn outline">Grouping</span><span class="btn ghost">Cancel</span><span class="btn danger">Delete</span><span class="icon-btn">${icon('search')}</span><span class="chip active">Pending · 18</span><span class="chip">Completed</span></div>
      <div class="controls"><div class="input" style="width:220px">Search bookings</div><div class="segmented"><span class="active">Volume</span><span>Success Rate</span><span>Tatkal vs General</span></div></div>
      <div class="controls"><div class="input dob-input num" style="width:180px">14-06-1992<span class="cal">${icon('calendar')}</span></div><span class="radio-group"><span class="radio on">Male</span><span class="radio">Female</span><span class="radio">Other</span></span><span class="check" style="margin-top:0"><span class="checkbox on">${icon('check')}</span>Berth required</span></div>
      <h3 class="section-title" style="margin-top:18px">Radii & elevation</h3>
      <div class="radius-row"><div class="radius-sample" style="border-radius:6px">6 · Badge</div><div class="radius-sample" style="border-radius:8px">8 · Control</div><div class="radius-sample" style="border-radius:12px">12 · Card</div><div class="radius-sample" style="border-radius:16px;box-shadow:var(--shadow-md)">16 · Dialog</div></div>
      <h3 class="section-title" style="margin-top:18px">Protected domain colors</h3>
      <div class="domain-row"><span class="domain-chip general">G · General</span><span class="domain-chip ac">T · Tatkal AC</span><span class="domain-chip sl">T · Tatkal SL</span>${status('requested', 'Requested', 'clock', true)}${status('booked', 'Booked (CNF)', 'check')}${status('waitlist', 'Booked (WL)', 'hourglass')}${status('missed', 'Missed', 'alert')}${status('failed', 'Failed', 'xcircle')}${status('failed', 'Failed (Paid)', 'xcircle')}${status('cancelled', 'Cancelled', 'userx')}${status('cnf-cancelled', 'CNF & Cancelled', 'userx')}</div>
      <div class="note">Palette colors control navigation, actions, focus and selection. Booking categories, statuses, class codes, routes, refunds and financial states remain fixed across every palette.</div>
    </section>
    <section class="palette-grid">
      ${[
        ['Indigo', 'indigo', 'light'], ['Indigo', 'indigo', 'dark'], ['Emerald', 'emerald', 'light'], ['Emerald', 'emerald', 'dark'],
        ['Ocean', 'ocean', 'light'], ['Ocean', 'ocean', 'dark'], ['Graphite', 'graphite', 'light'], ['Graphite', 'graphite', 'dark'],
      ].map(([name, palette, theme]) => `<div class="palette-card theme ${theme}" data-palette="${palette}"><div class="palette-head"><strong>${name} · ${theme === 'dark' ? 'Dark' : 'Light'}</strong><span class="swatch"></span></div><div class="palette-demo"><div class="palette-nav">${icon('ticket')}Bookings</div><div class="palette-card-demo"><strong>December Snapshot</strong><span>171 booked · 18 pending</span></div><div style="display:flex;gap:8px"><span class="btn primary">New Booking</span><span class="btn outline">Filter</span></div></div></div>`).join('')}
    </section>
  </div>`;

const boards = [
  ['foundation', '01 · Foundation & themes', 'Typography, controls, geometry and the curated four-palette system', foundationBoard()],
  ['dashboard-light', '02 · Dashboard · Light', 'KPI ribbon, snapshot, recent bookings, chart, monthly breakdown and deep breakdown', appShell({ theme: 'light', palette: 'indigo', active: 'dashboard', label: 'Dashboard', content: dashboardContent() })],
  ['dashboard-dark', '03 · Dashboard · Dark', 'Dark mode keeps domain colors recognizable while reducing glare', appShell({ theme: 'dark', palette: 'indigo', active: 'dashboard', label: 'Dashboard', content: dashboardContent() })],
  ['bookings-pending', '04 · Pending bookings', 'Category headings, selection and grouping, passenger dates of birth and shared group IDs', appShell({ theme: 'light', palette: 'indigo', active: 'bookings', label: 'Bookings', content: pendingBookings() })],
  ['bookings-completed', '05 · Completed bookings', 'Canonical statuses, status reasons, booked details, IDs, cancellations and refunds', appShell({ theme: 'dark', palette: 'indigo', active: 'bookings', label: 'Bookings', content: completedBookings() })],
  ['bookings-upcoming-groups-refunds', '06 · Upcoming, groups & refunds', 'Journey ordering, shared group details, fare splits, ungroup and refund tracking', upcomingAndRefunds()],
  ['booking-form-details', '07 · Booking form & details', 'Booking request with passenger dates of birth, booked record, requirements and status dialogs', formAndDetails()],
  ['accounts-handlers', '08 · Accounts & handlers', 'Credentials, wallets, RailOne status and handler settlement breakdowns', appShell({ theme: 'light', palette: 'indigo', active: 'accounts', label: 'Accounts', content: accountsAndHandlers() })],
  ['mobile-workflows', '09 · Mobile workflows', 'Touch-first dashboard, bookings, groups, cancellations and form entry with dates of birth', mobileBoard()],
];

document.getElementById('gallery').innerHTML = boards.map(([id, title, subtitle, content], index) => `
  <section class="board" id="${id}" data-board="${id}">
    <div class="board-head"><div><h1>${title}</h1><p>${subtitle}</p></div><span class="board-tag">Design ${String(index + 1).padStart(2, '0')} / 09</span></div>
    ${content}
  </section>`).join('');

window.showBoard = (id) => {
  const target = document.getElementById(id) || document.getElementById('foundation');
  document.querySelectorAll('.board').forEach((board) => board.classList.toggle('active', board === target));
  document.title = `TrainTrack · ${target.dataset.board}`;
  window.scrollTo(0, 0);
  return target.dataset.board;
};

window.showBoard(location.hash.slice(1) || 'foundation');
document.fonts.ready.then(() => document.documentElement.dataset.ready = 'true');
