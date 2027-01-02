import { useEffect, useId, useRef, useState, type CSSProperties } from 'react';

/** How long one celebration lasts; the dz-party animations in globals.css fit inside it. */
const PARTY_MS = 1700;

/** His silhouette: an egg, wide at the bottom. */
const BODY = 'M340,108 C434,108 482,178 486,292 C490,408 432,466 340,466 C248,466 190,408 194,292 C198,178 246,108 340,108 Z';

/** The feathers thrown when he celebrates: where each lands (SVG units from his chest), its turn and colour. */
const FEATHERS: [x: number, y: number, turn: number, colour: string][] = [
  [-190, -150, -200, '#2CC495'], [-150, -235, 160, '#F6B73C'], [-95, -285, -120, '#3AA6E6'], [-35, -300, 220, '#E2782F'],
  [35, -295, -180, '#7C6BE8'], [95, -280, 140, '#2CC495'], [150, -230, -220, '#3AA6E6'], [190, -145, 180, '#F6B73C'],
  [-205, -60, 120, '#7C6BE8'], [205, -55, -140, '#E2782F'],
];

/**
 * Danfe, the Himalayan monal, as moving parts from crest to feet. He always breathes, blinks and looks towards the pointer; `hello` waves,
 * `talking` moves the beak and points at the bubble, and `happy` makes him jump
 * and throw feathers, again each time `cue` changes. `proud` keeps his eyes smiling,
 * and `face` shows only his head, for round frames. Keyframes: globals.css, "Danfe".
 */
