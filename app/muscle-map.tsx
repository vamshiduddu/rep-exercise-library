import { useId } from 'react';
import { getMuscleProfile, muscleLabels, type Muscle } from './exercise-muscles';

type Tone = 'primary' | 'secondary' | 'rest';
type View = 'front' | 'back';
type Shape = readonly [muscle: Muscle, path: string];

// Original, simplified anatomy. Each side is mirrored from one path per region.
const shared: readonly Shape[] = [
  ['forearms', 'M24 100 Q16 110 13 129 L11 140 L17 143 Q27 129 30 109 L29 101Z'],
];
const front: readonly Shape[] = [
  ['neck', 'M55 35 L63 40 L63 50 L58 46 L51 43Z'],
  ['front-delts', 'M42 48 Q30 49 27 61 L30 75 Q37 73 42 65 L46 53Z'],
  ['side-delts', 'M29 60 Q24 66 25 75 L25 78 L31 74Z'],
  ['chest', 'M47 52 Q56 49 63 54 L63 71 Q55 78 42 72 L40 68Z'],
  ['biceps', 'M28 77 Q37 75 38 69 Q43 82 35 97 L29 101 L25 97Z'],
  ['abs', 'M51 77 Q57 76 63 74 L63 129 Q55 124 53 111Z'],
  ['serratus', 'M41 71 L42 74 L48 76 L48 81 L45 84 L47 88 L43 91 L41 89Z'],
  ['obliques', 'M44 77 L49 79 Q49 101 53 117 L47 125 Q38 113 40 104Z'],
  ['abductors', 'M43 119 L49 129 Q45 137 44 158 L39 165 Q34 145 43 119Z'],
  ['hip-flexors', 'M50 121 L55 126 L61 136 L57 140 L50 133 L47 129Z'],
  ['adductors', 'M59 138 L63 149 Q59 171 55 185 L51 165Z'],
  ['quads', 'M49 133 Q55 137 57 144 L51 166 Q55 182 51 194 Q46 200 41 196 Q35 180 42 162Z'],
  ['shins', 'M44 209 Q49 207 49 217 L47 244 L48 259 L43 259 L40 238 Q39 221 44 209Z'],
  ['calves', 'M42 212 Q38 218 37 228 L40 245 L40 260 L43 260 L40 238 Q39 223 42 212Z'],
];
const back: readonly Shape[] = [
  ['neck', 'M55 34 L63 38 L63 45 L55 43Z'],
  ['traps', 'M55 44 L63 46 L63 91 L56 82 L49 64 L42 50Z'],
  ['rear-delts', 'M41 51 Q32 50 28 59 L28 69 L36 75 L46 62Z'],
  ['side-delts', 'M28 60 Q24 66 25 76 L30 77 L33 72 L28 69Z'],
  ['upper-back', 'M47 63 L55 83 L61 93 L54 96 L42 81 L37 75Z'],
  ['lats', 'M38 76 Q48 86 54 98 L55 111 L49 119 L42 111 L39 95Z'],
  ['lower-back', 'M56 99 L63 94 L63 128 L53 130 L50 122Z'],
  ['triceps', 'M31 78 L38 73 Q43 80 35 100 L27 100 L25 94Z'],
  ['spine', 'M62 48 L63 48 L63 127 L60 124 L60 97 L61 77Z'],
  ['abductors', 'M43 117 L50 124 L44 143 L38 151 Q35 138 43 117Z'],
  ['glutes', 'M52 126 L63 130 L63 146 Q57 159 45 151 L42 146Z'],
  ['hamstrings', 'M44 154 Q54 162 61 152 L57 173 L50 194 L45 199 L41 194 Q38 172 44 154Z'],
  ['calves', 'M41 207 Q50 204 51 220 Q51 231 47 240 L46 259 L43 259 L41 242 Q34 226 41 207Z'],
];

