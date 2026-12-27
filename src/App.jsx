import React, {useEffect, useRef, useState} from 'react';
import './style.css';
import RetroComputer from './RetroComputer.jsx';
import PresentationScene from './PresentationScene.jsx';
import AsciiTentacles from './AsciiTentacles.jsx';
import VentureCards from './VentureCards.jsx';
import EventDetails from './EventDetails.jsx';
import PixelRibbons from './PixelRibbons.jsx';
import WhyCardArt from './WhyCardArt.jsx';
import TeamPage from './TeamPage.jsx';
import FocusDomains from './FocusDomains.jsx';
import partnerLogo from './assets/Partner.png';
import specialeLogo from './assets/partner2.png';
import accredLogo from './assets/Accred.png';
import corescentLogo from './assets/Corescent.png';
import { Analytics } from '@vercel/analytics/react';

const HL_GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#$%&*<>/\\|![](){}?+=';
const HL_CFG = {span: 3, tick: 55, minHold: 320, maxHold: 900, cooldown: 420};
const INTRO_GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/\\<>*#@$%';
const INTRO_TEMPO = 0.5;
const FOOTER_GLYPHS = 'ABCDEFGHJKLMNOPQRSTUVWXYZ0123456789#%&/*+<>';
const FOOTER_OPACITIES = [1, 1, 1, 0.8, 0.35, 0.1];

function useIntroScramble(heroRef, isTeam) {
  useEffect(() => {
    const root = heroRef.current;
    if (!root) return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;

    const els = [...root.querySelectorAll('[data-scramble]')];
    if (!els.length) return;

    const timers = [];
    const intervals = [];

    const scrambleEl = (el) => {
      const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      const nodes = [];
      let n;
      while ((n = walker.nextNode())) {
        if (n.nodeValue && n.nodeValue.trim()) {
          nodes.push({node: n, orig: n.nodeValue});
        }
      }
      if (!nodes.length) return;
      const totalLen = nodes.reduce((sum, item) => sum + item.orig.length, 0);
      const cycles = 8;
      let tick = 0;
      const id = setInterval(() => {
        let offset = 0;
        for (const item of nodes) {
          let out = '';
          for (let i = 0; i < item.orig.length; i++) {
            const ch = item.orig[i];
            const idx = offset + i;
            if (ch === ' ' || idx < tick - cycles) {
              out += ch;
            } else {
              out += INTRO_GLYPHS[(Math.random() * INTRO_GLYPHS.length) | 0];
            }
          }
          item.node.nodeValue = out;
          offset += item.orig.length;
        }
        if (++tick > totalLen + cycles) {
          clearInterval(id);
          for (const item of nodes) item.node.nodeValue = item.orig;
        }
      }, 16);
      intervals.push(id);
    };

    const startId = setTimeout(() => {
      els.forEach((el, idx) => {
        const t = setTimeout(() => scrambleEl(el), idx * 90);
        timers.push(t);
      });
    }, 1100 * INTRO_TEMPO);
    timers.push(startId);

    return () => {
      timers.forEach(clearTimeout);
      intervals.forEach(clearInterval);
    };
  }, [heroRef, isTeam]);
}

function useHeadlineScramble(containerRef, isTeam) {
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
  }, [containerRef, isTeam]);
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
  ['Who is eligible to participate?', 'Students enrolled in accredited higher education institutions across India are eligible.'],
  ['Is there an entry fee?', 'Round 1 (online video submission) is free. Teams shortlisted for the Round 2 offline finale pay a confirmation fee of Rs. 800 per team, which covers venue access, food, connectivity, and kits.'],
  ['What are the team size parameters?', 'Teams must comprise 1 to 4 members. Cross-college and inter-departmental team compositions are permitted.'],
  ['Is there a specific domain or track for startups?', 'No. VentureX follows an Open Innovation approach, so startups from any domain or industry are welcome to participate.'],
  ['Do I need to have a registered company to participate?', 'No. You do not need a registered company to participate. Student-led ventures at the idea, prototype or early startup stage are welcome, provided they demonstrate a clear problem statement and an innovative solution.'],
  ['What documents are required to participate?', 'All participants should provide a valid college ID. Registered startups should provide a startup registration certificate, DPIIT ID, and GST number. Incubated startups must provide a valid incubation certificate.'],
  ['Will participating startups receive funding?', 'VentureX provides an opportunity to present your venture to investors and explore potential investment opportunities. However, funding is not guaranteed and remains subject to individual investor evaluation and decisions.'],
  ['Can selected startups receive incubation support?', 'Promising ventures may be considered for incubation opportunities at BICEP (BMS Innovation Centre and Entrepreneurship Park), subject to the applicable evaluation process.'],
];

