import React, {useId} from 'react';

// Coordinates follow panels 1, 2 and 4 of the supplied reference.
const fan = [-90, -45, 0, 45, 90].map(a =>
  `M 0 130 H 120 C 200 130 240 ${130+a} 335 ${130+a} S 455 ${130+a/2} 540 ${130+a/2} H 625`
);
const wave = [-45, -22.5, 0, 22.5, 45].map(a =>
  `M 0 ${130+a} C 90 ${130+a} 130 85 205 85 C 285 85 340 ${130+a} 415 ${130+a} C 500 ${130+a} 550 85 625 85`
);
const loop = [-105, -72, 72, 105].map(a => {
  const edge = a < 0 ? 33 : -33;
  return `M 0 85 C 95 85 170 ${130+a} 315 ${130+a} C 445 ${130+a} 510 ${130+edge} 625 ${130+edge}`;
});

export default function WhyCardArt({variant}) {
  const id = useId();
  const paths = variant === 'fan' ? fan : variant === 'wave' ? wave : loop;
  // Small, discrete bands reproduce the blue/mint/lime/yellow line accents.
  const bands = [
    [0, '#abdcbf'], [.02, '#2833ce'], [.06, '#89c9bc'],
    [.16, '#89c9bc'], [.17, '#eee6a0'], [.20, '#2632ce'],
    [.35, '#2632ce'], [.36, '#c9df80'], [.40, '#86c8ba'],
    [.52, '#86c8ba'], [.53, '#2632ce'], [.56, '#86c8ba'],
    [.65, '#86c8ba'], [.66, '#eee6a0'], [.69, '#2632ce'],
    [.85, '#2632ce'], [.86, '#c9df80'], [.92, '#86c8ba'], [1, '#86c8ba'],
  ];
  return <svg className={`why-card-design why-card-design--${variant}`} viewBox="0 0 625 260" preserveAspectRatio="none" aria-hidden="true">
    <defs><linearGradient id={id} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="625" y2="0">
      {bands.flatMap(([position,color], i) => [
        i > 0 && <stop key={`${i}-before`} offset={position} stopColor={bands[i-1][1]} />,
        <stop key={i} offset={position} stopColor={color} />,
      ])}
    </linearGradient></defs>
    {paths.map((d,i) => <path key={i} className="why-flow-base" d={d} fill="none" stroke={`url(#${id})`} strokeWidth="1.35" vectorEffect="non-scaling-stroke" />)}
    {paths.map((d,i) => <path key={`p-${i}`} className="why-flow-pulse" d={d} fill="none" stroke="#2833ce" strokeWidth="2.1" strokeLinecap="round" vectorEffect="non-scaling-stroke" />)}
  </svg>;
}
