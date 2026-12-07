import React, {useEffect, useRef} from 'react';
import teamData from './data/teamData.json';

const GROUPS = [
  ['Co ordinators', '01', 'Coordinators'],
  ['tech_domain', '02', 'Tech Domain'],
  ['design_domain', '03', 'Design Domain'],
  ['media_marketing', '04', 'Media & Marketing'],
  ['events_ops', '05', 'Events & Operations'],
  ['corporate_relations', '06', 'Corporate Relations'],
  ['content_team', '07', 'Content'],
];

function Portrait({person, eager}) {
  const filename = person.image.split('/').pop();
  const directImage = filename === 'gagan.jpeg';
  const hasStyle = person.imagePosition || person.imageFit || person.imageScale || person.imageFilter;
  const style = hasStyle
    ? {
        objectPosition: person.imagePosition,
        objectFit: person.imageFit,
        transform: person.imageScale ? `scale(${person.imageScale})` : undefined,
        transformOrigin: person.imageScaleOrigin,
        filter: person.imageFilter,
      }
    : undefined;

  return (
    <div className="vx-team-photo">
      <img
        src={directImage ? '/team/gagan.jpeg' : `/team/responsive/${filename}-400.webp`}
        srcSet={directImage ? undefined : `/team/responsive/${filename}-400.webp 400w, /team/responsive/${filename}-800.webp 800w`}
        sizes="(max-width: 600px) 46vw, (max-width: 1000px) 30vw, 22vw"
        alt={person.name}
        loading={eager ? 'eager' : 'lazy'}
        fetchPriority={eager ? 'high' : 'low'}
        decoding="async"
        width="400"
        height="520"
        style={style}
      />
    </div>
  );
}

function SocialLink({href, label, children}) {
  if (!href) return null;
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" aria-label={label}>
      {children}
    </a>
  );
}

export default function TeamPage() {
  const pageRef = useRef(null);

  useEffect(() => {
    const root = pageRef.current;
    if (!root || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const cards = root.querySelectorAll('.vx-team-card');
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      },
      {threshold: 0.01, rootMargin: '0px 0px 120px 0px'}
    );
    root.classList.add('vx-team-motion');
    cards.forEach((c) => io.observe(c));
    return () => io.disconnect();
  }, []);

  return (
    <main id="top" ref={pageRef} className="vx-team-page">
      <section className="vx-team-hero">
        <div className="vx-team-hero-top">
          <div className="tag">E-CELL BMSIT&amp;M</div>
          <h1>MEET THE TEAM</h1>
        </div>
      </section>

      <div className="vx-team-groups">
        {GROUPS.map(([key, num, label], groupIdx) => {
          const members = teamData[key] || [];
          const sectionId = `team-${key.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
          return (
            <section className="vx-team-section" id={sectionId} key={key} aria-labelledby={`${sectionId}-title`}>
              <div className="vx-team-section-head">
                <h2 id={`${sectionId}-title`}>{label}</h2>
              </div>
              <div className="vx-team-grid">
                {members.map((person, idx) => (
                  <article
                    className="vx-team-card"
                    key={person.name}
                    style={{'--team-delay': `${(idx % 4) * 55}ms`}}
                  >
                    <Portrait person={person} eager={groupIdx === 0} />
                    <div className="vx-team-meta">
                      <span className="vx-team-role">{person.position}</span>
                      <h3>{person.name}</h3>
                      <div className="vx-team-socials">
                        <SocialLink href={person.socials?.instagram} label={`${person.name} on Instagram`}>
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                            <rect x="3" y="3" width="18" height="18" rx="4" />
                            <circle cx="12" cy="12" r="4" />
                            <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
                          </svg>
                        </SocialLink>
                        <SocialLink href={person.socials?.linkedin} label={`${person.name} on LinkedIn`}>
                          <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                            <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.35V9h3.414v1.561h.049c.476-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286ZM5.337 7.433a2.062 2.062 0 1 1 0-4.124 2.062 2.062 0 0 1 0 4.124Zm1.782 13.019H3.555V9h3.564v11.452ZM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0Z" />
                          </svg>
                        </SocialLink>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </main>
  );
}
