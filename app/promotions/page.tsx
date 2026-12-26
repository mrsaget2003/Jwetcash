import { Tx } from '@/components/jc/tx';
import type { Metadata } from 'next';
import { PromosView } from '@/components/jc/promos';
import { SlipColumn } from '@/components/jc/slip';

export const metadata: Metadata = {
  title: 'Promotions — JwètCash',
  description: 'Bonus sur le premier dépôt du jour, pari gratuit sur les 8 grands championnats et bonus combiné jusqu\'à 20 %.'
};

export default function Promotions() {
  return (
    <>
      <header className="page-head"><h1><Tx s="Pwomosyon" /></h1></header>
      <PromosView />
      <SlipColumn dock />
    </>
  );
}