const halfOutline = 'M63 39 L55 34 L54 42 L39 48 Q28 50 25 62 Q21 69 22 78 L20 97 Q13 111 10 136 L6 145 L4 155 Q6 161 10 157 L14 150 L15 157 Q18 160 20 154 L21 141 Q29 123 32 109 Q39 101 41 82 Q44 94 40 108 Q33 124 35 150 Q34 171 38 184 L40 202 Q35 217 35 228 L38 248 L38 262 L31 272 Q29 278 36 279 L46 279 Q51 278 51 272 L50 262 Q53 235 54 221 L52 205 Q59 186 60 166 L63 153Z';

function BodyRegion({ muscle, path, tone }: { muscle: Muscle; path: string; tone: Tone }) {
  return <g data-muscle={muscle} data-tone={tone} className={'muscleRegion tone-' + tone}>
    <title>{muscleLabels[muscle]}</title>
    <path d={path} /><path d={path} transform="translate(126 0) scale(-1 1)" />
  </g>;
}

function BodyFigure({ view, tones }: { view: View; tones: ReadonlyMap<Muscle, Tone> }) {
  return <figure className="muscleFigure">
    <svg viewBox="0 0 126 285" aria-hidden="true" focusable="false">
      <g className="muscleOutline">
        <path d={halfOutline} /><path d={halfOutline} transform="translate(126 0) scale(-1 1)" />
        <path d="M51 20 Q51 6 63 5 Q75 6 75 20 L74 28 Q72 39 63 41 Q54 39 52 28Z"/>
      </g>
      {[...shared, ...(view === 'front' ? front : back)].map(([muscle, path]) =>
        <BodyRegion key={muscle} muscle={muscle} path={path} tone={tones.get(muscle) ?? 'rest'} />
      )}
      {view === 'front' ? <path className="muscleDetail" d="M57 24h3m6 0h3m-9 9h6" /> : null}
    </svg>
    <figcaption>{view === 'front' ? 'Front' : 'Back'}</figcaption>
  </figure>;
}

function MuscleLegend({ title, tone, muscles }: { title: string; tone: Tone; muscles: readonly Muscle[] }) {
  return <div className="muscleKey">
    <dt><span className={'muscleSwatch tone-' + tone} aria-hidden="true" />{title}</dt>
    <dd>{muscles.map(muscle => muscleLabels[muscle]).join(', ')}</dd>
  </div>;
}

export function MuscleMap({ move }: { move: Parameters<typeof getMuscleProfile>[0] }) {
  const headingId = useId();
  const { primary, secondary, cardio, stretch } = getMuscleProfile(move);
  const tones = new Map<Muscle, Tone>();
  for (const muscle of secondary) tones.set(muscle, 'secondary');
  for (const muscle of primary) tones.set(muscle, 'primary');
  const mapped = tones.size > 0;
  const spine = primary.includes('spine');

  return <section className="musclePanel" aria-labelledby={headingId}>
    <div className="muscleIntro">
      <p className="muscleKicker">BODY MAP</p>
      <h3 id={headingId}>{stretch ? 'Where you stretch' : spine ? 'Target areas' : 'Muscles worked'}</h3>
      {mapped ? <dl className="muscleLegend">
        {primary.length ? <MuscleLegend title={stretch ? 'Stretched area' : spine ? 'Main area' : 'Main muscles'} tone="primary" muscles={primary} /> : null}
        {secondary.length ? <MuscleLegend title="Assisting muscles" tone="secondary" muscles={secondary} /> : null}
      </dl> : <p className="muscleSummary">{cardio
        ? 'Cardio trains your heart and lungs. This movement isn’t mapped to one main muscle.'
        : 'No verified muscle map is available for this movement yet.'}</p>}
    </div>
    {mapped ? <div className="muscleFigures"><BodyFigure view="front" tones={tones} /><BodyFigure view="back" tones={tones} /></div> : null}
  </section>;
}
