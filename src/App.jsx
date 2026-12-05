import React, {useEffect, useRef, useState} from 'react';
import './style.css';
import RetroComputer from './RetroComputer.jsx';
import AsciiTentacles from './AsciiTentacles.jsx';
import VentureCards from './VentureCards.jsx';

const HL_GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#$%&*<>/\\|![](){}?+=';
const HL_CFG = {span: 3, tick: 55, minHold: 320, maxHold: 900, cooldown: 420};
const FOOTER_GLYPHS = 'ABCDEFGHJKLMNOPQRSTUVWXYZ0123456789#%&/*+<>';
const FOOTER_OPACITIES = [1, 1, 1, 0.8, 0.35, 0.1];

function useHeadlineScramble(containerRef) {
  useEffect(() => {
    const root = containerRef.current;
    if (!root) return;
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const items = [...root.querySelectorAll('.hl-word i')].map((el) => ({
      el,
      ch: el.textContent ?? '',
      pool: HL_GLYPHS,
      live: false,
      until: 0,
      cool: 0,
    }));
    if (!items.length) return;

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');

    const buildPools = () => {
      if (!ctx) return;
      const cache = new Map();
      for (const item of items) {
        const cs = getComputedStyle(item.el);
        const font = `${cs.fontStyle} ${cs.fontWeight} 100px ${cs.fontFamily}`;
        ctx.font = font;
        let widths = cache.get(font);
        if (!widths) {
          widths = new Map();
          for (const g of HL_GLYPHS) widths.set(g, ctx.measureText(g).width / 100);
          cache.set(font, widths);
        }
        const orig = item.ch.toUpperCase();
        const origW = ctx.measureText(orig).width / 100;
        const sorted = [...widths.entries()]
          .filter(([g]) => g !== orig)
          .map(([g, w]) => ({g, d: Math.abs(w - origW)}))
          .sort((a, b) => a.d - b.d);
        const within = sorted.filter((x) => x.d <= 0.06);
        item.pool = (within.length >= 4 ? within : sorted.slice(0, 4)).map((x) => x.g).join('') || HL_GLYPHS;
      }
    };

    const lockWidths = () => {
      for (const item of items) {
        item.el.style.width = '';
        const w = item.el.getBoundingClientRect().width;
        if (w) item.el.style.width = `${w}px`;
      }
      buildPools();
    };

    lockWidths();
    document.fonts?.ready?.then(lockWidths);
    window.addEventListener('resize', lockWidths);

    let timer = null;
    const revert = (item) => {
      item.el.textContent = item.ch;
      item.el.classList.remove('is-sub');
      item.live = false;
    };

    const tick = () => {
      const now = performance.now();
      let active = 0;
      for (const item of items) {
        if (item.live) {
          if (now >= item.until) {
            revert(item);
            item.cool = now + HL_CFG.cooldown;
          } else {
            active++;
            item.el.classList.add('is-sub');
            item.el.textContent = item.pool[(Math.random() * item.pool.length) | 0];
          }
        }
      }
      if (!active) {
        clearInterval(timer);
        timer = null;
      }
    };

    const onPointer = (e) => {
      if (reduced) return;
      const now = performance.now();
      const nearest = items
        .map((s) => {
          const r = s.el.getBoundingClientRect();
          return {s, dx: Math.abs(r.left + r.width / 2 - e.clientX)};
        })
        .sort((a, b) => a.dx - b.dx)
        .slice(0, HL_CFG.span);
      const keep = new Set(nearest.map((x) => x.s));
      for (const item of items) {
        if (item.live && !keep.has(item)) {
          revert(item);
          item.cool = now + HL_CFG.cooldown;
        }
      }
      let started = false;
      for (const {s} of nearest) {
        if (!s.live && now >= s.cool) {
          s.live = true;
          s.until = now + HL_CFG.minHold + Math.random() * (HL_CFG.maxHold - HL_CFG.minHold);
          started = true;
        }
      }
      if (started && !timer) timer = setInterval(tick, HL_CFG.tick);
    };

    root.addEventListener('pointerenter', onPointer);
    root.addEventListener('pointermove', onPointer);
    return () => {
      window.removeEventListener('resize', lockWidths);
      root.removeEventListener('pointerenter', onPointer);
      root.removeEventListener('pointermove', onPointer);
      if (timer) clearInterval(timer);
      items.forEach(revert);
    };
  }, [containerRef]);
}

