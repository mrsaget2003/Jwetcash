'use client';
/* ==========================================================================
   JwètCash — FAQ : recherche, puis quatre groupes (Compte, Argent, Paris, Jeux).
   Une question s'écrit comme le joueur la pose ; la réponse tient en trois
   phrases et nomme les boutons comme à l'écran. Les montants viennent des
   réglages (LIMITS, SETTINGS) : le tableau de bord admin les change ici aussi.
   Un délai inconnu s'affiche « à définir », jamais une valeur inventée.
   ========================================================================== */
import { useState } from 'react';
import type { ReactNode } from 'react';
import { LIMITS } from '@/lib/jc/core';
import { GAMES } from '@/lib/jc/data';
import { k, t } from '@/lib/jc/i18n';
import { SETTINGS, depositMethods, withdrawMethods } from '@/lib/jc/settings';
import { WALLET as W } from '@/lib/jc/wallet';
import { OpenBtn } from './shell';
import { EmptyArt, Ic, useJC } from './ui';

type QA = { q: string; a: string };
type Group = { id: string; title: string; icon: string; items: QA[] };

const TBD = '\u0000';
const or = (xs: string[]) => xs.join(' / ');

function groups(): Group[] {
  const dep = or(depositMethods().map(m => m.name));
  const wd = or(withdrawMethods().map(m => m.name));
  const fee = SETTINGS.deposit.feePct ? k('frè {p} %', { p: SETTINGS.deposit.feePct }) : k('san frè');
  const top = LIMITS.BONUS_LADDER[LIMITS.BONUS_LADDER.length - 1];
  const first = LIMITS.BONUS_LADDER[0];
  const crash = GAMES.find(g => g.id === 'crash');
  return [
    { id: 'acct', title: k('Kont'), icon: 'fa-user', items: [
      { q: k('Kijan pou m kreye yon kont?'),
        a: k('Touche « {b} », antre nimewo telefòn ou ak yon modpas, epi konfime kòd SMS la. Ou dwe gen 18 an oswa plis.', { b: t('cta.register') }) },
      { q: k('Mwen bliye modpas mwen'),
        a: k('Nan fenèt koneksyon an, touche « Ou bliye modpas ou? » epi kontakte sipò a. Y ap ede w chwazi yon nouvo modpas.') },
      { q: k('Èske m bezwen voye yon pyès idantite?'),
        a: k('Non. Nimewo telefòn ou konfime pa SMS ase pou jwe, depoze ak retire.') },
      { q: k('Kijan pou m mete yon limit sou jwèt mwen?'),
        a: k('Ale nan kont ou, apre sa « {b} ». Ou ka mete yon limit depo, yon limit pèt oswa yon time-out.', { b: t('dr.resp') }) }
    ] },
    { id: 'money', title: k('Lajan'), icon: 'bx bxs-wallet', items: [
      { q: k('Kijan pou m fè yon depo?'),
        a: k('Touche « {b} », chwazi {m}, epi antre montan an. Minimòm {x}, maksimòm {y}, {f}.',
          { b: t('cta.deposit'), m: dep, x: W.fmt(LIMITS.DEP_MIN), y: W.fmt(LIMITS.DEP_MAX), f: fee }) },
      { q: k('Depo mwen pa parèt sou balans mwen'),
        a: (SETTINGS.deposit.auto ? k('Balans ou kredite otomatikman lè peman an konfime.') + ' ' : '')
          + k('Si li pa parèt apre {d}, kontakte sipò a ak nimewo tranzaksyon an.', { d: TBD }) },
      { q: k('Kijan pou m retire lajan?'),
        a: k('Nan kont ou, touche « Retrè », chwazi {m} epi montan an. Minimòm {x}, jiska {y} pa jou.',
          { m: wd, x: W.fmt(LIMITS.WD_MIN), y: W.fmt(LIMITS.WD_DAY_MAX) }) },
      { q: k('Konbyen tan yon retrè pran?'),
        a: k('Delè a : {d}. Ou wè eta chak retrè nan istorik kont ou, epi ou ka anile l toutotan li ap tann.', { d: TBD }) },
      { q: k('Kijan bonis premye depo a mache?'),
        a: k('Premye depo ou fè chak jou bay 10 % an plis, jiska 2 500 G, sou balans bonis ou.') }
    ] },
    { id: 'bets', title: k('Paryaj yo'), icon: 'jc-football', items: [
      { q: k('Kijan pou m mete yon paryaj?'),
        a: k('Touche yon kòt pou mete l nan koupon an, antre mize ou, epi touche « Parye kounye a ». Mize minimòm {x}, maksimòm {y}.',
          { x: W.fmt(LIMITS.SPORT_MIN), y: W.fmt(LIMITS.SPORT_MAX) }) },
      { q: k('Kisa yon paryaj miltip ye?'),
        a: k('Plizyè match sou yon sèl koupon : kòt yo miltipliye, epi tout seleksyon yo dwe genyen. Apati {n} seleksyon (kòt {o} oswa plis), ou jwenn yon bonis jiska +{p} %.',
          { n: first?.n ?? 2, o: LIMITS.MIN_ODD.toFixed(2), p: top?.p ?? 0 }) },
      { q: k('Èske m ka pran gany mwen anvan match la fini?'),
        a: k('Wi. Nan « Paryaj mwen », touche « Kachout » pou resevwa montan ki afiche a kounye a. Kachout la sispann lè mache a fèmen.') },
      { q: k('Èske gen yon gany maksimòm?'),
        a: k('Wi : yon koupon pa ka peye plis pase {m}.', { m: W.fmt(LIMITS.MAX_WIN) }) },
      { q: k('Kisa yon betcode ye?'),
        a: k('Yon kòd ki rechaje yon koupon. Touche « Betcode » nan meni an, antre kòd la, epi seleksyon yo tounen nan koupon ou.') }
    ] },
    { id: 'games', title: k('Jwèt yo'), icon: 'bx bxs-dice-5', items: [
      { q: k('Kijan Avyatè mache?'),
        a: (crash ? k(crash.desc) + ' ' : '') + k('Si avyon an vole ale anvan ou kach, mize a pèdi.') },
      { q: k('Èske rezilta jwèt yo jis?'),
        a: k('Rezilta chak pati kalkile sou sèvè a anvan li kòmanse ; animasyon an montre l sèlman. RTP chak jwèt ekri sou paj li.') },
      { q: k('Konbyen mwen ka mize nan yon jwèt?'),
        a: k('Minimòm {x}, maksimòm {y} pa pati.', { x: W.fmt(LIMITS.GAME_MIN), y: W.fmt(LIMITS.GAME_MAX) }) }
    ] }
  ];
}

