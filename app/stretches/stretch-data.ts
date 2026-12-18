export const stretchDetails = [
  { id: 'rl-butterfly-stretch', area: 'Inner thighs and groin', region: 'Lower body' },
  { id: '1576', area: 'Back of the thigh (hamstrings)', region: 'Lower body' },
  { id: '0613', area: 'Front of the thigh (quads)', region: 'Lower body' },
  { id: '1377', area: 'Back of the lower leg (calf)', region: 'Lower body' },
  { id: '1365', area: 'Upper back, between the shoulder blades', region: 'Upper body' },
] as const;

export const stretchMoves = [
  { id: '1576', name: 'Lying hamstring stretch', target: 'hamstrings', equipment: 'mat optional', gif_url: 'videos/1576-sU5BrfP.gif' },
  { id: '0613', name: 'Side-lying quad stretch', target: 'quads', equipment: 'mat optional', gif_url: 'videos/0613-BWnJR72.gif' },
  { id: '1377', name: 'Straight-leg wall calf stretch', target: 'calves', equipment: 'wall', gif_url: 'videos/1377-m0tCHqc.gif' },
  { id: '1365', name: 'Standing upper-back reach', target: 'upper back', equipment: 'body weight', gif_url: 'videos/1365-GSDioYu.gif' },
];

export const stretchGuides = {
  '1576': {
    title: 'PureGym · Lying hamstring stretch',
    url: 'https://www.youtube.com/watch?v=5P3E8Pec_L8',
    cues: ['Lie on your back and raise one leg. Support it with your hands behind the thigh.', 'Draw it toward you just until you feel a gentle stretch behind the thigh.'],
    avoid: 'Pulling through pain or forcing the knee straight.',
  },
  '0613': {
    title: 'NHS inform · Side-lying quad stretch',
    url: 'https://www.youtube.com/watch?v=599Tvr-JrBc',
    cues: ['Lie on your side and gently draw the top heel toward your buttocks.', 'Keep your hips stacked and your top knee pointing roughly the same way as the bottom knee.'],
    avoid: 'Arching your lower back to pull the heel farther.',
  },
  '1377': {
    title: 'NHS Plymouth Physiotherapy · Calf stretch',
    url: 'https://www.youtube.com/watch?v=1-TNX177_RU',
    cues: ['Place both hands on the wall and step one foot back, toes facing forward.', 'Bend the front knee and keep the back leg straight with its heel down.'],
    avoid: 'Letting the back heel lift or the foot turn outward.',
  },
  '1365': {
    title: 'Joanna Soh · Standing upper-back stretch',
    url: 'https://www.youtube.com/watch?v=Cus9IRgnvcY',
    cues: ['Clasp your hands in front of you and gently reach forward.', 'Let your shoulder blades move apart and keep your neck relaxed.'],
    avoid: 'Jerking forward or forcing a stretch that causes pain.',
  },
};
