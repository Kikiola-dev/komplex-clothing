
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

export default function StoreFrontFooter() {
  return (
    <footer
      id="footer"
      className="bg-background px-5 pb-8 pt-16 sm:px-8 lg:px-12"
    >
      <div className="mx-auto max-w-[1600px]">
        <div className="grid gap-12 border-b border-border pb-14 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1fr]">
          <div>
            <Link
              href="#home"
              className="text-3xl font-black tracking-[-0.09em]"
            >
              KOMPLEX<span className="text-accent">.</span>
            </Link>

            <p className="mt-5 max-w-xs text-sm leading-7 text-muted">
              Style Without Limits. Clothing for individuality,
              confidence and self-expression.
            </p>
          </div>

          <div>
            <h3 className="mb-5 text-[10px] font-bold tracking-[0.18em]">
              EXPLORE
            </h3>

            <div className="flex flex-col gap-4 text-xs text-muted">
              <Link href="#men" className="transition-colors hover:text-accent">
                Men
              </Link>
              <Link href="#women" className="transition-colors hover:text-accent">
                Women
              </Link>
              <Link href="#unisex" className="transition-colors hover:text-accent">
                Unisex
              </Link>
              <Link href="#featured" className="transition-colors hover:text-accent">
                The KOMPLEX Edit
              </Link>
            </div>
          </div>

          <div>
            <h3 className="mb-5 text-[10px] font-bold tracking-[0.18em]">
              INFORMATION
            </h3>

            <div className="flex flex-col gap-4 text-xs text-muted">
              <Link href="#about" className="transition-colors hover:text-accent">
                About us
              </Link>

              <a
                href="mailto:hello@komplexclothing.com"
                className="transition-colors hover:text-accent"
              >
                Contact
              </a>

              <span>Shipping information</span>
              <span>Returns and exchanges</span>
            </div>
          </div>

          <div>
            <h3 className="mb-5 text-[10px] font-bold tracking-[0.18em]">
              FOLLOW OUR JOURNEY
            </h3>

            <a
              href="https://www.instagram.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-3 text-xs text-muted transition-colors hover:text-accent"
            >
              <span className="text-lg leading-none">◎</span>
              Instagram
              <ArrowUpRight size={13} />
            </a>
          </div>
        </div>

        <div className="flex flex-col justify-between gap-4 pt-7 text-[9px] tracking-[0.12em] text-muted sm:flex-row sm:items-center">
          <p>© 2026 KOMPLEX CLOTHING. ALL RIGHTS RESERVED.</p>
          <p>STYLE WITHOUT LIMITS.</p>
        </div>
      </div>
    </footer>
  );
}