const registrationUrl = 'https://unstop.com/o/z50C9nJ?lb=8XwWIxhy&utm_medium=Share&utm_source=competitions&utm_campaign=Ecell-bmsitm';
const brochureUrl = 'https://drive.google.com/file/d/1DcRQzp3wEgyTbhKh3Gi8-El3mYPUwZld/view?usp=drive_link';
const partnerUrl = 'https://www.thecampusangels.com/';
const specialeUrl = 'https://www.specialeinvest.com/';
const accredUrl = 'https://www.accred.club/';
const corescentUrl = 'https://corescent.in/';

export default function App() {
  const [open, setOpen] = useState(-1);
  const [menuOpen, setMenuOpen] = useState(false);
  const [isTeam, setIsTeam] = useState(() => window.location.hash === '#/team' || window.location.pathname === '/team');
  const heroRef = useRef(null);
  const titleRef = useRef(null);
  const footerBrandRef = useRef(null);

  useIntroScramble(heroRef, isTeam);
  useHeadlineScramble(titleRef, isTeam);
  useFooterScramble(footerBrandRef);

  useEffect(() => {
    const funding = document.querySelector('.hero-funding');
    if (!funding) return;
    funding.innerHTML = '<span class="funding-kicker">UP TO</span><strong>₹3 CRORES</strong><span class="funding-label">POTENTIAL INVESTMENT</span>';
  }, []);

  useEffect(() => {
    if (!('IntersectionObserver' in window)) return;
    const targets = document.querySelectorAll(
      '.about-content, .about-detail, .why-heading, .why-benefits article, ' +
      '.timeline-section .section-head, .timeline-list article, .faq h2, .faq-row, .site-footer .footer-column'
    );
    const observer = new IntersectionObserver((entries) => {
      for (const {target, isIntersecting} of entries) {
        if (!isIntersecting) continue;
        target.classList.add('motion-arrived');
        observer.unobserve(target);
      }
    }, {threshold: .12});
    targets.forEach((target) => observer.observe(target));
    return () => observer.disconnect();
  }, [isTeam]);

  useEffect(() => {
    if (window.location.hash === '#/team') window.history.replaceState(null, '', '/team');
    const sync = () => setIsTeam(window.location.pathname === '/team');
    window.addEventListener('hashchange', sync);
    window.addEventListener('popstate', sync);
    return () => {
      window.removeEventListener('hashchange', sync);
      window.removeEventListener('popstate', sync);
    };
  }, []);

  const openTeam = (e) => {
    e.preventDefault();
    setMenuOpen(false);
    if (window.location.pathname !== '/team') window.history.pushState(null, '', '/team');
    setIsTeam(true);
    window.scrollTo({top: 0, behavior: 'auto'});
  };

  const openHome = (e) => {
    e.preventDefault();
    setMenuOpen(false);
    if (isTeam) {
      window.history.pushState(null, '', '/');
      setIsTeam(false);
      requestAnimationFrame(() => window.scrollTo({top: 0, behavior: 'auto'}));
    } else {
      window.history.replaceState(null, '', '/');
      window.scrollTo({top: 0, behavior: 'auto'});
    }
  };

  const openSection = (id) => (e) => {
    e.preventDefault();
    setMenuOpen(false);
    if (isTeam) {
      window.history.pushState(null, '', `/${id}`);
      setIsTeam(false);
    }
    // Measure the destination after React renders and the menu stops resizing.
    requestAnimationFrame(() => {
      requestAnimationFrame(async () => {
        const header = document.querySelector('header');
        const animations = header?.getAnimations() ?? [];
        await Promise.allSettled(animations.map(animation => animation.finished));
        document.querySelector(id)?.scrollIntoView({block: 'start'});
      });
    });
  };
  return <div className="page">
    <header className={menuOpen ? 'is-open' : ''}>
      <div className="header-inner">
        <div className="header-bar">
          <a className="logo" href="/" onClick={openHome}>VENTURE<span>X</span></a>
          <button type="button" className="menu-toggle" aria-expanded={menuOpen} aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'} onClick={() => setMenuOpen((v) => !v)}>
            {menuOpen
              ? <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>
              : <svg width="18" height="13" viewBox="0 0 18 13" fill="currentColor" aria-hidden="true"><rect width="18" height="2"/><rect y="5.5" width="18" height="2"/><rect y="11" width="18" height="2"/></svg>}
          </button>
        </div>
        <nav className={menuOpen ? 'is-open' : ''}>
          <a href="/" onClick={openHome}>HOME</a>
          <a href="#about" onClick={openSection('#about')}>ABOUT</a>
          <a href="#domains" onClick={openSection('#domains')}>DOMAINS</a>
          <a href="#partner" onClick={openSection('#partner')}>PARTNER</a>
          <a href="#faqs" onClick={openSection('#faqs')}>FAQs</a>
          <a href="/team" className={isTeam ? 'is-active' : ''} onClick={openTeam}>TEAM</a>
          <a href={brochureUrl} target="_blank" rel="noopener noreferrer" onClick={() => setMenuOpen(false)}>BROCHURE</a>
          <a href={registrationUrl} target="_blank" rel="noopener noreferrer" className="black nav-cta" onClick={() => setMenuOpen(false)}><span>REGISTER NOW</span></a>
        </nav>
      </div>
    </header>
    {isTeam ? <TeamPage /> : <main id="top">
      <section className="hero" ref={heroRef} style={{'--tempo': 0.5}}><div className="hero-main"><div className="title-block"><div className="tag rv rv-wipe" style={{'--d': 260}}>E-CELL BMSIT&amp;M PRESENTS</div><h1 className="big-title rv rv-wipe" aria-label="VentureX 2026 student startup pitch event" style={{'--d': 360}} ref={titleRef}><span className="hl-word rv rv-up" style={{'--d': 440}}>{'VENTURE'.split('').map((c,i)=><i key={i}>{c}</i>)}</span><b className="hl-word rv rv-up" style={{'--d': 540}}><i>X</i></b></h1></div><div className="hero-text"><p className="rv rv-rise" style={{'--d': 820}}>A national stage for student founders to pitch their ventures directly to investors.</p><p className="hero-funding rv rv-rise" style={{'--d': 860}}>Potential funding up to 3 crores to eligible startups.</p><a className="black action rv rv-fade" style={{'--d': 920}} href={registrationUrl} target="_blank" rel="noopener noreferrer"><span data-scramble="true">REGISTER NOW</span><span>↗</span></a></div></div><div className="hero-bottom"><div className="visual reference-computer rv rv-fade" style={{'--d': 580}}><PresentationScene/></div><div className="facts" aria-label="Event at a glance"><div className="fact-row fact-date"><span className="fact-line rv rv-wipe" style={{'--d': 1000}} data-scramble="true">30 DEC 2026</span><span className="fact-line rv rv-wipe" style={{'--d': 1080}} data-scramble="true">WEDNESDAY</span></div><div className="fact-row fact-location"><span className="fact-line rv rv-wipe" style={{'--d': 1180}} data-scramble="true">BMSIT&amp;M</span><span className="fact-line rv rv-wipe" style={{'--d': 1260}} data-scramble="true">BENGALURU</span></div><div className="fact-row fact-format"><span className="fact-line rv rv-wipe" style={{'--d': 1360}} data-scramble="true">EVENT FORMAT</span><span className="fact-value rv rv-wipe" style={{'--d': 1440}} data-scramble="true">ONLINE → LIVE</span></div></div></div></section>
      <section className="about-section" id="about" aria-labelledby="about-title"><div className="about-panel"><div className="about-content"><h2 id="about-title">ABOUT<br/>VENTUREX</h2><p>VentureX brings promising startups and investors together. Submit your pitch online, then take your venture to the stage for a live investor presentation.</p></div><div className="about-art"><AsciiTentacles/></div></div><EventDetails/></section>
      <FocusDomains/>
      <section className="why-section" id="why" aria-labelledby="why-title"><div className="why-heading"><h2 id="why-title">WHY<br/>PARTICIPATE?</h2><p>Show the people who can help move your venture forward what you are building and why it matters.</p></div><div className="why-composition"><div className="why-ribbons"><PixelRibbons/></div><div className="why-benefits"><article><div className="why-card-copy"><span>01 / PITCH</span><h3>Pitch to investors</h3><p>Present your venture to investors, show what makes it valuable, and make your vision stand out.</p></div><WhyCardArt variant="fan"/></article><article><div className="why-card-copy"><span>02 / LEARN</span><h3>Learn from experts</h3><p>Get feedback from experienced founders and investors, sharpen your strategy, and build valuable connections.</p></div><WhyCardArt variant="wave"/></article><article><div className="why-card-copy"><span>03 / GROW</span><h3>Find growth opportunities</h3><p>Show your business potential to investors, find the support you need, and take your venture further.</p></div><WhyCardArt variant="loop"/></article></div></div></section>
      <section className="timeline-section" id="timeline" aria-labelledby="timeline-title"><div className="section-head"><h2 id="timeline-title">EVENT<br/>TIMELINE</h2><p>30 DECEMBER 2026<br/>9:00 AM — 4:00 PM IST<br/>BMSIT&amp;M, YELAHANKA, BENGALURU</p></div><div className="timeline-list"><article><span>01</span><div><h3>Submit online</h3><p>Share your startup pitch and video demonstration for evaluation.</p></div><small>ROUND 1</small></article><article><span>02</span><div><h3>Get shortlisted</h3><p>Selected teams are invited to present in person.</p></div><small>SELECTION</small></article><article><span>03</span><div><h3>Pitch to investors</h3><p>Present your product, business model, and vision live at BMSIT&amp;M.</p></div><small>ROUND 2</small></article></div></section>
      <section className="partner-section" id="partner" aria-labelledby="partner-title"><div className="partner-heading"><h2 id="partner-title">Investment Partners</h2></div><div className="partner-grid"><a className="partner-card" href={partnerUrl} target="_blank" rel="noopener noreferrer" aria-label="Visit Campus Angels Network website"><span className="partner-card-label">Campus Angels Network <b aria-hidden="true">↗</b></span><div className="partner-card-art"><img src={partnerLogo} alt="Campus Angels Network"/></div></a><a className="partner-card" href={specialeUrl} target="_blank" rel="noopener noreferrer" aria-label="Visit Speciale Invest website"><span className="partner-card-label">Speciale Invest <b aria-hidden="true">↗</b></span><div className="partner-card-art"><img src={specialeLogo} alt="Speciale Invest"/></div></a><a className="partner-card" href={accredUrl} target="_blank" rel="noopener noreferrer" aria-label="Visit Accred website"><span className="partner-card-label">Accred <b aria-hidden="true">↗</b></span><div className="partner-card-art"><img src={accredLogo} alt="Accred"/></div></a><a className="partner-card" href={corescentUrl} target="_blank" rel="noopener noreferrer" aria-label="Visit Corescent Technologies website"><span className="partner-card-label">Corescent Technologies <b aria-hidden="true">↗</b></span><div className="partner-card-art"><img src={corescentLogo} alt="Corescent Technologies"/></div></a></div></section>
      <section className="faq" id="faqs"><h2>FREQUENTLY<br/>ASKED<br/>QUESTIONS</h2><div className="faq-list">{faq.map(([q,a],i)=><div className="faq-row" key={q}><button onClick={()=>setOpen(open===i?-1:i)} aria-expanded={open===i} aria-controls={`faq-answer-${i}`}><span>{q}</span><span className="faq-chevron" aria-hidden="true"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 9l6 6 6-6"/></svg></span></button><p id={`faq-answer-${i}`} hidden={open!==i}><b>A.</b> {a}</p></div>)}</div></section>
    </main>}
    <footer className="site-footer"><div className="footer-computer" aria-hidden="true"><RetroComputer/></div><div className="footer-column footer-brand"><h2 ref={footerBrandRef}>{'VENTUREX'.split('').map((c,i)=><span className="bd-ch" data-c={c} key={i}>{c}</span>)}</h2><p>A national stage for student founders to pitch their ventures to investors.</p><small>BY E-CELL BMSIT&amp;M</small>
    </div>
    <div className="footer-info">
    <nav className="footer-column footer-links" aria-label="Footer"><h3>EXPLORE</h3><a href="#about" onClick={openSection('#about')}>About VentureX</a><a href="#why" onClick={openSection('#why')}>Why participate</a><a href="#timeline" onClick={openSection('#timeline')}>Event timeline</a><a href="#faqs" onClick={openSection('#faqs')}>FAQs</a><a href="/team" onClick={openTeam}>Team</a><a href={registrationUrl} target="_blank" rel="noopener noreferrer">Register now ↗</a></nav><div className="footer-column footer-event"><h3>LOCATION</h3><p>BMS Institute of Technology &amp; Management<br/>Yelahanka, Bengaluru</p><a href="https://maps.google.com/?q=BMS+Institute+of+Technology+and+Management+Yelahanka+Bengaluru" target="_blank" rel="noreferrer">View campus ↗</a>
          <div className="footer-social-links" role="group" aria-label="E-Cell social links">
            <a href="https://www.instagram.com/ecell.bmsit?igsh=dW56aGtuY3pnNTBl" target="_blank" rel="noopener noreferrer" aria-label="Instagram">
              <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line></svg>
            </a>
            <a href="https://discord.gg/QmXspBzYsc" target="_blank" rel="noopener noreferrer" aria-label="Discord">
              <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                <path d="M20.317 4.3698a19.7913 19.7913 0 00-4.8851-1.5152.0741.0741 0 00-.0785.0371c-.211.3753-.4447.8648-.6083 1.2495-1.8447-.2762-3.68-.2762-5.4868 0-.1636-.3933-.4058-.8742-.6177-1.2495a.077.077 0 00-.0785-.037 19.7363 19.7363 0 00-4.8852 1.515.0699.0699 0 00-.0321.0277C.5334 9.0458-.319 13.5799.0992 18.0578a.0824.0824 0 00.0312.0561c2.0528 1.5076 4.0413 2.4228 5.9929 3.0294a.0777.0777 0 00.0842-.0276c.4616-.6304.8731-1.2952 1.226-1.9942a.076.076 0 00-.0416-.1057c-.6528-.2476-1.2743-.5495-1.8722-.8923a.077.077 0 01-.0076-.1277c.1258-.0943.2517-.1923.3718-.2914a.0743.0743 0 01.0776-.0105c3.9278 1.7933 8.18 1.7933 12.0614 0a.0739.0739 0 01.0785.0095c.1202.099.246.1981.3728.2924a.077.077 0 01-.0066.1276 12.2986 12.2986 0 01-1.873.8914.0766.0766 0 00-.0407.1067c.3604.698.7719 1.3628 1.225 1.9932a.076.076 0 00.0842.0286c1.961-.6067 3.9495-1.5219 6.0023-3.0294a.077.077 0 00.0313-.0552c.5004-5.177-.8382-9.6739-3.5485-13.6604a.061.061 0 00-.0312-.0286zM8.02 15.3312c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9555-2.4189 2.157-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.9555 2.4189-2.1569 2.4189zm7.9748 0c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9554-2.4189 2.1569-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.946 2.4189-2.1568 2.4189Z"/>
              </svg>
            </a>
            <a href="https://www.linkedin.com/company/ecellbmsit/" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn">
              <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"></path><rect x="2" y="9" width="4" height="12"></rect><circle cx="4" cy="4" r="2"></circle></svg>
            </a>
            <a href="mailto:ecell@bmsit.in" aria-label="Email">
              <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path><polyline points="22,6 12,13 2,6"></polyline></svg>
            </a>
          </div>
    </div>
      <section className="footer-contact" aria-labelledby="footer-contact-title">
        <h3 id="footer-contact-title">CONTACT US</h3>
        <a href="tel:+919141194259"><span>Vaibhav B</span><span>9141194259</span></a>
        <a href="tel:+917975959500"><span>Gagan</span><span>7975959500</span></a>
        <a href="tel:+919606295562"><span>Deepthi Jain</span><span>9606295562</span></a>
      </section>
    </div></footer>
    <Analytics />
  </div>;
}


