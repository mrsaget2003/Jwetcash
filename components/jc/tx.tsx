'use client';
/* Texte traduit pour les pages serveur : <h1><Tx s="Espò" /></h1> (la langue vit dans le navigateur). */
import { k } from '@/lib/jc/i18n';
import { useJC } from './ui';

export function Tx({ s }: { s: string }) {
  useJC();
  return <>{k(s)}</>;
}
