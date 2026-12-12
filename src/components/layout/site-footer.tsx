import Link from "next/link";
import { footerLinkGroups } from "@/lib/config/footer-links";
import Identity from "../ui/identity";

export function SiteFooter() {
  return (
    <footer className="mt-6 bg-inverse pt-14 pb-8 text-ink-inverse">
      <div className="container">
        <div className="grid gap-10 min-[860px]:grid-cols-[2fr_1fr_1fr]">
          <div>
            <Link href="/" className="inline-block">
              <Identity tone="highlight" />
            </Link>
            <p className="mt-3 max-w-80 text-[15px] text-ink-inverse-muted">
              Etalase digital bagi seniman, sanggar, dan kreator lokal. Kenali, lalu sapa langsung.
            </p>
          </div>

          {footerLinkGroups.map(({ title, links }) => (
            <div key={title}>
              <p className="font-mono text-xs tracking-[0.05em] text-highlight uppercase">
                {title}
              </p>
              <div className="mt-3 space-y-2">
                {links.map((link) => {
                  const Component = link.external ? "a" : Link;
                  return (
                    <Component
                      key={link.label}
                      href={link.href}
                      className="block text-[15px] text-ink-inverse-muted transition hover:text-highlight"
                      {...(link.external
                        ? {
                            target: "_blank",
                            rel: "noopener noreferrer",
                          }
                        : {})}
                    >
                      {link.label}
                    </Component>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-10 border-t border-ink-inverse/20 pt-5 text-sm text-ink-inverse-muted">
          &copy; 2026 Arkon. Dibuat untuk menjaga karya lokal tetap terlihat.
        </div>
      </div>
    </footer>
  );
}
