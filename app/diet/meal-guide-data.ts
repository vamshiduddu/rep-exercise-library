import type { MealSlot, Unit } from './diet-data';

export type GuideGroup = 'Breakfast' | 'Main meals' | 'Salads';
export type GuideIngredient = { name: string; unit?: Unit };
export type MealStarter = { name:string; slot:MealSlot; ingredients:GuideIngredient[]; logIngredients?:GuideIngredient[] };
export type GuideMeal = MealStarter & {
  id: string; telugu?: string; group: GuideGroup;
  time: string; label: string; summary: string;
  steps: string[]; tip: string; color: 'green' | 'gold' | 'red' | 'violet';
};
export const guideMeals: GuideMeal[] = [
  {
    id:'pesarattu', name:'Pesarattu with ginger chutney', telugu:'పెసరట్టు', group:'Breakfast', slot:'Breakfast',
    time:'15 min after soaking', label:'MOONG DAL', color:'green',
    summary:'A crisp whole-moong dosa with ginger, cumin, and a little onion.',
    ingredients:[{name:'Whole green moong (dry)'},{name:'Onion'},{name:'Cooking oil',unit:'ml'},{name:'Ginger chutney'}],
    logIngredients:[{name:'Pesarattu (cooked)'},{name:'Ginger chutney'}],
    steps:['Soak whole green moong overnight. Drain and blend it with ginger, cumin, and enough water to spread the batter.','Spread thinly on a hot tawa. Add chopped onion if you like and cook until the edges release.','Serve with ginger chutney or a spoonful of curd.'],
    tip:'Blend one batch of batter, then cook only as many pesarattu as you want that morning.',
  },
  {
    id:'oats', name:'Overnight chocolate oats', telugu:'చాక్లెట్ ఓట్స్', group:'Breakfast', slot:'Breakfast',
    time:'5 min prep + overnight', label:'MAKE AHEAD', color:'violet',
    summary:'Chocolate oats, milk, chia, and peanut butter; add apple or banana in the morning.',
    ingredients:[{name:'Chocolate oats'},{name:'Milk',unit:'ml'},{name:'Chia seeds'},{name:'Peanut butter'},{name:'Fruit'}],
    steps:['Mix oats, milk, chia, and peanut butter in a jar. Cover and refrigerate overnight.','Stir before eating and add chopped fruit. Add a splash of milk if it’s thicker than you like.'],
    tip:'Keep a small jar of mixed seeds nearby so the base takes one scoop instead of several separate steps.',
  },
  {
    id:'idli', name:'Idli with vegetable sambar', telugu:'ఇడ్లీ, సాంబారు', group:'Breakfast', slot:'Breakfast',
    time:'15 min with batter and sambar ready', label:'STEAM & SERVE', color:'gold',
    summary:'Soft idli with a ladle of dal-rich sambar and whichever vegetables you have.',
    ingredients:[{name:'Cooked idli'},{name:'Vegetable sambar'}],
    steps:['Steam idli batter in greased moulds until set.','Warm cooked sambar with vegetables such as drumstick, carrot, pumpkin, or beans. Serve alongside.'],
    tip:'Measure sambar separately in the log so you can reuse the idli entry on a different day.',
  },
  {
    id:'pappu', name:'Tomato pappu, rice & kura', telugu:'టమాటా పప్పు, అన్నం, కూర', group:'Main meals', slot:'Lunch',
    time:'15 min with dal cooked', label:'EVERYDAY LUNCH', color:'gold',
    summary:'Tomato toor dal, rice, and a dry vegetable curry such as beans or cabbage.',
    ingredients:[{name:'Tomato pappu (cooked)'},{name:'Rice (cooked)'},{name:'Vegetable kura'},{name:'Plain curd'}],
    steps:['Simmer cooked toor dal with tomatoes until soft. Mash lightly and finish with mustard seeds and curry leaves if you like.','Serve alongside cooked rice and a vegetable kura. Curd is optional.'],
    tip:'Cook plain dal first. Turn one batch into tomato pappu, palakura pappu, or sambar on different days.',
  },
  {
    id:'chicken', name:'Kodi kura, rice & cucumber', telugu:'కోడి కూర, అన్నం', group:'Main meals', slot:'Dinner',
    time:'30–35 min', label:'CHICKEN OPTION', color:'red',
    summary:'A simple Andhra-style onion-tomato chicken curry with rice and a fresh cucumber side.',
    ingredients:[{name:'Chicken curry (cooked)'},{name:'Rice (cooked)'},{name:'Cucumber'}],
    steps:['Cook onion, ginger-garlic, tomatoes, and spices into a base. Add chicken and simmer until fully cooked.','Serve with cooked rice and cucumber dressed with lemon and coriander.'],
    tip:'Make the onion-tomato base once; use part for kodi kura and part for guddu kura.',
  },
  {
    id:'egg', name:'Guddu kura & chapati', telugu:'గుడ్డు కూర, చపాతీ', group:'Main meals', slot:'Dinner',
    time:'20 min with eggs boiled', label:'EGG OPTION', color:'red',
    summary:'Boiled eggs in a quick tomato-onion curry with chapati and a vegetable side.',
    ingredients:[{name:'Egg curry (cooked)'},{name:'Chapati'},{name:'Vegetable side'}],
    steps:['Simmer peeled boiled eggs in an onion-tomato base with turmeric, chilli, and coriander to taste.','Serve with chapati and a quick vegetable side.'],
    tip:'For a meat-free swap without eggs, use cooked chickpeas in the same base.',
  },
  {
    id:'chana', name:'Lemon chana crunch salad', telugu:'సెనగల సలాడ్', group:'Salads', slot:'Snack',
    time:'10 min with chana cooked', label:'PACKABLE', color:'green',
    summary:'Cooked chickpeas, cucumber, tomato, onion, lemon, and a handful of coriander.',
    ingredients:[{name:'Chickpeas (cooked)'},{name:'Cucumber'},{name:'Tomato'},{name:'Onion'},{name:'Lemon juice',unit:'ml'}],
    steps:['Drain cooked chickpeas, then toss with diced cucumber, tomato, and onion.','Finish with lemon, coriander, and roasted cumin just before eating.'],
    tip:'Pack the lemon separately so everything stays crisp. Skip onion if the salad is sitting in your lunch bag.',
  },
  {
    id:'curd-salad', name:'Cucumber curd salad', telugu:'కీరా పెరుగు', group:'Salads', slot:'Snack',
    time:'5 min', label:'NO STOVE', color:'violet',
    summary:'Cold cucumber, curd, roasted cumin, and a squeeze of lemon if needed.',
    ingredients:[{name:'Cucumber'},{name:'Plain curd'},{name:'Roasted cumin'},{name:'Lemon juice',unit:'ml'}],
    steps:['Dice cucumber and dab off excess water. Whisk the curd with roasted cumin.','Fold in the cucumber just before serving. Add coriander or mint if you have it.'],
    tip:'Choose thick curd or strain it briefly when you want the salad to hold together for a packed meal.',
  },
];

export const rotations = [
  { name:'Day 1', note:'The everyday Telugu plate', meals:['pesarattu','pappu','egg','curd-salad'] },
  { name:'Day 2', note:'Make breakfast the night before', meals:['oats','chicken','pappu','chana'] },
  { name:'Day 3', note:'Use the dal and curry base again', meals:['idli','pappu','chicken','curd-salad'] },
] as const;
export const prepTips = [
  {name:'One dal, a few meals', text:'Cook plain toor dal first. Split it for tomato pappu, greens, or sambar so lunch doesn’t feel like the same meal every time.'},
  {name:'Build crunch, then dress', text:'Mix a crunchy vegetable, cooked chana, and herbs. Add lemon or curd right before eating. Keep packed salads chilled.'},
  {name:'Prep the slow parts first', text:'Soak moong or mix the oats the night before. Keep a chopped or cooked component ready so breakfast or dinner is mostly assembly.'},
  {name:'Keep one flexible curry base', text:'Cook onion and tomato together without committing to a dish. Use it with boiled eggs, cooked chana, or chicken on different days.'},
] as const;