function useFooterScramble(brandRef) {
  useEffect(() => {
    const el = brandRef.current;
    if (!el) return;
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const chars = [...el.querySelectorAll('.bd-ch')];
    if (!chars.length) return;

    const lockWidths = () => {
      chars.forEach((c) => {
        c.classList.remove('is-locked');
        c.style.width = '';
      });
      const rects = chars.map((c) => c.getBoundingClientRect());
      chars.forEach((c, idx) => {
        const w = (idx < chars.length - 1 ? rects[idx + 1].left : rects[idx].right) - rects[idx].left;
        if (w > 0) {
          c.style.width = `${w}px`;
          c.classList.add('is-locked');
        }
      });
    };

    lockWidths();
    document.fonts?.ready?.then(lockWidths);
    window.addEventListener('resize', lockWidths);

    const timeouts = new Set();
    let prev = [];
    let intervalId = null;

    const scrambleChar = (chEl, delay) => {
      const orig = chEl.dataset.c ?? '';
      let steps = 8 + Math.floor(Math.random() * 5);
      const stepFn = () => {
        if (steps-- <= 0) {
          chEl.textContent = orig;
          chEl.style.opacity = '';
          return;
        }
        let next;
        do next = FOOTER_GLYPHS[Math.floor(Math.random() * FOOTER_GLYPHS.length)];
        while (next === orig || next === chEl.textContent);
        chEl.textContent = next;
        chEl.style.opacity = String(FOOTER_OPACITIES[Math.floor(Math.random() * FOOTER_OPACITIES.length)]);
        const t = setTimeout(stepFn, 50 + Math.floor(Math.random() * 30));
        timeouts.add(t);
      };
      const t = setTimeout(stepFn, delay);
      timeouts.add(t);
    };

    const burst = () => {
      const pool = chars.map((_, i) => i).filter((i) => !prev.includes(i));
      for (let i = pool.length - 1; i > 0; i--) {
        const r = Math.floor(Math.random() * (i + 1));
        [pool[i], pool[r]] = [pool[r], pool[i]];
      }
      const picked = pool.slice(0, 2 + Math.floor(Math.random() * 2));
      prev = picked;
      picked.forEach((charIdx, i) => scrambleChar(chars[charIdx], i * 90 + Math.floor(Math.random() * 40)));
    };

    const onEnter = () => {
      if (reduced || window.innerWidth <= 640) return;
      burst();
      clearInterval(intervalId);
      intervalId = setInterval(burst, 4000);
    };

    const onLeave = () => {
      clearInterval(intervalId);
      intervalId = null;
    };

    el.addEventListener('pointerenter', onEnter);
    el.addEventListener('pointerleave', onLeave);
    return () => {
      window.removeEventListener('resize', lockWidths);
      el.removeEventListener('pointerenter', onEnter);
      el.removeEventListener('pointerleave', onLeave);
      clearInterval(intervalId);
      timeouts.forEach(clearTimeout);
      chars.forEach((c) => {
        c.textContent = c.dataset.c ?? '';
        c.style.opacity = '';
      });
    };
  }, [brandRef]);
}

const faq = [
  ['Who can participate?', 'Students at accredited higher education institutions across India.'],
  ['Is there an entry fee?', 'The online round is free. Shortlisted teams pay a confirmation fee for the offline finale; the amount has not yet been announced.'],
  ['How large can a team be?', '3 to 4 members. Cross-college and inter-departmental teams are welcome.'],
  ['Which domains are eligible?', 'All domains and industries are welcome.'],
];

