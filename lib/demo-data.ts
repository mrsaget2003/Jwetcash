export type MarketEvent = {
  id: string;
  sport: "Football" | "Basket" | "Tennis";
  league: string;
  startsAt: string;
  home: string;
  away: string;
  odds: [string, string, string];
};

export type GameCard = {
  title: string;
  categoryLabel: string;
  section: "games" | "casino";
  href: string;
};

export const demoEvents: MarketEvent[] = [
  {
    id: "match-01",
    sport: "Football",
    league: "Ligue des champions",
    startsAt: "20:45",
    home: "Paris SG",
    away: "Real Madrid",
    odds: ["2,35", "3,20", "2,80"],
  },
  {
    id: "match-02",
    sport: "Football",
    league: "Premier League",
    startsAt: "21:00",
    home: "Arsenal",
    away: "Liverpool",
    odds: ["2,10", "3,40", "3,25"],
  },
  {
    id: "match-03",
    sport: "Basket",
    league: "NBA",
    startsAt: "22:30",
    home: "Boston",
    away: "Miami",
    odds: ["1,72", "—", "2,05"],
  },
  {
    id: "match-04",
    sport: "Tennis",
    league: "ATP",
    startsAt: "23:00",
    home: "A. Rinderknech",
    away: "F. Tiafoe",
    odds: ["2,45", "—", "1,52"],
  },
];

export const gameCards: GameCard[] = [
  { title: "Avyatè", categoryLabel: "Jwèt rapid", section: "games", href: "/games" },
  { title: "Roulette", categoryLabel: "Kazino an dirèk", section: "casino", href: "/casino" },
  { title: "Mega Fruits", categoryLabel: "Machin a jwèt", section: "casino", href: "/casino" },
];

export const siteSections = {
  sports: {
    title: "Espò",
    subtitle: "",
  },
  live: {
    title: "An dirèk",
    subtitle: "",
  },
  games: {
    title: "Jwèt rapid",
    subtitle: "",
  },
  casino: {
    title: "Kazino",
    subtitle: "",
  },
  promotions: {
    title: "Pwomosyon",
    subtitle: "",
  },
} as const;

export type SiteSection = keyof typeof siteSections;
