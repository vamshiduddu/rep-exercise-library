// Anatomy categories are intentionally coarser than individual muscle heads.
export const muscleLabels = {
  chest: 'Chest', 'front-delts': 'Front delts', 'side-delts': 'Side delts', 'rear-delts': 'Rear delts',
  biceps: 'Biceps', triceps: 'Triceps', forearms: 'Forearms', traps: 'Traps',
  'upper-back': 'Upper back', lats: 'Lats', 'lower-back': 'Lower back', abs: 'Abs', obliques: 'Obliques',
  glutes: 'Glutes', abductors: 'Outer hips', adductors: 'Inner thighs', quads: 'Quads',
  hamstrings: 'Hamstrings', calves: 'Calves', shins: 'Shins', neck: 'Neck', serratus: 'Serratus anterior', spine: 'Spine / back', 'hip-flexors': 'Hip flexors',
} as const;

export type Muscle = keyof typeof muscleLabels;
type Profile = { primary: readonly Muscle[]; secondary?: readonly Muscle[] };
type Movement = { id: string; name?: string; target: string; secondaryMuscles?: unknown; secondary_muscles?: unknown };
const shoulders = ['front-delts', 'side-delts', 'rear-delts'] as const;
const targets: Readonly<Record<string, readonly Muscle[]>> = {
  pectorals: ['chest'], chest: ['chest'], delts: shoulders, deltoids: shoulders, shoulders,
  'anterior deltoid': ['front-delts'], 'lateral deltoid': ['side-delts'], 'posterior deltoid': ['rear-delts'],
  'front deltoids': ['front-delts'], 'side deltoids': ['side-delts'], 'rear deltoids': ['rear-delts'],
  biceps: ['biceps'], triceps: ['triceps'], forearms: ['forearms'], forearm: ['forearms'],
  traps: ['traps'], trapezius: ['traps'], back: ['upper-back', 'lats'], 'upper back': ['upper-back'],
  'lower back': ['lower-back'], 'erector spinae': ['lower-back'], lats: ['lats'], latissimus: ['lats'], 'latissimus dorsi': ['lats'],
  rhomboids: ['upper-back'], abs: ['abs'], abdominals: ['abs'], core: ['abs', 'obliques'], obliques: ['obliques'],
  glutes: ['glutes'], gluteal: ['glutes'], abductors: ['abductors'], adductors: ['adductors'],
  quads: ['quads'], quadriceps: ['quads'], hamstrings: ['hamstrings'], calves: ['calves'], soleus: ['calves'],
  spine: ['spine'], 'serratus anterior': ['serratus'], 'hip flexors': ['hip-flexors'], 'upper chest': ['chest'],
  'lower abs': ['abs'], 'inner thighs': ['adductors'], groin: ['adductors'], 'wrist flexors': ['forearms'],
  'wrist extensors': ['forearms'], sternocleidomastoid: ['neck'], 'grip muscles': ['forearms'],
  gastrocnemius: ['calves'], shins: ['shins'], 'tibialis anterior': ['shins'], neck: ['neck'], 'levator scapulae': ['neck', 'traps'],
};

const chestPress: Profile = { primary: ['chest'], secondary: ['front-delts', 'triceps'] };
const row: Profile = { primary: ['upper-back', 'lats'], secondary: ['rear-delts', 'biceps'] };
const pulldown: Profile = { primary: ['lats'], secondary: ['upper-back', 'biceps'] };
const curl: Profile = { primary: ['biceps'], secondary: ['forearms'] };
const facePull: Profile = { primary: ['rear-delts', 'upper-back'], secondary: ['traps'] };
const frontRaise: Profile = { primary: ['front-delts'] };
const exact: Record<string, Profile> = {
  'rl-seated-dumbbell-open-close': { primary: ['abs', 'hip-flexors'], secondary: ['obliques', 'adductors', 'abductors'] },
  '0687': { primary: ['obliques', 'abs'], secondary: ['hip-flexors'] },
  'rl-incline-cross-body-climber': { primary: ['abs', 'obliques'], secondary: ['hip-flexors', 'front-delts', 'triceps'] },
  'rl-lying-alternating-knee-raise': { primary: ['hip-flexors'], secondary: ['abs', 'obliques', 'adductors'] },
  'rl-military-press': { primary: ['front-delts', 'side-delts'], secondary: ['triceps'] },
  '2137': { primary: ['front-delts', 'side-delts'], secondary: ['triceps'] },
  'rl-upright-row': { primary: ['side-delts', 'traps'], secondary: ['biceps'] },
  'rl-db-hip-thrust': { primary: ['glutes'], secondary: ['hamstrings'] },
  'rl-tibialis-raise': { primary: ['calves'] }, // Stable legacy ID: now seated calf raise.
  'personal-0': row,
  'personal-4': curl, 'personal-6': curl, '0294': curl, '0285': curl, '0313': curl, '0868': curl, '0070': curl,
  '0602': { primary: ['rear-delts'], secondary: ['upper-back'] },
  '0334': { primary: ['side-delts'] },
  '0405': { primary: ['front-delts', 'side-delts'], secondary: ['triceps'] },
  '0310': frontRaise, '0041': frontRaise,
  '0025': chestPress, '0047': chestPress, '0314': chestPress, '0289': chestPress,
  '0198': pulldown, '0150': pulldown, '0017': pulldown,
  '0292': row, '0180': row, '0239': row, '3200': row,
  'seated-rope-face-pull': facePull,
};

const own = <T,>(record: Readonly<Record<string, T>>, key: string) => Object.prototype.hasOwnProperty.call(record, key) ? record[key] : undefined;
const normalize = (value: string) => value.trim().toLowerCase().replace(/[-_]+/g, ' ');

export function getMuscleProfile(move: Movement) {
  const target = normalize(move.target);
  const cardio = ['cardiovascular system', 'cardio', 'aerobic'].includes(target);
  const stretch = move.id === 'rl-butterfly-stretch' || /\bstretch\b/i.test(move.name ?? '');
  const curated = own(exact, move.id);
  const primary = cardio ? [] : curated?.primary ?? own(targets, target) ?? [];
  const supplied = move.secondaryMuscles ?? move.secondary_muscles;
  const fromCatalog = Array.isArray(supplied)
    ? supplied.flatMap(value => typeof value === 'string' ? own(targets, normalize(value)) ?? [] : [])
    : [];
  const secondary = cardio ? [] : [...new Set(curated?.secondary ?? fromCatalog)].filter(muscle => !primary.includes(muscle));
  return { primary, secondary, cardio, stretch };
}
