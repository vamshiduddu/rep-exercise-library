const gymVisualRoot = 'https://raw.githubusercontent.com/hasaneyldrm/exercises-dataset/main/';

type Visual = { src: string; credit: string };
export const curatedAnimations: Readonly<Record<string, Visual>> = {
  'rl-seated-dumbbell-open-close': {
    src: '/exercise-media/seated-dumbbell-open-close.gif',
    credit: 'Rep Library · illustrated movement',
  },
  'rl-incline-cross-body-climber': {
    src: 'https://yourfitpt.com/wp-content/uploads/sites/14486/2024/03/mountain-climbers.gif',
    credit: '© Fit PT',
  },
};

export function exerciseAnimation(move?: { id: string; gif_url?: string }): Visual | null {
  if (!move) return null;
  if (Object.hasOwn(curatedAnimations, move.id)) return curatedAnimations[move.id];
  return typeof move.gif_url === 'string' && /^videos\/[A-Za-z0-9_-]+\.gif$/.test(move.gif_url)
    ? { src: gymVisualRoot + move.gif_url, credit: '© Gym Visual' }
    : null;
}
