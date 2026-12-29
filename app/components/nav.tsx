"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Phone, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { site } from "@/lib/site";
import { buttonVariants } from "./ui/button";

const links = [
  { href: "/stay", label: "Stay" },
  { href: "/events", label: "Events" },
  { href: "/history", label: "History" },
  { href: "/around-us", label: "Around us" },
];

const bookClass =
  "inline-flex h-11 items-center justify-center rounded-full bg-blue px-6 text-sm font-semibold text-white transition-colors hover:bg-blue-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue focus-visible:ring-offset-2 min-[900px]:h-12 min-[900px]:px-8 min-[900px]:text-base";

export function Nav() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const isCurrent = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-blue-900/10 bg-white">
      <nav className="mx-auto flex h-16 max-w-[1242px] items-center justify-between gap-4 px-6 min-[900px]:h-[4.5rem] min-[900px]:px-8">
        <Link href="/" className="block leading-none text-blue">
          <span className="block font-display text-xl min-[900px]:text-2xl">Vine&nbsp;Cliff</span>
          <span className="mt-1.5 block font-display text-[0.65rem] uppercase tracking-[0.28em] text-stone min-[900px]:text-xs">
            Est. 1850
          </span>
        </Link>

        <div className="hidden items-center gap-9 min-[900px]:flex">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              aria-current={isCurrent(l.href) ? "page" : undefined}
              className={cn(
                "border-b-2 border-transparent pb-0.5 text-base text-blue-900 transition-colors hover:text-blue",
                isCurrent(l.href) && "border-green"
              )}
            >
              {l.label}
            </Link>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <button
            aria-expanded={open}
            onClick={() => setOpen(true)}
            className="inline-flex h-11 items-center rounded-full border border-blue-900/10 bg-white px-5 text-sm font-medium text-blue-900 min-[900px]:hidden"
          >
            Menu
          </button>
          <Link href="/enquire" className={bookClass}>
            Book
          </Link>
        </div>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-0 z-50 bg-blue-900/98 backdrop-blur-sm min-[900px]:hidden"
          >
            <div className="flex h-16 items-center justify-between px-6">
              <span className="font-display text-xl text-white">Vine Cliff</span>
              <button
                aria-label="Close menu"
                onClick={() => setOpen(false)}
                className="flex size-11 items-center justify-center text-white"
              >
                <X className="size-6" />
              </button>
            </div>
            <ul className="flex flex-col gap-2 px-6 pt-8">
              {links.map((l) => (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    onClick={() => setOpen(false)}
                    className="block border-b border-white/10 py-4 font-display text-3xl text-white"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
            <div className="space-y-3 px-6 pt-10">
              <Link
                href="/enquire"
                onClick={() => setOpen(false)}
                className={cn(buttonVariants({ variant: "light", size: "lg" }), "w-full")}
              >
                Book
              </Link>
              <a
                href={site.phoneHref}
                onClick={() => setOpen(false)}
                className={cn(buttonVariants({ variant: "light", size: "lg" }), "w-full")}
              >
                <Phone className="size-4" />
                Call to enquire
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
