
import Image from "next/image";
import Link from "next/link";
import StoreFrontHeader from "@/components/layout/StoreFrontHeader";
import StoreFrontFooter from "@/components/layout/StoreFrontFooter";
import ProductCard from "@/components/products/ProductCard";
import { getFeaturedProducts } from "@/lib/products";
import { ArrowRight, ArrowUpRight } from "lucide-react";

export const instant = false;

const collections = [
  {
    name: "MEN",
    description: "Everyday essentials. Elevated.",
    image:
      "https://images.unsplash.com/photo-1523398002811-999ca8dec234?auto=format&fit=crop&w=1000&q=85",
    href: "#featured",
  },
  {
    name: "WOMEN",
    description: "Make your own statement.",
    image:
      "https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=1000&q=85",
    href: "#featured",
  },
  {
    name: "UNISEX",
    description: "Made for everyone.",
    image:
      "https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=1000&q=85",
    href: "#featured",
  },
];

const editorialImages = [
  {
    image:
      "https://images.unsplash.com/photo-1525507119028-ed4c629a60a3?auto=format&fit=crop&w=1000&q=85",
    alt: "Minimalist fashion clothing editorial",
    label: "THE EVERYDAY EDIT",
  },
  {
    image:
      "https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?auto=format&fit=crop&w=1000&q=85",
    alt: "Contemporary streetwear fashion",
    label: "STREET CULTURE",
  },
];

