import React, {useEffect, useRef} from 'react';

const TOP_DOMAINS = [
  {num: '01', title: 'AI & Agentic Systems'},
  {num: '02', title: 'DeepTech & Emerging Technologies'},
  {num: '03', title: 'AgriTech & FoodTech'},
];

const BOTTOM_DOMAINS = [
  {num: '04', title: 'ClimateTech & Sustainability'},
  {num: '05', title: 'HealthTech & MedTech'},
  {num: '06', title: 'FinTech & Financial Innovation'},
  {num: '07', title: 'Enterprise, Consumer & SaaS'},
];

function BlueDotStrip({seed}) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;
    let width = 0;
    let height = 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(1, Math.round(rect.width));
      height = Math.max(1, Math.round(rect.height));
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const draw = (t) => {
      ctx.clearRect(0, 0, width, height);
      const gap = 8.5;
      const phase = t * 0.0012 + seed * 1.15;

      for (let y = 5; y < height; y += gap) {
        const vFade = y / height; // 0 at top -> 1 at bottom
        for (let x = 5; x < width; x += gap) {
          const wave =
            Math.sin(x * 0.028 - phase) * 0.5 +
            Math.cos(x * 0.017 + y * 0.045 + phase * 0.75) * 0.5;
          const intensity = Math.max(0.08, Math.min(1, vFade * 0.72 + (wave + 1) * 0.22));
          const r = 0.45 + intensity * 2.15;
          ctx.fillStyle = intensity > 0.65 ? '#2050ff' : intensity > 0.35 ? '#4872ff' : '#9bb4ff';
          ctx.beginPath();
          ctx.arc(x, y, r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    };

    if (reduced) {
      draw(0);
      return () => ro.disconnect();
    }

    const loop = (now) => {
      draw(now);
      rafId = requestAnimationFrame(loop);
    };
    rafId = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, [seed]);

  return <canvas ref={canvasRef} className="domains-bottom-art" aria-hidden="true" />;
}

function DomainCard({num, title, index}) {
  return (
    <article className="domains-grid__item">
      <div className="domains-top">
        <span className="domains-eyebrow">{num} / FOCUS</span>
        <span className="domains-brackets" aria-hidden="true">[↗]</span>
      </div>
      <div className="domains-card-center">
        <h3>{title}</h3>
      </div>
      <BlueDotStrip seed={index} />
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
            {TOP_DOMAINS.map((d, i) => (
              <DomainCard key={d.num} {...d} index={i} />
            ))}
          </div>
          <div className="domains-grid-bottom">
            {BOTTOM_DOMAINS.map((d, i) => (
              <DomainCard key={d.num} {...d} index={i + TOP_DOMAINS.length} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
