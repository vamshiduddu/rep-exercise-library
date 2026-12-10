import type { Metadata } from 'next';
import { Routines } from './routines';
import styles from './routines.module.css';

export const metadata: Metadata = { title: 'Routines' };

export default function RoutinesPage() {
  return <main className={'shell ' + styles.shell} id="main"><Routines /></main>;
}
