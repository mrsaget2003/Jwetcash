import Link from "next/link";
import { IconArrowRight } from "@tabler/icons-react";
import { demoEvents, gameCards, type GameCard } from "@/lib/demo-data";
import { MarketBoard } from "@/components/market-board";
import { SiteShell } from "@/components/site-shell";

export function HomePage() {
  return (
    <SiteShell>
      <div className="page-heading">
        <div>
          <h1>Match yo</h1>
          <p>Chwazi yon rezilta pou prepare koupon demonstrasyon an.</p>
        </div>
      </div>

      <section aria-label="Match de démonstration" className="section-block-first">
        <MarketBoard events={demoEvents.slice(0, 3)} />
      </section>

      <section aria-labelledby="games-title" className="section-block">
        <div className="section-heading">
          <div>
            <h2 id="games-title">Dekouvri jwèt yo</h2>
          </div>
          <Link className="text-link" href="/games">
            Tout jwèt yo <IconArrowRight aria-hidden="true" size={15} />
          </Link>
        </div>
        <GameCatalog />
      </section>
    </SiteShell>
  );
}

export function GameCatalog({ games = gameCards }: { games?: readonly GameCard[] }) {
  return (
    <ul className="catalog-list">
      {games.map((game) => (
        <li key={game.title}>
          <Link className="catalog-item" href={game.href}>
            <span>
              <small>{game.categoryLabel}</small>
              <strong>{game.title}</strong>
            </span>
            <span className="catalog-action">
              Gade <IconArrowRight aria-hidden="true" size={15} />
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
