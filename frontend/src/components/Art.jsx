const ICONS = {
  home: 'M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10',
  users: 'M16 19v-1a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v1M9.5 10a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM21 19v-1a4 4 0 0 0-3-3.9M16 3.2a3.5 3.5 0 0 1 0 6.6',
  user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0',
  building: 'M4 21V5l8-2v18M12 9h8v12M4 21h16M8 8h1M8 12h1M8 16h1M15 13h1M15 17h1',
  clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2',
  calendar: 'M4 7a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7zM4 10h16M8 3v4M16 3v4',
  coin: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM9 9.5h4.5a1.8 1.8 0 0 1 0 3.5H10.5a1.8 1.8 0 0 0 0 3.5H15M12 7v2.5M12 16.5V19',
  doc: 'M7 3h7l5 5v13H7zM14 3v5h5M10 13h6M10 17h6',
  chart: 'M4 20V10M10 20V4M16 20v-7M22 20H2',
  bell: 'M6 16v-5a6 6 0 1 1 12 0v5l2 2H4zM10 21h4',
  lock: 'M6 11h12v9H6zM8 11V8a4 4 0 0 1 8 0v3',
  check: 'M5 13l4 4L19 7',
};
export const Icon = ({ n, size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="icon"><path d={ICONS[n]} /></svg>
);

// Abstract preview of the dashboard (decorative)
export const Mockup = () => (
  <svg viewBox="0 0 560 380" className="w-100 mockup" role="img" aria-label="Preview of the PayTrack dashboard with statistics, a payroll chart, an attendance table and a payslip">
    <rect x="8" y="8" width="544" height="364" rx="10" className="mk-surface mk-stroke" />
    <path d="M18 8h110v364H18a10 10 0 0 1-10-10V18A10 10 0 0 1 18 8z" fill="#16224A" />
    <rect x="22" y="26" width="22" height="22" rx="5" fill="#F2862B" />
    <rect x="50" y="33" width="50" height="8" rx="4" fill="#fff" opacity=".85" />
    {[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x="22" y={72 + i * 34} width={i === 0 ? 92 : 78} height="20" rx="5" fill="#fff" opacity={i === 0 ? 0.16 : 0.07} />)}
    <rect x="22" y="72" width="3" height="20" fill="#F2862B" />
    {['#F2862B', '#3B9AD9', '#2E9E6B', '#6F58C9'].map((c, i) => (
      <g key={c}><rect x={146 + i * 101} y="24" width="93" height="58" rx="6" className="mk-surface mk-stroke" /><rect x={146 + i * 101} y="24" width="4" height="58" rx="2" fill={c} />
        <rect x={160 + i * 101} y="38" width="46" height="12" rx="3" className="mk-head" /><rect x={160 + i * 101} y="60" width="62" height="7" rx="3" className="mk-line" /></g>))}
    <rect x="146" y="96" width="250" height="140" rx="6" className="mk-surface mk-stroke" />
    {[60, 84, 70, 104, 92, 116].map((h, i) => <rect key={i} x={168 + i * 36} y={222 - h} width="22" height={h} rx="3" fill={['#F2862B', '#3B9AD9', '#2E9E6B', '#6F58C9', '#F2BC1F', '#1B2A5C'][i]} />)}
    <rect x="408" y="96" width="134" height="140" rx="6" className="mk-surface mk-stroke" />
    <g transform="rotate(-90 475 166)" fill="none" strokeWidth="18">
      <circle cx="475" cy="166" r="34" stroke="#F2862B" strokeDasharray="86 214" />
      <circle cx="475" cy="166" r="34" stroke="#3B9AD9" strokeDasharray="54 214" strokeDashoffset="-86" />
      <circle cx="475" cy="166" r="34" stroke="#2E9E6B" strokeDasharray="43 214" strokeDashoffset="-140" />
      <circle cx="475" cy="166" r="34" stroke="#6F58C9" strokeDasharray="31 214" strokeDashoffset="-183" />
    </g>
    <rect x="146" y="248" width="396" height="112" rx="6" className="mk-surface mk-stroke" />
    <rect x="146" y="248" width="396" height="24" rx="6" className="mk-thead" />
    {[0, 1, 2].map((i) => (
      <g key={i}><circle cx="166" cy={292 + i * 24} r="7" fill={['#3B9AD9', '#6F58C9', '#F2862B'][i]} /><rect x="182" y={288 + i * 24} width="90" height="7" rx="3" className="mk-head" />
        <rect x="300" y={288 + i * 24} width="50" height="7" rx="3" className="mk-line" /><rect x="364" y={285 + i * 24} width="40" height="13" rx="3" fill={['#2E9E6B', '#F2BC1F', '#2E9E6B'][i]} opacity=".85" /></g>))}
    <g><rect x="414" y="214" width="132" height="148" rx="8" className="mk-surface mk-stroke" style={{ filter: 'drop-shadow(0 6px 10px rgba(20,33,61,.25))' }} />
      <rect x="414" y="214" width="132" height="6" rx="3" fill="#2E9E6B" />
      <rect x="428" y="232" width="54" height="9" rx="3" className="mk-head" />
      {[0, 1, 2, 3].map((i) => <g key={i}><rect x="428" y={254 + i * 16} width="52" height="6" rx="3" className="mk-line" /><rect x="494" y={254 + i * 16} width="38" height="6" rx="3" className="mk-line" /></g>)}
      <rect x="428" y="324" width="104" height="24" rx="5" fill="#2E9E6B" opacity=".22" /><rect x="436" y="332" width="40" height="8" rx="3" fill="#2E9E6B" /><rect x="494" y="332" width="30" height="8" rx="3" fill="#2E9E6B" /></g>
  </svg>
);