const norm = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

/** Réponse : remplace le repère « à définir » par une mention surlignée. */
function Answer({ a }: { a: string }) {
  const parts = a.split(TBD);
  const out: ReactNode[] = [];
  parts.forEach((p, i) => {
    if (i) out.push(<mark key={'m' + i} className="tbd">{k('a defini')}</mark>);
    out.push(p);
  });
  return <p>{out}</p>;
}

export function FaqView() {
  useJC();
  const [q, setQ] = useState('');
  const all = groups();
  const needle = norm(q.trim());
  const shown = all
    .map(g => ({ ...g, items: needle ? g.items.filter(x => norm(x.q + ' ' + x.a.replace(TBD, '')).includes(needle)) : g.items }))
    .filter(g => g.items.length);
  return (
    <div className="faq">
      <label className="searchbar faq-search"><Ic n="fa-magnifying-glass" />
        <input type="search" placeholder={k('Chèche yon kesyon')} aria-label={k('Chèche yon kesyon')} autoComplete="off"
          value={q} onChange={e => setQ(e.target.value)} /></label>

      {shown.length ? shown.map(g => (
        <section key={g.id} className="faq-group" aria-labelledby={'faq-' + g.id}>
          <h2 id={'faq-' + g.id}><Ic n={g.icon} /><span>{g.title}</span></h2>
          <div className="faq-list">
            {g.items.map(x => (
              <details key={x.q} className="faq-item" open={!!needle}>
                <summary><span>{x.q}</span><Ic n="fa-chevron-down faq-caret" /></summary>
                <Answer a={x.a} />
              </details>
            ))}
          </div>
        </section>
      )) : <p className="empty-line"><EmptyArt n="search" small /> {k('Pa gen repons pou « {q} ».', { q: q.trim() })}</p>}

      <div className="faq-help">
        <div><b>{k('Ou pa jwenn repons ou?')}</b>
          <span>{SETTINGS.support.ai
            ? k('Asistans {h} an Kreyòl, an Franse ak an Anglè, ak yon asistan IA.', { h: SETTINGS.support.hours })
            : k('Asistans {h} an Kreyòl, an Franse ak an Anglè.', { h: SETTINGS.support.hours })}</span></div>
        <OpenBtn id="mHelp" className="btn btn-accent">{k('Kontakte sipò a')}</OpenBtn>
      </div>
    </div>
  );
}
