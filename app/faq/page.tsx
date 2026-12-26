import type { Metadata } from 'next';
import { FaqView } from '@/components/jc/faq';
import { Tx } from '@/components/jc/tx';

export const metadata: Metadata = {
  title: 'Questions fréquentes — JwètCash',
  description: 'Compte, dépôt et retrait MonCash / NatCash, paris, cash-out et jeux rapides : les réponses aux questions des joueurs.'
};

export default function Faq() {
  return (
    <>
      <header className="page-head faq-head"><h1><Tx s="Kesyon yo poze souvan" /></h1></header>
      <FaqView />
    </>
  );
}
