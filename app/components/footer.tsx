import { MapPin, Phone, Mail } from "lucide-react";
import Link from "next/link";
import { site } from "@/lib/site";
import { Reveal } from "./motion";

export function Footer() {
  return (
    <footer className="relative overflow-hidden bg-blue text-white/80">
      <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-20">
        <Reveal>
          <div className="grid gap-12 sm:grid-cols-2 lg:grid-cols-4">
            <div className="lg:col-span-2">
              <img
                src="/brand/vinecliff-logo-white.svg"
                alt="Vine Cliff Vineyard"
                width={432}
                height={216}
                className="-ml-4 h-auto w-56"
              />
              <p className="mt-1 eyebrow text-white/80">Vineyards · Est. 1850</p>
              <p className="mt-6 max-w-sm text-pretty text-sm leading-relaxed text-white/70">
                {site.tagline}. A short drive from Chautauqua, SUNY Fredonia and Dunkirk.
              </p>
            </div>

            <div>
              <h3 className="eyebrow text-white/70">Visit</h3>
              <a
                href={site.mapUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 flex items-start gap-3 text-sm leading-relaxed transition-colors hover:text-white"
              >
                <MapPin className="mt-0.5 size-4 shrink-0 text-green" />
                <span>
                  {site.address.line1}
                  <br />
                  {site.address.city}, {site.address.region} {site.address.postalCode}
                </span>
              </a>
            </div>

            <div>
              <h3 className="eyebrow text-white/70">Enquire</h3>
              <div className="mt-4 space-y-3 text-sm">
                <a
                  href={site.phoneHref}
                  className="flex items-center gap-3 transition-colors hover:text-white"
                >
                  <Phone className="size-4 shrink-0 text-green" />
                  {site.phone}
                </a>
                <a
                  href={`mailto:${site.email}`}
                  className="flex items-center gap-3 transition-colors hover:text-white"
                >
                  <Mail className="size-4 shrink-0 text-green" />
                  {site.email}
                </a>
              </div>
            </div>
          </div>
        </Reveal>

        <div className="mt-16 flex flex-col gap-4 border-t border-white/10 pt-8 text-xs text-white/70 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Vine Cliff Vineyards. All rights reserved.</p>
          <nav aria-label="Legal" className="flex gap-4">
            <Link href="/terms" className="transition-colors hover:text-white">
              Terms
            </Link>
            <Link href="/privacy" className="transition-colors hover:text-white">
              Privacy
            </Link>
          </nav>
          <p className="text-white/70">On the shores of Lake Erie, New York.</p>
        </div>
      </div>
    </footer>
  );
}
