"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  IconActivity,
  IconBallFootball,
  IconCards,
  IconDeviceGamepad2,
  IconGift,
  IconHome2,
} from "@tabler/icons-react";
import type { ReactNode } from "react";

const primaryLinks = [
  { href: "/", label: "Akèy", mobileLabel: "Akèy", Icon: IconHome2 },
  { href: "/sports", label: "Espò", mobileLabel: "Espò", Icon: IconBallFootball },
  { href: "/live", label: "An dirèk", mobileLabel: "Dirèk", Icon: IconActivity },
  { href: "/games", label: "Jwèt rapid", mobileLabel: "Jwèt", Icon: IconDeviceGamepad2 },
  { href: "/casino", label: "Kazino", mobileLabel: "Kazino", Icon: IconCards },
  { href: "/promotions", label: "Pwomosyon", mobileLabel: "Òf", Icon: IconGift },
];

function isActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname.startsWith(href);
}

export function SiteShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="app-frame">
      <header className="topbar">
        <Link aria-label="JwetCash, akèy" className="brand" href="/">
          <Image
            src="/_logo/JPG/full-logo-accent.svg"
            alt=""
            width={220}
            height={78}
            priority
          />
        </Link>

        <div className="topbar-actions">
          <span className="demo-status">
            <span aria-hidden="true" className="status-dot" />
            Mòd demonstrasyon
          </span>
          <button className="button button-quiet button-login" type="button">
            Konekte
          </button>
          <button className="button button-accent button-register" type="button">
            Enskri
          </button>
        </div>
      </header>

      <nav aria-label="Navigasyon prensipal" className="main-nav">
        {primaryLinks.map(({ href, label, Icon }) => (
          <Link
            aria-current={isActive(pathname, href) ? "page" : undefined}
            className={`main-nav-link${isActive(pathname, href) ? " is-active" : ""}`}
            href={href}
            key={href}
          >
            <Icon aria-hidden="true" size={18} stroke={1.7} />
            {label}
          </Link>
        ))}
      </nav>

      <div className="app-content">
        <main className="main-content">
          {children}
          <footer className="site-footer">
            <p><span className="age-mark">18+</span> Jwe yon fason responsab.</p>
          </footer>
        </main>
      </div>

      <nav aria-label="Navigasyon mobil" className="mobile-nav">
        {primaryLinks.map(({ href, mobileLabel, label, Icon }) => (
          <Link
            aria-label={label}
            aria-current={isActive(pathname, href) ? "page" : undefined}
            className={`mobile-nav-link${isActive(pathname, href) ? " is-active" : ""}`}
            href={href}
            key={href}
          >
            <Icon aria-hidden="true" size={18} stroke={1.7} />
            <span>{mobileLabel}</span>
          </Link>
        ))}
      </nav>
    </div>
  );
}
