import React, {useState} from 'react';
import './style.css';
import RetroComputer from './RetroComputer.jsx';
import AsciiTentacles from './AsciiTentacles.jsx';
import VentureCards from './VentureCards.jsx';

const faq = [
  ['Who can participate?', 'Students at accredited higher education institutions across India.'],
  ['Is there an entry fee?', 'The online round is free. Shortlisted teams pay a confirmation fee for the offline finale; the amount has not yet been announced.'],
  ['How large can a team be?', '3 to 4 members. Cross-college and inter-departmental teams are welcome.'],
  ['Which domains are eligible?', 'All domains and industries are welcome.'],
];

export default function App() {
  const [open, setOpen] = useState(-1);
  return <div className="page">
    <header><a className="logo" href="#top">VENTURE<span>X</span><small>BY E-CELL BMSIT&amp;M</small></a><nav><a href="#about">ABOUT</a><a href="#why">WHY PARTICIPATE</a><a href="#timeline">TIMELINE</a><a href="#faqs">FAQs</a></nav></header>
    <main id="top">
      <section className="hero"><div className="hero-main"><div className="title-block"><div className="tag">E-CELL BMSIT&amp;M PRESENTS</div><div className="big-title"><span>VENTURE</span><b>X</b><div className="arrow">↘</div></div></div><div className="hero-text"><p>A national stage for student founders to pitch their ventures directly to investors.</p><a className="black action" href="#about">EXPLORE EVENT <span>↗</span></a></div></div><div className="hero-bottom"><div className="visual reference-computer"><RetroComputer/></div><div className="facts" aria-label="Event at a glance"><div className="fact-row fact-date"><span className="fact-line">30 DEC 2026</span><span className="fact-line">WEDNESDAY</span></div><div className="fact-row fact-location"><span className="fact-line">BMSIT&amp;M</span><span className="fact-line">BENGALURU</span></div><div className="fact-row fact-format"><span className="fact-line">EVENT FORMAT</span><span className="fact-value">ONLINE → LIVE</span></div></div></div></section>
      <section className="about-section" id="about" aria-labelledby="about-title"><div className="about-panel"><div className="about-content"><h2 id="about-title">ABOUT<br/>VENTUREX</h2><p>VentureX brings promising startups and investors together. Submit your pitch online, then take your venture to the stage for a live investor presentation.</p></div><div className="about-art"><AsciiTentacles/></div></div><VentureCards variant="feature"/></section>
      <section className="why-section" id="why" aria-labelledby="why-title"><div className="why-heading"><h2 id="why-title">WHY<br/>PARTICIPATE?</h2><p>Show the people who can help move your venture forward what you are building and why it matters.</p></div><VentureCards variant="mini"/></section>
      <section className="timeline-section" id="timeline" aria-labelledby="timeline-title"><div className="section-head"><h2 id="timeline-title">EVENT<br/>TIMELINE</h2><p>30 DECEMBER 2026<br/>9:00 AM — 4:00 PM IST<br/>BMSIT&amp;M, YELAHANKA, BENGALURU</p></div><div className="timeline-list"><article><span>01</span><div><h3>Submit online</h3><p>Share your startup pitch and video demonstration for evaluation.</p></div><small>ROUND 1</small></article><article><span>02</span><div><h3>Get shortlisted</h3><p>Selected teams are invited to present in person.</p></div><small>SELECTION</small></article><article><span>03</span><div><h3>Pitch to investors</h3><p>Present your product, business model, and vision live at BMSIT&amp;M.</p></div><small>ROUND 2</small></article></div></section>
      <section className="faq" id="faqs"><h2>FAQs</h2><div>{faq.map(([q,a],i)=><div className="faq-row" key={q}><button onClick={()=>setOpen(open===i?-1:i)} aria-expanded={open===i}>{q}<span>{open===i?'−':'+'}</span></button>{open===i&&<p>{a}</p>}</div>)}</div></section>
    </main><footer><b>VENTUREX</b><span>AN E-CELL BMSIT&amp;M EVENT</span><a href="#top">BACK TO TOP ↑</a></footer>
  </div>;
}
