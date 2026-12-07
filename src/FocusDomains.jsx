import React from 'react';

const TOP_DOMAINS = [
  {num: '01', title: 'AI & Agentic Systems', kind: 'ai'},
  {num: '02', title: 'DeepTech & Emerging Technologies', kind: 'deeptech'},
  {num: '03', title: 'AgriTech & FoodTech', kind: 'agritech'},
];

const BOTTOM_DOMAINS = [
  {num: '04', title: 'ClimateTech & Sustainability', kind: 'climate'},
  {num: '05', title: 'HealthTech & MedTech', kind: 'health'},
  {num: '06', title: 'FinTech & Financial Innovation', kind: 'fintech'},
  {num: '07', title: 'Enterprise, Consumer & SaaS', kind: 'saas'},
];

function DomainGlyph({kind}) {
  if (kind === 'ai') {
    return (
      <svg className="domains-glyph" viewBox="0 0 80 80" aria-hidden="true">
        <g className="dg-spin" style={{transformOrigin: '40px 40px'}}>
          <circle cx="40" cy="40" r="28" fill="none" stroke="#c7d2ff" strokeWidth="1.4" strokeDasharray="6 5" />
          <circle cx="40" cy="12" r="3" fill="#3154ff" />
        </g>
        <g className="dg-spin-rev" style={{transformOrigin: '40px 40px'}}>
          <circle cx="40" cy="40" r="18" fill="none" stroke="#3154ff" strokeWidth="1.4" strokeDasharray="18 8" />
          <circle cx="58" cy="40" r="2.5" fill="#1e1b18" />
        </g>
        <circle className="dg-pulse" cx="40" cy="40" r="5" fill="#3154ff" />
      </svg>
    );
  }

  if (kind === 'deeptech') {
    return (
      <svg className="domains-glyph" viewBox="0 0 80 80" aria-hidden="true">
        <polygon points="40,10 66,25 66,55 40,70 14,55 14,25" fill="none" stroke="#c7d2ff" strokeWidth="1.5" />
        <g className="dg-breathe" style={{transformOrigin: '40px 40px'}}>
          <polygon points="40,19 58,30 58,50 40,61 22,50 22,30" fill="none" stroke="#3154ff" strokeWidth="1.5" />
          <path d="M40 19v42M22 30l36 20M58 30L22 50" stroke="#3154ff" strokeWidth="1.1" opacity=".55" />
        </g>
        <circle cx="40" cy="40" r="3" fill="#1e1b18" />
      </svg>
    );
  }

  if (kind === 'agritech') {
    return (
      <svg className="domains-glyph" viewBox="0 0 80 80" aria-hidden="true">
        <path className="dg-pulse" style={{animationDelay: '0s'}} d="M16 62 A24 24 0 0 1 64 62" fill="none" stroke="#c7d2ff" strokeWidth="1.6" />
        <path className="dg-pulse" style={{animationDelay: '-0.6s'}} d="M24 62 A16 16 0 0 1 56 62" fill="none" stroke="#3154ff" strokeWidth="1.6" />
        <path className="dg-pulse" style={{animationDelay: '-1.2s'}} d="M32 62 A8 8 0 0 1 48 62" fill="none" stroke="#3154ff" strokeWidth="1.6" />
        <line x1="40" y1="62" x2="40" y2="20" stroke="#1e1b18" strokeWidth="1.5" />
        <circle className="dg-float" cx="40" cy="20" r="3.5" fill="#3154ff" />
      </svg>
    );
  }

  if (kind === 'climate') {
    return (
      <svg className="domains-glyph" viewBox="0 0 80 80" aria-hidden="true">
        <circle cx="40" cy="40" r="26" fill="none" stroke="#c7d2ff" strokeWidth="1.3" />
        <g className="dg-spin" style={{transformOrigin: '40px 40px'}}>
          <line x1="40" y1="14" x2="40" y2="66" stroke="#3154ff" strokeWidth="1.4" />
          <line x1="17.5" y1="27" x2="62.5" y2="53" stroke="#3154ff" strokeWidth="1.4" />
          <line x1="62.5" y1="27" x2="17.5" y2="53" stroke="#3154ff" strokeWidth="1.4" />
        </g>
        <circle cx="40" cy="40" r="5" fill="#fff" stroke="#1e1b18" strokeWidth="1.6" />
      </svg>
    );
  }

  if (kind === 'health') {
    return (
      <svg className="domains-glyph" viewBox="0 0 80 80" aria-hidden="true">
        <circle className="dg-echo" style={{transformOrigin: '40px 40px'}} cx="40" cy="40" r="22" fill="none" stroke="#3154ff" strokeWidth="1.4" />
        <circle cx="40" cy="40" r="26" fill="none" stroke="#c7d2ff" strokeWidth="1.3" />
        <path d="M40 27v26M27 40h26" stroke="#3154ff" strokeWidth="2.4" strokeLinecap="square" />
      </svg>
    );
  }

  if (kind === 'fintech') {
    return (
      <svg className="domains-glyph" viewBox="0 0 80 80" aria-hidden="true">
        <rect className="dg-bar" style={{transformOrigin: '20px 64px', animationDelay: '0s'}} x="15" y="40" width="9" height="24" fill="#c7d2ff" />
        <rect className="dg-bar" style={{transformOrigin: '33px 64px', animationDelay: '-0.45s'}} x="28" y="28" width="9" height="36" fill="#3154ff" />
        <rect className="dg-bar" style={{transformOrigin: '46px 64px', animationDelay: '-0.9s'}} x="41" y="34" width="9" height="30" fill="#c7d2ff" />
        <rect className="dg-bar" style={{transformOrigin: '59px 64px', animationDelay: '-1.35s'}} x="54" y="18" width="9" height="46" fill="#3154ff" />
        <line x1="12" y1="64" x2="68" y2="64" stroke="#1e1b18" strokeWidth="1.5" />
      </svg>
    );
  }

  // saas
  const cells = [
    [18, 18], [34, 18], [50, 18],
    [18, 34], [34, 34], [50, 34],
    [18, 50], [34, 50], [50, 50],
  ];
  return (
    <svg className="domains-glyph" viewBox="0 0 80 80" aria-hidden="true">
      {cells.map(([x, y], i) => (
        <rect
          key={i}
          className="dg-pulse"
          style={{animationDelay: `${-i * 0.28}s`}}
          x={x}
          y={y}
          width="11"
          height="11"
          fill={i % 2 === 0 ? '#3154ff' : '#c7d2ff'}
        />
      ))}
    </svg>
  );
}

function DomainCard({num, title, kind}) {
  return (
    <article className="domains-grid__item">
      <div className="domains-top">
        <span className="domains-eyebrow">{num} / FOCUS</span>
        <span className="domains-brackets" aria-hidden="true">[↗]</span>
      </div>
      <div className="domains-card-center">
        <h3>{title}</h3>
      </div>
      <DomainGlyph kind={kind} />
    </article>
  );
}

export default function FocusDomains() {
  return (
    <section id="domains" className="domains-section" aria-labelledby="domains-title">
      <div className="domains-container">
        <div className="domains-header">
          <h2 id="domains-title" className="domains-title">Focus Domains</h2>
          <p className="domains-note">
            These are suggested focus areas, not restrictive categories. VentureX welcomes innovative, technology-driven ventures across all industries and sectors.
          </p>
        </div>
        <div className="domains-bento">
          <div className="domains-grid-top">
            {TOP_DOMAINS.map((d) => (
              <DomainCard key={d.num} {...d} />
            ))}
          </div>
          <div className="domains-grid-bottom">
            {BOTTOM_DOMAINS.map((d) => (
              <DomainCard key={d.num} {...d} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