export default function Danfe({ hello = false, happy = false, talking = false, proud = false, face = false, cue = '', className = '' }: {
  hello?: boolean;
  happy?: boolean;
  talking?: boolean;
  proud?: boolean;
  face?: boolean;
  cue?: string;
  className?: string;
}) {
  const id = useId().replace(/[^a-zA-Z0-9-]/g, '');
  const svg = useRef<SVGSVGElement>(null);
  const partyTimer = useRef(0);
  const [party, setParty] = useState(false);

  // A celebration runs to its end even when the next question comes sooner, so he never snaps out of a jump.
  useEffect(() => {
    if (!happy) return;
    setParty(true);
    svg.current?.getAnimations?.({ subtree: true }).forEach(animation => {
      if ((animation as CSSAnimation).animationName?.startsWith('dz-party')) animation.currentTime = 0;
    });
    window.clearTimeout(partyTimer.current);
    partyTimer.current = window.setTimeout(() => setParty(false), PARTY_MS);
  }, [happy, cue]);
  useEffect(() => () => window.clearTimeout(partyTimer.current), []);

  // His eyes follow the pointer or finger, then drift back. Set on the element: no render per move.
  useEffect(() => {
    let rest = 0;
    const look = (x: number, y: number) => {
      svg.current?.style.setProperty('--gaze-x', x.toFixed(2));
      svg.current?.style.setProperty('--gaze-y', y.toFixed(2));
    };
    const onPointer = (event: PointerEvent) => {
      const box = svg.current?.getBoundingClientRect();
      if (!box) return;
      const dx = event.clientX - (box.left + box.width / 2);
      const dy = event.clientY - (box.top + box.height * 0.4);
      const far = Math.max(Math.hypot(dx, dy), 120);
      look(dx / far, dy / far);
      window.clearTimeout(rest);
      rest = window.setTimeout(() => look(0, 0), 2500);
    };
    window.addEventListener('pointermove', onPointer);
    window.addEventListener('pointerdown', onPointer);
    return () => {
      window.clearTimeout(rest);
      window.removeEventListener('pointermove', onPointer);
      window.removeEventListener('pointerdown', onPointer);
    };
  }, []);

  const fill = (name: string) => `url(#${id}-${name})`;

  const eye = (cx: number, pupil: number) => (
    <g clipPath={fill(`eye-${cx}`)}>
      <circle cx={cx} cy={200} r={36} fill="#FFFFFF" />
      <g className="dz-gaze">
        <g className="dz-glance">
          <circle cx={pupil} cy={202} r={22} fill="#1B1F3B" />
          <circle cx={pupil + 8} cy={193} r={7.5} fill="#FFFFFF" />
          <circle cx={pupil - 8} cy={211} r={3.6} fill="#FFFFFF" opacity={0.8} />
        </g>
      </g>
      <g className="dz-lid">
        <rect x={cx - 38} y={162} width={76} height={76} fill="#17AE88" />
        <path d={`M${cx - 38},236 h76`} stroke="#0C8268" strokeWidth={5} />
      </g>
    </g>
  );

  // One wing at rest, drawn for his left side of the picture and mirrored for the other.
  const wing = (
    <>
      <path d="M232,288 C190,300 166,356 180,410 C184,425 201,425 206,412 C210,428 229,427 234,412 C239,422 252,417 254,402 C260,358 256,312 232,288 Z" fill={fill('wing')} />
      <path d="M212,328 C200,350 196,372 199,392 M232,332 C224,354 222,374 225,394" fill="none" stroke="#8CCBFF" strokeWidth={5} strokeLinecap="round" opacity={0.75} />
    </>
  );

  return (
    <svg
      ref={svg}
      viewBox={face ? '180 5 320 320' : '150 -30 380 570'}
      aria-hidden
      className={`danfe-rig ${className}`}
      data-hello={hello || undefined}
      data-talking={talking || undefined}
      data-party={party || undefined}
      data-proud={proud || undefined}
      data-face={face || undefined}
    >
      <defs>
        {[
          { name: 'head', from: '#37DDB0', to: '#0F9C7C' },
          { name: 'collar', from: '#FFB25E', to: '#F0702A' },
          { name: 'body', from: '#7A63F5', to: '#4430B8' },
          { name: 'belly', from: '#B9C0FF', to: '#8A8CF5' },
          { name: 'wing', from: '#4DB2FF', to: '#2A5FE0' },
          { name: 'plume', from: '#5CE6D0', to: '#1FA58A' },
          { name: 'beak', from: '#FFD564', to: '#FFAE2B' },
        ].map(({ name, from, to }) => (
          <linearGradient key={name} id={`${id}-${name}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={from} />
            <stop offset="1" stopColor={to} />
          </linearGradient>
        ))}
        <clipPath id={`${id}-shape`}>
          <path d={BODY} />
        </clipPath>
        {[295, 385].map(cx => (
          <clipPath key={cx} id={`${id}-eye-${cx}`}>
            <circle cx={cx} cy={200} r={36} />
          </clipPath>
        ))}
      </defs>

      <ellipse className="dz-shadow" cx={340} cy={518} rx={96} ry={13} fill="currentColor" opacity={0.12} />

      {party && FEATHERS.map(([x, y, turn, colour]) => (
        <path
          key={x}
          className="dz-feather"
          d="M340,268 C352,278 352,296 340,308 C328,296 328,278 340,268 Z"
          fill={colour}
          style={{ '--x': `${x}px`, '--y': `${y}px`, '--turn': `${turn}deg` } as CSSProperties}
        />
      ))}

      <g className="dz-jump">
        <g className="dz-squash">
          <g className="dz-tail">
            <ellipse cx={196} cy={452} rx={19} ry={50} transform="rotate(100 196 452)" fill="#D9601F" />
            <ellipse cx={192} cy={432} rx={19} ry={52} transform="rotate(118 192 432)" fill="#F27C2E" />
            <ellipse cx={198} cy={412} rx={18} ry={50} transform="rotate(136 198 412)" fill="#FFA04D" />
          </g>

          {[298, 382].map(cx => (
            <g key={cx} className="dz-leg" fill="#FFB02E">
              <rect x={cx - 11} y={452} width={22} height={40} rx={11} />
              <circle cx={cx - 17} cy={503} r={11.5} />
              <circle cx={cx + 17} cy={503} r={11.5} />
              <ellipse cx={cx} cy={500} rx={16} ry={15.5} fill="#FFC04A" />
            </g>
          ))}

          <g className="dz-lean">
            <g className="dz-sway">
              {/* The crest: each plume swings a moment after the last. */}
              <g className="dz-face">
                {[
                  { x: 308, y: 66, turn: -26 },
                  { x: 340, y: 48, turn: 0 },
                  { x: 372, y: 66, turn: 26 },
                ].map(({ x, y, turn }) => (
                  <g key={x} className="dz-plume">
                    <path d={`M340,128 Q${(340 + x) / 2},${y + 40} ${x},${y}`} fill="none" stroke="#12906F" strokeWidth={7} strokeLinecap="round" />
                    <path
                      d={`M${x},${y - 30} C${x + 19},${y - 14} ${x + 17},${y + 14} ${x},${y + 14} C${x - 17},${y + 14} ${x - 19},${y - 14} ${x},${y - 30} Z`}
                      transform={`rotate(${turn} ${x} ${y})`}
                      fill={fill('plume')}
                    />
                  </g>
                ))}
              </g>

              <path d={BODY} fill={fill('body')} />
              <g clipPath={fill('shape')}>
                <ellipse cx={340} cy={410} rx={98} ry={98} fill={fill('belly')} />
                <path
                  d="M296,366 q11,11 22,0 M362,366 q11,11 22,0 M329,394 q11,11 22,0 M296,422 q11,11 22,0 M362,422 q11,11 22,0"
                  fill="none" stroke="#FFFFFF" strokeWidth={5} strokeLinecap="round" opacity={0.55}
                />
                <path d="M180,238 Q340,346 500,238 L500,100 L180,100 Z" fill={fill('collar')} />
                <path d="M180,212 Q340,320 500,212 L500,100 L180,100 Z" fill={fill('head')} />
                {/* Light from the upper left, shade on the lower right. */}
                <path d="M486,180 C500,330 470,440 350,470 L500,480 Z" fill="#1B1464" opacity={0.14} />
                <ellipse cx={268} cy={146} rx={34} ry={13} transform="rotate(-38 268 146)" fill="#FFFFFF" opacity={0.35} />
              </g>

              <g className="dz-face">
                <path d="M340,168 C322,140 240,138 240,202 C240,262 318,262 340,232 C362,262 440,262 440,202 C440,138 358,140 340,168 Z" fill="#58C8FF" />
                <ellipse className="dz-blush" cx={250} cy={252} rx={17} ry={10} fill="#FF8FA8" />
                <ellipse className="dz-blush" cx={430} cy={252} rx={17} ry={10} fill="#FF8FA8" />
                <g className="dz-open">
                  {eye(295, 301)}
                  {eye(385, 379)}
                </g>
                <path className="dz-smile" d="M267,212 Q295,172 323,212 M357,212 Q385,172 413,212" fill="none" stroke="#1B1F3B" strokeWidth={11} strokeLinecap="round" />
                <path className="dz-brow" d="M272,142 Q288,131 304,137 M376,137 Q392,131 408,142" fill="none" stroke="#0A6B55" strokeWidth={8} strokeLinecap="round" />
                <g className="dz-beak">
                  <g className="dz-jaw">
                    <path d="M322,236 L358,236 C358,254 350,266 340,266 C330,266 322,254 322,236 Z" fill="#F0921C" />
                    <path d="M326,234 L354,234 C354,248 348,257 340,257 C332,257 326,248 326,234 Z" fill="#7A1F3D" />
                    <ellipse cx={340} cy={252} rx={8} ry={4.5} fill="#FF7D93" />
                  </g>
                  <path d="M340,212 C354,212 366,224 364,233 C362,243 350,250 340,250 C330,250 318,243 316,233 C314,224 326,212 340,212 Z" fill={fill('beak')} />
                  <ellipse cx={332} cy={222} rx={8} ry={3.6} transform="rotate(-18 332 222)" fill="#FFFFFF" opacity={0.6} />
                </g>
              </g>

              <g className="dz-wing-left">
                <g className="dz-flap">{wing}</g>
              </g>
              <g className="dz-wing-right">
                <g className="dz-flap">
                  <g transform="translate(680 0) scale(-1 1)">{wing}</g>
                </g>
              </g>
            </g>
          </g>
        </g>
      </g>
    </svg>
  );
}
