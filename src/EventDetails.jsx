import React from 'react'

const details = [
  {title: 'When & where', value: '30 December 2026', text: '9:00 AM – 4:00 PM IST', note: 'BMSIT&M · Yelahanka, Bengaluru'},
  {title: 'Who can join', value: 'Solo Builders and Teams of 1-4', text: 'Students from accredited colleges across India.', note: 'Cross-college teams · All domains'},
  {title: 'How it works', value: 'Online to live', text: 'Submit your pitch and demo video. Shortlisted teams pitch to investors in person.', note: 'Free online round'},
]

export default function EventDetails() {
  return <div className="about-details" aria-label="Event details">
    {details.map(({title, value, text, note}) => <article className="about-detail" key={title}>
      <div className="about-detail-top"><h3>{title}</h3></div>
      <div className="about-detail-body"><strong>{value}</strong><p>{text}</p></div>
      <p className="about-detail-note">{note}</p>
    </article>)}
  </div>
}
