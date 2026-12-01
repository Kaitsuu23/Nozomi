import { getLetterList } from '@/lib/api';
import LetterPageClient from './LetterPageClient';

interface Props {
  params: Promise<{ letter: string }>;
}

export default async function LetterPage({ params }: Props) {
  const { letter } = await params;
  const letters = await getLetterList().catch(() => [] as { label: string; slug: string }[]);
  return <LetterPageClient letter={letter} letters={letters} />;
}
