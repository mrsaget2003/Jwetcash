'use client';
/* JwètCash — Carte promotion (accueil, page Pwomosyon, vue « Bonis yo » du compte). */
import Link from 'next/link';
import { useState } from 'react';
import { LIMITS, jcImg } from '@/lib/jc/core';
import { k } from '@/lib/jc/i18n';
import type { Promo } from '@/lib/jc/data';
import { OpenBtn } from './shell';

/** Texte du bonus multiple tiré de l'échelle en vigueur (réglée depuis l'admin). */
function ladderCopy() {
  const l = LIMITS.BONUS_LADDER, top = l[l.length - 1];
  const steps = l.map((x, i) => i === 0 ? k('{n} seleksyon : +{p} %', { n: x.n, p: x.p })
    : i === l.length - 1 ? k('{n} ak plis : +{p} %', { n: x.n, p: x.p }) : `${x.n} : +${x.p} %`).join(' · ');
  return { title: k('Jiska {p} % bonis sou koupon miltip', { p: top?.p ?? 0 }),
           desc: steps + '. ' + k('Chak kòt dwe {o} oswa plis.', { o: LIMITS.MIN_ODD.toFixed(2) }) };
}

export function PromoCard({ p, onNav, h = 'h4', btn = 'btn btn-accent btn-sm' }:
  { p: Promo; onNav?: () => void; h?: 'h3' | 'h4'; btn?: string }) {
  const H = h;
  const [broken, setBroken] = useState(false);
  const img = p.img && !broken;
  const txt = p.id === 'miltip' ? ladderCopy() : { title: k(p.title), desc: k(p.desc) };
  return (
    <article className={'promo ' + (img ? 'has-img' : 'no-art')}>
      {img && (
        <div className="promo-art">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={jcImg(p.img)} alt="" width={1920} height={1080} loading="lazy" decoding="async" onError={() => setBroken(true)} />
        </div>
      )}
      <div className="promo-body"><span className="badge badge-accent">{k(p.badge)}</span>
        <H>{txt.title}</H><p>{txt.desc}</p>
        {p.act === 'sports'
          ? <Link className={btn} href="/sports" onClick={onNav}>{k(p.cta)}</Link>
          : <OpenBtn id="mDeposit" className={btn}>{k(p.cta)}</OpenBtn>}
      </div>
    </article>
  );
}
