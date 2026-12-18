import type { Metadata } from 'next';
import Library from '../library';

export const metadata: Metadata = {
  title: 'Stretches',
  description: 'Find a stretch by body area, with visual demos and simple form cues.',
};

export default function StretchesPage() {
  return <Library stretchOnly />;
}
