import React, {useState} from 'react';
import './style.css';
import RetroComputer from './RetroComputer.jsx';
import AsciiTentacles from './AsciiTentacles.jsx';
import VentureCards from './VentureCards.jsx';
import EventDetails from './EventDetails.jsx';

const faq = [
  ['Who is eligible to participate?', 'Students enrolled in accredited higher education institutions across India are eligible.'],
  ['Is there an entry fee?', 'Round 1 (online video submission) is free. Teams shortlisted for the Round 2 offline finale pay an administrative confirmation fee that covers venue access, food, connectivity, and kits. The amount has not yet been confirmed.'],
  ['What are the team size parameters?', 'Teams must comprise 3 to 4 members. Cross-college and inter-departmental team compositions are permitted.'],
  ['Is there a specific domain or track for startups?', 'No. VentureX follows an Open Innovation approach, so startups from any domain or industry are welcome to participate.'],
];

export default function App() {
  const [open, setOpen] = useState(-1);
  return <div className="page">
    <header><a className="logo" href="#top">VENTURE<span>X</span><small>BY E-CELL BMSIT&amp;M</small></a><nav><a href="#about">ABOUT</a><a href="#why">WHY PARTICIPATE</a><a href="#timeline">TIMELINE</a><a href="#faqs">FAQs</a></nav></header>
    <main id="top">
      <section className="hero"><div className="hero-main"><div className="title-block"><div className="tag">E-CELL BMSIT&amp;M PRESENTS</div><div className="big-title"><span>VENTURE</span><b>X</b><div className="arrow">↘</div></div></div><div className="hero-text"><p>A national stage for student founders to pitch their ventures directly to investors.</p><a className="black action" href="#about">EXPLORE EVENT <span>↗</span></a></div></div><div className="hero-bottom"><div className="visual reference-computer"><RetroComputer/></div><div className="facts" aria-label="Event at a glance"><div className="fact-row fact-date"><span className="fact-line">30 DEC 2026</span><span className="fact-line">WEDNESDAY</span></div><div className="fact-row fact-location"><span className="fact-line">BMSIT&amp;M</span><span className="fact-line">BENGALURU</span></div><div className="fact-row fact-format"><span className="fact-line">EVENT FORMAT</span><span className="fact-value">ONLINE → LIVE</span></div></div></div></section>
      <section className="about-section" id="about" aria-labelledby="about-title"><div className="about-panel"><div className="about-content"><h2 id="about-title">ABOUT<br/>VENTUREX</h2><p>VentureX brings promising startups and investors together. Submit your pitch online, then take your venture to the stage for a live investor presentation.</p></div><div className="about-art"><AsciiTentacles/></div></div><EventDetails/></section>
      <section className="why-section" id="why" aria-labelledby="why-title"><div className="why-heading"><h2 id="why-title">WHY<br/>PARTICIPATE?</h2><p>Show the people who can help move your venture forward what you are building and why it matters.</p></div><VentureCards variant="mini"/></section>
      <section className="timeline-section" id="timeline" aria-labelledby="timeline-title"><div className="section-head"><h2 id="timeline-title">EVENT<br/>TIMELINE</h2><p>30 DECEMBER 2026<br/>9:00 AM — 4:00 PM IST<br/>BMSIT&amp;M, YELAHANKA, BENGALURU</p></div><div className="timeline-list"><article><span>01</span><div><h3>Submit online</h3><p>Share your startup pitch and video demonstration for evaluation.</p></div><small>ROUND 1</small></article><article><span>02</span><div><h3>Get shortlisted</h3><p>Selected teams are invited to present in person.</p></div><small>SELECTION</small></article><article><span>03</span><div><h3>Pitch to investors</h3><p>Present your product, business model, and vision live at BMSIT&amp;M.</p></div><small>ROUND 2</small></article></div></section>
      <section className="faq" id="faqs"><h2>FREQUENTLY<br/>ASKED<br/>QUESTIONS</h2><div className="faq-list">{faq.map(([q,a],i)=><div className="faq-row" key={q}><button onClick={()=>setOpen(open===i?-1:i)} aria-expanded={open===i} aria-controls={`faq-answer-${i}`}><span>{q}</span><span className="faq-chevron" aria-hidden="true">{open===i?'⌃':'⌄'}</span></button>{open===i&&<p id={`faq-answer-${i}`}><b>A.</b> {a}</p>}</div>)}</div></section>
    </main><footer className="site-footer"><div className="footer-computer" aria-hidden="true"><RetroComputer/></div><div className="footer-column footer-brand"><h2>VENTUREX</h2><p>A national stage for student founders to pitch their ventures to investors.</p><small>BY E-CELL BMSIT&amp;M</small></div><nav className="footer-column footer-links" aria-label="Footer"><h3>EXPLORE</h3><a href="#about">About VentureX</a><a href="#why">Why participate</a><a href="#timeline">Event timeline</a><a href="#faqs">FAQs</a></nav><div className="footer-column footer-event"><h3>LOCATION</h3><p>BMS Institute of Technology &amp; Management<br/>Yelahanka, Bengaluru</p><a href="https://maps.google.com/?q=BMS+Institute+of+Technology+and+Management+Yelahanka+Bengaluru" target="_blank" rel="noreferrer">View campus ↗</a></div></footer>
  </div>;
}