export default async function Home() {
  const featuredProducts = await getFeaturedProducts();
  return (
    <main className="flex min-h-screen flex-col overflow-hidden">
      <StoreFrontHeader />

      {/* Hero */}
      <section
        id="home"
        className="relative grid min-h-[620px] bg-[#e9e5df] lg:min-h-[720px] lg:grid-cols-[0.9fr_1.1fr]"
      >
        <div className="relative z-10 flex flex-col justify-center px-6 py-20 sm:px-12 lg:px-16 xl:px-24">
          <span className="mb-8 flex items-center gap-3 text-[10px] font-semibold tracking-[0.25em] text-accent sm:text-xs">
            <span className="h-px w-8 bg-accent" />
            THE KOMPLEX EXPERIENCE
          </span>

          <h1 className="max-w-2xl text-[clamp(3.5rem,8vw,7.5rem)] font-black leading-[0.88] tracking-[-0.075em] text-foreground">
            STYLE
            <br />
            WITHOUT
            <br />
            <span className="text-accent">LIMITS.</span>
          </h1>

          <p className="mt-8 max-w-sm text-sm leading-7 text-[#625f5a] sm:text-base">
            More than what you wear. A statement of individuality,
            confidence and self-expression.
          </p>

          <div className="mt-10 flex flex-wrap items-center gap-6">
            <Link
              href="#collections"
              className="group inline-flex min-h-14 items-center gap-8 bg-foreground px-7 text-[10px] font-semibold tracking-[0.18em] text-white transition-colors hover:bg-accent sm:text-xs"
            >
              EXPLORE COLLECTION
              <ArrowRight
                size={16}
                className="transition-transform group-hover:translate-x-1"
              />
            </Link>

            <Link
              href="#about"
              className="text-[10px] font-semibold tracking-[0.15em] text-foreground underline decoration-[#aaa49b] underline-offset-8 transition-colors hover:text-accent sm:text-xs"
            >
              OUR STORY
            </Link>
          </div>

          <div className="mt-16 hidden items-center gap-4 text-[9px] tracking-[0.2em] text-[#77736f] sm:flex">
            <span>01</span>
            <span className="h-px w-12 bg-[#b8b3ab]" />
            <span>INDIVIDUALITY IS EVERYTHING</span>
          </div>
        </div>

        <div className="relative min-h-[420px] overflow-hidden lg:min-h-full">
          <Image
            src="https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=1800&q=90"
            alt="Editorial streetwear fashion photography"
            fill
            priority
            unoptimized
            sizes="(max-width: 1024px) 100vw, 55vw"
            className="object-cover object-center"
          />

          <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent" />

          <div className="absolute bottom-8 right-7 left-7 flex items-end justify-between text-white sm:bottom-12 sm:left-12 sm:right-12">
            <div>
              <p className="text-[9px] font-medium tracking-[0.25em] text-white/75">
                KOMPLEX CLOTHING
              </p>
              <p className="mt-2 text-xl font-semibold tracking-tight sm:text-2xl">
                Define your own style.
              </p>
            </div>
            <span className="text-xs tracking-[0.2em]">2026</span>
          </div>
        </div>
      </section>

      {/* Brand values strip */}
      <section className="border-b border-border bg-background">
        <div className="mx-auto grid max-w-[1600px] grid-cols-2 gap-y-5 px-6 py-9 text-center sm:grid-cols-4 sm:px-10">
          {[
            "INDIVIDUALITY",
            "SELF-EXPRESSION",
            "EVERYDAY STYLE",
            "NO LIMITS",
          ].map((value) => (
            <p
              key={value}
              className="text-[9px] font-semibold tracking-[0.2em] text-muted sm:text-[10px]"
            >
              {value}
            </p>
          ))}
        </div>
      </section>

      {/* Collections */}
      <section
        id="collections"
        className="mx-auto w-full max-w-[1600px] px-5 py-20 sm:px-8 sm:py-28 lg:px-12"
      >
        <div className="mb-10 flex flex-col justify-between gap-5 sm:mb-14 sm:flex-row sm:items-end">
          <div>
            <p className="mb-4 text-[10px] font-semibold tracking-[0.22em] text-accent">
              FIND YOUR EXPRESSION
            </p>
            <h2 className="text-4xl font-bold tracking-[-0.06em] sm:text-5xl lg:text-6xl">
              EXPLORE COLLECTIONS
            </h2>
          </div>

          <p className="max-w-xs text-sm leading-6 text-muted">
            Different perspectives. One identity. Find the collection that
            speaks to you.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {collections.map((collection) => {
            const sectionId = collection.name.toLowerCase();

            return (
              <Link
                key={collection.name}
                id={sectionId}
                href={collection.href}
                className="group relative block aspect-[4/5] overflow-hidden bg-surface-muted"
              >
                <Image
                  src={collection.image}
                  alt={`${collection.name} fashion collection editorial`}
                  fill
                  unoptimized
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  className="object-cover transition-transform duration-700 group-hover:scale-105"
                />

                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />

                <div className="absolute inset-x-0 bottom-0 flex items-end justify-between p-6 text-white sm:p-8">
                  <div>
                    <p className="mb-2 text-[9px] tracking-[0.2em] text-white/75">
                      KOMPLEX COLLECTION
                    </p>
                    <h3 className="text-3xl font-black tracking-[-0.05em] sm:text-4xl">
                      {collection.name}
                    </h3>
                    <p className="mt-2 text-xs text-white/80">
                      {collection.description}
                    </p>
                  </div>

                  <span className="flex h-11 w-11 items-center justify-center rounded-full border border-white/60 transition-all group-hover:border-accent group-hover:bg-accent">
                    <ArrowUpRight size={18} />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Featured products */}
      <section
        id="featured"
        className="bg-background px-5 py-20 sm:px-8 sm:py-28 lg:px-12"
      >
        <div className="mx-auto max-w-[1600px]">
          <div className="mb-10 flex flex-col justify-between gap-5 sm:mb-14 sm:flex-row sm:items-end">
            <div>
              <p className="mb-4 text-[10px] font-semibold tracking-[0.22em] text-accent">
                THE KOMPLEX SELECTION
              </p>
              <h2 className="text-4xl font-bold tracking-[-0.06em] sm:text-5xl lg:text-6xl">
                FEATURED PIECES
              </h2>
            </div>

            <p className="max-w-xs text-sm leading-6 text-muted">
              Discover selected pieces from the KOMPLEX collection.
              Everyday essentials, made to express your style.
            </p>
          </div>

          {featuredProducts.length > 0 ? (
            <div className="grid grid-cols-1 gap-x-6 gap-y-12 min-[480px]:grid-cols-2 lg:grid-cols-3">
              {featuredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <p className="py-12 text-center text-sm text-muted">
              Featured products will appear here soon.
            </p>
          )}
        </div>
      </section>

      {/* Editorial section */}
      <section
        id="komplex-edit"
        className="bg-[#eeece7] px-5 py-20 sm:px-8 sm:py-28 lg:px-12"
      >
        <div className="mx-auto max-w-[1600px]">
          <div className="mb-12 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div>
              <p className="mb-4 text-[10px] font-semibold tracking-[0.22em] text-accent">
                MORE THAN FASHION
              </p>
              <h2 className="text-4xl font-bold tracking-[-0.06em] sm:text-5xl lg:text-6xl">
                THE KOMPLEX EDIT
              </h2>
            </div>

            <p className="max-w-xs text-sm leading-6 text-muted">
              A closer look at the attitude, culture and creativity behind
              the way we dress.
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            {editorialImages.map((item) => (
              <div key={item.label} className="group">
                <div className="relative aspect-[5/4] overflow-hidden bg-surface-muted">
                  <Image
                    src={item.image}
                    alt={item.alt}
                    fill
                    unoptimized
                    sizes="(max-width: 768px) 100vw, 50vw"
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-black/10 transition-colors group-hover:bg-black/20" />
                  <span className="absolute bottom-5 left-5 bg-background px-4 py-3 text-[9px] font-semibold tracking-[0.18em] text-foreground">
                    {item.label}
                  </span>
                </div>
              </div>
            ))}
          </div>

          <p className="mt-8 text-center text-[10px] tracking-[0.15em] text-muted">
            EDITORIAL PREVIEW — PRODUCT COLLECTIONS COMING SOON
          </p>
        </div>
      </section>

      {/* About KOMPLEX */}
      <section
        id="about"
        className="relative overflow-hidden bg-foreground px-6 py-24 text-white sm:px-12 sm:py-32 lg:px-20"
      >
        <div className="pointer-events-none absolute -right-20 -top-24 text-[18rem] font-black leading-none tracking-[-0.12em] text-white/[0.025] sm:text-[28rem]">
          K
        </div>

        <div className="relative mx-auto max-w-[1100px]">
          <p className="mb-8 text-[10px] font-semibold tracking-[0.25em] text-[#b49bcf]">
            THIS IS KOMPLEX
          </p>

          <h2 className="max-w-4xl text-4xl font-bold leading-[1.08] tracking-[-0.06em] sm:text-6xl lg:text-7xl">
            YOUR STYLE.
            <br />
            YOUR RULES.
            <br />
            <span className="text-[#b49bcf]">YOUR IDENTITY.</span>
          </h2>

          <div className="mt-10 flex flex-col justify-between gap-8 border-t border-white/20 pt-8 sm:flex-row sm:items-end">
            <p className="max-w-lg text-sm leading-7 text-white/65 sm:text-base">
              KOMPLEX is built around the idea that style has no boundaries.
              It is personal, expressive and constantly evolving. Wear what
              represents you. Be unapologetically yourself.
            </p>

            <Link
              href="#collections"
              className="group inline-flex w-fit items-center gap-4 border-b border-white/60 pb-3 text-[10px] font-semibold tracking-[0.18em] transition-colors hover:border-[#b49bcf] hover:text-[#b49bcf]"
            >
              DISCOVER KOMPLEX
              <ArrowUpRight
                size={16}
                className="transition-transform group-hover:translate-x-1 group-hover:-translate-y-1"
              />
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <StoreFrontFooter />
    </main>
  );
}
