import Link from "next/link";
import { IconArrowRight } from "@tabler/icons-react";
import { demoEvents, gameCards, siteSections, type SiteSection } from "@/lib/demo-data";
import { GameCatalog } from "@/components/home-page";
import { MarketBoard } from "@/components/market-board";
import { SiteShell } from "@/components/site-shell";

export function SectionPage({ section }: { section: SiteSection }) {
  const page = siteSections[section];

  return (
    <SiteShell>
      <div className="page-heading">
        <div>
          <h1>{page.title}</h1>
          {page.subtitle && <p>{page.subtitle}</p>}
        </div>
      </div>

      {section === "sports" && (
        <section aria-label="Match de démonstration" className="section-block-first">
          <MarketBoard events={demoEvents} />
        </section>
      )}

      {section === "live" && (
        <section aria-labelledby="live-empty-title" className="empty-state">
          <h2 id="live-empty-title">Flux an dirèk poko konekte</h2>
          <p>Done ak kòt an dirèk ap parèt lè founisè a konekte.</p>
          <Link className="button button-quiet" href="/sports">
            Gade match demonstrasyon yo <IconArrowRight aria-hidden="true" size={16} />
          </Link>
        </section>
      )}

      {(section === "games" || section === "casino") && (
        <section aria-label="Jeux de démonstration" className="section-block-first">
          <GameCatalog games={gameCards.filter((game) => game.section === section)} />
          <p className="catalog-note">
            Pa gen jwèt reyèl ki lanse nan mòd demonstrasyon an.
          </p>
        </section>
      )}

      {section === "promotions" && (
        <section aria-labelledby="promotions-empty-title" className="empty-state section-block-first">
          <h2 id="promotions-empty-title">Pa gen òf pou montre</h2>
          <p>Òf yo ap parèt isit la lè yo fin konfigire.</p>
          <Link className="text-link" href="/games">
            Dekouvri jwèt yo <IconArrowRight aria-hidden="true" size={15} />
          </Link>
        </section>
      )}
    </SiteShell>
  );
}
