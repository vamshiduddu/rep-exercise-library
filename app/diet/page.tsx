import { DietModule } from './diet-module';
import './diet.css';
import './meal-guide.css';
import './quick-snacks.css';

export const metadata = { title:'Diet', description:'Log meals in your browser and browse Telugu-inspired meals, quick snack picks, and easy prep ideas.' };

export default function Diet() { return <DietModule />; }
