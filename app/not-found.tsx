import { Tx } from '@/components/jc/tx';
import type { Metadata } from 'next';
import Link from 'next/link';
import { SlipColumn } from '@/components/jc/slip';
import { EmptyArt } from '@/components/jc/ui';

export const metadata: Metadata = { title: 'Page introuvable — JwètCash' };

export default function NotFound() {
  return (
    <>
      <div className="empty">
        <EmptyArt n="lost" />
        <h1><Tx s="Paj sa a pa egziste" /></h1>
        <p><Tx s="Lyen an ka chanje oswa paj la retire." /></p>
        <Link className="btn btn-accent" href="/"><Tx s="Retounen sou akèy la" /></Link>
      </div>
      <SlipColumn dock />
    </>
  );
}
