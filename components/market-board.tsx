"use client";

import { useMemo, useState } from "react";
import { IconX } from "@tabler/icons-react";
import type { MarketEvent } from "@/lib/demo-data";

type Pick = {
  id: string;
  eventId: string;
  eventName: string;
  league: string;
  label: string;
  odds: number;
};

const numberFormat = new Intl.NumberFormat("fr-FR", {
  maximumFractionDigits: 2,
});

export function MarketBoard({ events }: { events: MarketEvent[] }) {
  const [sport, setSport] = useState("Tout");
  const [picks, setPicks] = useState<Pick[]>([]);
  const [stake, setStake] = useState("0");
  const [notice, setNotice] = useState("");

  const sports = ["Tout", ...new Set(events.map((event) => event.sport))];
  const visibleEvents =
    sport === "Tout" ? events : events.filter((event) => event.sport === sport);
  const selectedIds = new Set(picks.map((pick) => pick.id));
  const combinedOdds = useMemo(
    () => picks.reduce((total, pick) => total * pick.odds, 1),
    [picks],
  );
  const stakeAmount = Number(stake.replace(",", ".")) || 0;
  const possibleReturn = picks.length ? stakeAmount * combinedOdds : 0;

  function togglePick(event: MarketEvent, label: string, rawOdds: string) {
    const id = `${event.id}-${label}`;
    const value = Number(rawOdds.replace(",", "."));
    if (!Number.isFinite(value) || value <= 1) return;
    setNotice("");
    setPicks((current) => {
      if (current.some((pick) => pick.id === id)) {
        return current.filter((pick) => pick.id !== id);
      }
      return [
        ...current.filter((pick) => pick.eventId !== event.id),
        {
          id,
          eventId: event.id,
          eventName: `${event.home} – ${event.away}`,
          league: event.league,
          label,
          odds: value,
        },
      ];
    });
  }

  function clearPicks() {
    setPicks([]);
    setNotice("");
  }

  return (
    <div className="market-layout">
      <div className="market-main">
        <div className="market-toolbar">
          <div aria-label="Filtrer les sports" className="sport-filter" role="group">
            {sports.map((item) => (
              <button
                aria-pressed={sport === item}
                className={`filter-chip${sport === item ? " is-active" : ""}`}
                key={item}
                onClick={() => setSport(item)}
                type="button"
              >
                {item}
              </button>
            ))}
          </div>
          <p className="market-note">Kòt ak koupon demonstrasyon sèlman; pa gen paryaj reyèl.</p>
        </div>

        <div className="event-list">
          {visibleEvents.map((event) => {
            const outcomes = [
              ["1", event.odds[0]],
              ["X", event.odds[1]],
              ["2", event.odds[2]],
            ] as const;

            return (
              <article className="event-card" key={event.id}>
                <div className="event-meta">
                  <span className="event-league">{event.league}</span>
                  <time className="event-time" dateTime={event.startsAt}>{event.startsAt}</time>
                </div>
                <div className="event-teams">
                  {[event.home, event.away].map((team) => (
                    <div className="event-team" key={team}>
                      <span>{team}</span>
                    </div>
                  ))}
                </div>
                <div className="event-outcomes">
                  <span className="event-market-label">Rezilta</span>
                  <div className="odds-row">
                    {outcomes.map(([label, value]) => {
                      const id = `${event.id}-${label}`;
                      const disabled = value === "—";
                      return (
                        <button
                          aria-label={`${event.home} oswa ${event.away}, rezilta ${label}, kòt ${value}`}
                          aria-pressed={selectedIds.has(id)}
                          className={`odd-button${selectedIds.has(id) ? " is-selected" : ""}`}
                          disabled={disabled}
                          key={label}
                          onClick={() => togglePick(event, label, value)}
                          type="button"
                        >
                          <small>{label}</small>
                          <strong>{value}</strong>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </article>
            );
          })}
          {visibleEvents.length === 0 && (
            <div className="empty-events">
              <b>Pa gen match nan kategori sa a.</b>
              <span>Chwazi yon lòt espò.</span>
            </div>
          )}
        </div>
      </div>

      <aside aria-label="Koupon paryaj demonstrasyon" className="bet-slip">
        <div className="slip-header">
          <div className="slip-heading">
            <h2>Koupon</h2>
            <span className="slip-count" aria-label={`${picks.length} seleksyon`}>
              {picks.length}
            </span>
          </div>
          {picks.length > 0 && (
            <button className="slip-clear" onClick={clearPicks} type="button">
              Efase tout
            </button>
          )}
        </div>

        {picks.length === 0 ? (
          <div className="slip-empty">
            <b>Koupon an vid</b>
            <span>Chwazi yon kòt pou ajoute premye seleksyon an.</span>
          </div>
        ) : (
          <div aria-live="polite" className="slip-items">
            {picks.map((pick) => (
              <div className="slip-item" key={pick.id}>
                <small>{pick.league}</small>
                <b>{pick.eventName}</b>
                <strong>{pick.label} · {numberFormat.format(pick.odds)}</strong>
                <button
                  aria-label={`Retire ${pick.eventName}`}
                  className="slip-remove"
                  onClick={() => setPicks((current) => current.filter((item) => item.id !== pick.id))}
                  type="button"
                >
                  <IconX aria-hidden="true" size={14} />
                </button>
              </div>
            ))}
          </div>
        )}

        <div className="slip-body">
          <label className="slip-stake-label" htmlFor="demo-stake">Miz ou</label>
          <div className="slip-stake-wrap">
            <input
              id="demo-stake"
              inputMode="decimal"
              min="0"
              onChange={(event) => setStake(event.target.value)}
              placeholder="0"
              type="number"
              value={stake}
            />
            <span>G</span>
          </div>
          <div className="slip-summary">
            <span>Kòt total</span>
            <strong>{picks.length ? numberFormat.format(combinedOdds) : "—"}</strong>
          </div>
          <div className="slip-summary">
            <span>Retou posib*</span>
            <strong className="potential-win">{numberFormat.format(possibleReturn)} G</strong>
          </div>
          <button
            className="slip-submit"
            disabled={picks.length === 0 || stakeAmount <= 0}
            onClick={() => setNotice("Mòd demonstrasyon sèlman — pa gen tranzaksyon reyèl.")}
            type="button"
          >
            Soumèt koupon demonstrasyon an
          </button>
          <p className="slip-note">* Kòt demonstrasyon. Pa gen paryaj reyèl ki voye.</p>
          {notice && <p aria-live="polite" className="notice">{notice}</p>}
        </div>
      </aside>
    </div>
  );
}