export default function App() {
  const [open, setOpen] = useState(-1);
  const titleRef = useRef(null);
  const footerBrandRef = useRef(null);

  useHeadlineScramble(titleRef);
  useFooterScramble(footerBrandRef);

  return <div className="page">
    <header><a className="logo" href="#top">VENTURE<span>X</span></a><nav><a href="#about">ABOUT</a><a href="#why">WHY PARTICIPATE</a><a href="#timeline">TIMELINE</a><a href="#faqs">FAQs</a></nav></header>
    <main id="top">
      <section className="hero"><div className="hero-main"><div className="title-block"><div className="tag">E-CELL BMSIT&amp;M PRESENTS</div><div className="big-title" ref={titleRef}><span className="hl-word">{'VENTURE'.split('').map((c,i)=><i key={i}>{c}</i>)}</span><b className="hl-word"><i>X</i></b></div></div><div className="hero-text"><p>A national stage for student founders to pitch their ventures directly to investors.</p><a className="black action" href="#about"><span>EXPLORE EVENT</span><span>↗</span></a></div></div><div className="hero-bottom"><div className="visual reference-computer"><RetroComputer/></div><div className="facts" aria-label="Event at a glance"><div className="fact-row fact-date"><span className="fact-line">30 DEC 2026</span><span className="fact-line">WEDNESDAY</span></div><div className="fact-row fact-location"><span className="fact-line">BMSIT&amp;M</span><span className="fact-line">BENGALURU</span></div><div className="fact-row fact-format"><span className="fact-line">EVENT FORMAT</span><span className="fact-value">ONLINE → LIVE</span></div></div></div></section>
      <section className="about-section" id="about" aria-labelledby="about-title"><div className="about-panel"><div className="about-content"><h2 id="about-title">ABOUT<br/>VENTUREX</h2><p>VentureX brings promising startups and investors together. Submit your pitch online, then take your venture to the stage for a live investor presentation.</p></div><div className="about-art"><AsciiTentacles/></div></div><VentureCards variant="feature"/></section>
      <section className="why-section" id="why" aria-labelledby="why-title"><div className="why-heading"><h2 id="why-title">WHY<br/>PARTICIPATE?</h2><p>Show the people who can help move your venture forward what you are building and why it matters.</p></div><VentureCards variant="mini"/></section>
      <section className="timeline-section" id="timeline" aria-labelledby="timeline-title"><div className="section-head"><h2 id="timeline-title">EVENT<br/>TIMELINE</h2><p>30 DECEMBER 2026<br/>9:00 AM — 4:00 PM IST<br/>BMSIT&amp;M, YELAHANKA, BENGALURU</p></div><div className="timeline-list"><article><span>01</span><div><h3>Submit online</h3><p>Share your startup pitch and video demonstration for evaluation.</p></div><small>ROUND 1</small></article><article><span>02</span><div><h3>Get shortlisted</h3><p>Selected teams are invited to present in person.</p></div><small>SELECTION</small></article><article><span>03</span><div><h3>Pitch to investors</h3><p>Present your product, business model, and vision live at BMSIT&amp;M.</p></div><small>ROUND 2</small></article></div></section>
      <section className="faq" id="faqs"><h2>FAQs</h2><div>{faq.map(([q,a],i)=><div className="faq-row" key={q}><button onClick={()=>setOpen(open===i?-1:i)} aria-expanded={open===i}>{q}<span>{open===i?'−':'+'}</span></button>{open===i&&<p>{a}</p>}</div>)}</div></section>
    </main><footer><b className="footer-brand" ref={footerBrandRef}>{'VENTUREX'.split('').map((c,i)=><span className="bd-ch" data-c={c} key={i}>{c}</span>)}</b><span>AN E-CELL BMSIT&amp;M EVENT</span><a href="#top">BACK TO TOP ↑</a></footer>
  </div>;
}
