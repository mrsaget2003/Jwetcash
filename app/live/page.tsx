import { Tx } from '@/components/jc/tx';
import type { Metadata } from 'next';
import { SportsView } from '@/components/jc/sports';

export const metadata: Metadata = {
  title: 'En direct — JwètCash',
  description: 'Pariez pendant le match : football et tennis de table, cotes mises à jour en direct.'
};

export default function Live() {
  return (
    <>
      <header className="page-head"><h1><Tx s="An dirèk" /></h1></header>
      <SportsView mode="live" />
    </>
  );
}
