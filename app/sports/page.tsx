import { Tx } from '@/components/jc/tx';
import type { Metadata } from 'next';
import { SportsView } from '@/components/jc/sports';

export const metadata: Metadata = {
  title: 'Sports — Football et tennis de table | JwètCash',
  description: 'Pariez sur le football et le tennis de table : résultat, total de buts, handicap, score exact et statistiques. Coupon combiné avec bonus jusqu\'à 20 %.'
};

export default function Sports() {
  return (
    <>
      <header className="page-head"><h1><Tx s="Espò" /></h1></header>
      <SportsView mode="pre" />
    </>
  );
}
