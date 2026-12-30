import type { Metadata } from "next";
import Image from "next/image";
import { Nav } from "@/app/components/nav";
import { Footer } from "@/app/components/footer";
import { groundsSections, site } from "@/lib/site";

export const metadata: Metadata = {
  title: "The grounds",
  description: `The grapes, the woods, the trails, the pond and the lake at ${site.name}.`,
  alternates: { canonical: "/grounds" },
};

export default function GroundsPage() {
  return (
    <>
      <Nav />
      <main className="bg-white">
        <section className="bg-blue-900 px-5 pb-16 pt-32 text-center sm:pb-20 sm:pt-40">
          <h1 className="font-display text-4xl font-light text-white sm:text-5xl">The grounds</h1>
        </section>

        <div className="mx-auto max-w-6xl space-y-16 px-5 py-16 sm:px-8 sm:py-20">
          {groundsSections.map((section) => (
            <section key={section.id} id={section.id} className="scroll-mt-24">
              <h2 className="font-display text-3xl font-light text-blue">{section.title}</h2>
              <div className="relative mt-6 aspect-[16/9] overflow-hidden rounded-sm bg-blue-50">
                <Image
                  src={section.image}
                  alt={section.alt}
                  fill
                  quality={85}
                  sizes="(max-width: 1152px) 100vw, 1152px"
                  className="object-cover"
                />
              </div>
            </section>
          ))}
        </div>
      </main>
      <Footer />
    </>
  );
}
