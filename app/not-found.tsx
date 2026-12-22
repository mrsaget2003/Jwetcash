import Link from "next/link";
import { SiteShell } from "@/components/site-shell";

export default function NotFound() {
  return (
    <SiteShell>
      <section aria-labelledby="not-found-title" className="empty-state">
        <span className="error-code">404</span>
        <h1 id="not-found-title">Pa jwenn paj la</h1>
        <p>Adrès sa a poko gen paj.</p>
        <Link className="button button-quiet" href="/">Retounen akèy</Link>
      </section>
    </SiteShell>
  );
}
