'use client';
/* JwètCash — Page Pwomosyon : visuels de public/images/banner (remplaçables sans toucher au code). */
import { PROMOS } from '@/lib/jc/data';
import { k } from '@/lib/jc/i18n';
import { PromoCard } from './promo';
import { useJC } from './ui';

export function PromosView() {
  useJC();
  return (
    <>
      <div className="promo-grid">{PROMOS.map(p => <PromoCard key={p.id} p={p} h="h3" btn="btn btn-accent" />)}</div>
      <p className="note promo-legal"><i className="fa-solid fa-circle-info" />
        <span>{k('Bonis yo rezève pou kont verifye : yon sèl pa moun, pa fwaye ak pa aparèy. Chak òf gen pwòp kondisyon pa li, ki afiche anvan ou aksepte l.')}</span></p>
    </>
  );
}
