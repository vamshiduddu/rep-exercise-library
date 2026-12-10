import type { MealStarter } from './meal-guide-data';

type StoreItem = { store:'Blinkit'|'Instamart'; name:string; url:string };
export type QuickSnack = MealStarter & {
  id:string; flavor:'Sweet'|'Savory'; prep:string; tag:string; summary:string;
  tip:string; color:'green'|'gold'|'red'|'violet'; items:StoreItem[];
};
const yogurt: StoreItem={store:'Blinkit',name:'Epigamia Natural Greek Yogurt',url:'https://blinkit.com/prn/epigamia-natural-greek-yogurt/prid/98706'};
const banana: StoreItem={store:'Blinkit',name:'Yellaki Banana',url:'https://blinkit.com/prn/yellaki-banana-elaichi-keli/prid/88275'};
const cucumber: StoreItem={store:'Blinkit',name:'Green Cucumber (Kheera)',url:'https://blinkit.com/prn/cucumber/prid/10088'};

export const quickSnacks: QuickSnack[] = [
  {
    id:'yogurt-banana',name:'Plain Greek yogurt + banana',slot:'Snack',flavor:'Sweet',prep:'2 min',tag:'FRIDGE PICK',color:'violet',
    summary:'Slice a small banana into plain Greek yogurt. Cinnamon is optional; the fruit already sweetens it.',
    tip:'Look for “Natural” or “Plain” on the tub. Check the ingredients if you want to avoid added sugar.',
    ingredients:[{name:'Plain Greek yogurt'},{name:'Banana (peeled)'}],
    items:[yogurt,{store:'Instamart',name:'Epigamia Greek Yogurt – Natural',url:'https://www.swiggy.com/stores/instamart/item/BJWSVHK579'},banana],
  },
  {
    id:'rice-cake-pb',name:'Rice cake + peanut butter',slot:'Snack',flavor:'Sweet',prep:'1 min',tag:'PANTRY PICK',color:'gold',
    summary:'Spread unsweetened peanut butter on a plain brown-rice cake. Add banana slices if you want it sweeter.',
    tip:'Log the rice cake and the spread separately if you want the entry to reflect how much you used.',
    ingredients:[{name:'Plain rice cake'},{name:'Unsweetened peanut butter'}],
    items:[{store:'Blinkit',name:'Pintola Wholegrain Brown Rice Cake',url:'https://blinkit.com/prn/pintola-wholegrain-brown-rice-cake/prid/443299'},{store:'Blinkit',name:'Pintola Unsweetened Peanut Butter',url:'https://blinkit.com/prn/pintola-all-natural-creamy-peanut-butter-unsweetened-350-g/prid/425546'}],
  },
  {
    id:'bhuna-chana',name:'Bhuna chana',slot:'Snack',flavor:'Savory',prep:'Ready to eat',tag:'NO PREP',color:'green',
    summary:'Plain roasted chana is a crunchy snack to keep at your desk. For a quick chaat, add chopped onion and lemon right before eating.',
    tip:'Look for whole roasted chana, not raw chana dal. Check the salt on seasoned packs.',
    ingredients:[{name:'Roasted chana'}],
    items:[{store:'Blinkit',name:'Whole Farm Premium Bhuna Chana',url:'https://blinkit.com/prn/whole-farm-bhuna-chana-premium/prid/525556'}],
  },
  {
    id:'cucumber-curd',name:'Cucumber, curd + jeera',slot:'Snack',flavor:'Savory',prep:'5 min',tag:'TELUGU KITCHEN',color:'green',
    summary:'Dice cucumber into plain curd and add roasted cumin. Coriander or curry leaves can change the flavor without a new recipe.',
    tip:'Keep the cucumber and curd separate until you eat if you prefer a crisp texture.',
    ingredients:[{name:'Cucumber'},{name:'Plain curd'},{name:'Roasted cumin'}],
    items:[{store:'Blinkit',name:'Heritage Total Cup Curd',url:'https://blinkit.com/prn/heritage-total-cup-curd/prid/734522'},cucumber],
  },
  {
    id:'boiled-eggs',name:'Boiled egg + cucumber',slot:'Snack',flavor:'Savory',prep:'3 min with eggs boiled',tag:'PREP AHEAD',color:'red',
    summary:'Slice a hard-boiled egg and cucumber. Finish with pepper and lemon for a quick savory plate.',
    tip:'The grocery link is for raw eggs. Boil them ahead, refrigerate them, and slice when you’re ready to eat.',
    ingredients:[{name:'Hard-boiled egg (peeled)'},{name:'Cucumber'}],
    items:[{store:'Blinkit',name:'Table White Eggs',url:'https://blinkit.com/prn/table-white-white-eggs-6-pieces/prid/487729'},cucumber],
  },
];
