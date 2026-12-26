import { Tx } from '@/components/jc/tx';
import type { Metadata } from 'next';
import { GamesView } from '@/components/jc/games';

export const metadata: Metadata = {
  title: 'Jeux rapides — Avyatè, Min Dyaman, Dè Rapid | JwètCash',
  description: 'Jeux rapides JwètCash : Avyatè, Min Dyaman et Dè Rapid. Résultat en quelques secondes.'
};

export default function Games() {
  return (
    <>
      <header className="page-head"><h1><Tx s="Jwèt rapid" /></h1></header>
      <GamesView />
    </>
  );
}
