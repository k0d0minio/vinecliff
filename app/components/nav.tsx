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

// Pages without a dark hero keep the header white from the top.
const solidPaths = ["/stay", "/events", "/around-us"];

export function Nav() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const isCurrent = (href: string) => pathname === href || pathname.startsWith(`${href}/`);
  const solid = scrolled || solidPaths.includes(pathname);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <motion.header
      initial={{ y: -80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1], delay: 0.2 }}
      className="fixed inset-x-0 top-0 z-50"
    >
      <div
        className={cn(
          "border-b transition-all duration-500",
          solid ? "border-blue-900/10 bg-white" : "border-transparent bg-transparent"
        )}
      >
        <nav className="mx-auto flex h-16 max-w-[1306px] items-center justify-between gap-4 px-6 min-[900px]:h-[4.5rem] min-[900px]:px-8">
          <Link
            href="/"
            className={cn("block shrink-0 leading-none transition-colors", solid ? "text-blue" : "text-white")}
          >
            <img
              src={solid ? "/brand/vinecliff-logo.svg" : "/brand/vinecliff-logo-white.svg"}
              alt="Vine Cliff Vineyard"
              width={432}
              height={216}
              className="block h-auto w-24 min-[900px]:w-28"
            />
            <span
              style={{ letterSpacing: "0.28em" }}
              className={cn(
                "block font-display text-[0.65rem] uppercase min-[900px]:text-xs",
                solid ? "text-stone" : "text-white/70"
              )}
            >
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
                  "border-b-2 border-transparent pb-0.5 text-base transition-colors",
                  solid ? "text-blue-900 hover:text-blue" : "text-white/85 hover:text-white",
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
      </div>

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
              <img
                src="/brand/vinecliff-logo-white.svg"
                alt="Vine Cliff Vineyard"
                width={432}
                height={216}
                className="h-auto w-40"
              />
              <button
                aria-label="Close menu"
                onClick={() => setOpen(false)}
                className="flex size-11 items-center justify-center text-white"
              >
                <X className="size-6" />
              </button>
            </div>
            <motion.ul
              initial="hidden"
              animate="show"
              variants={{ show: { transition: { staggerChildren: 0.08, delayChildren: 0.1 } } }}
              className="flex flex-col gap-2 px-6 pt-8"
            >
              {links.map((l) => (
                <motion.li
                  key={l.href}
                  variants={{
                    hidden: { opacity: 0, x: -20 },
                    show: { opacity: 1, x: 0, transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] } },
                  }}
                >
                  <Link
                    href={l.href}
                    onClick={() => setOpen(false)}
                    className="block border-b border-white/10 py-4 font-display text-3xl text-white"
                  >
                    {l.label}
                  </Link>
                </motion.li>
              ))}
            </motion.ul>
            <div className="space-y-3 px-6 pt-10">
              <Link
                href="/enquire"
                onClick={() => setOpen(false)}
                className={cn(buttonVariants({ variant: "amber", size: "lg" }), "w-full")}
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
    </motion.header>
  );
}
