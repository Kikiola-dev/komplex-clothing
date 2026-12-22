
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowUpRight,
  Menu,
  X,
  ShoppingCart,
} from "lucide-react";

import { supabase } from "@/lib/supabase/client";
import { useCartStore } from "@/stores/cartStore";

const navigationLinks = [
  { label: "SHOP", href: "/shop" },
  { label: "MEN", href: "/shop?collection=men" },
  { label: "WOMEN", href: "/shop?collection=women" },
  { label: "UNISEX", href: "/shop?collection=unisex" },
];

export default function StorefrontHeader() {
  const router = useRouter();

  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isAuthLoading, setIsAuthLoading] = useState(true);
  const [isSigningOut, setIsSigningOut] = useState(false);

  const items = useCartStore((state) => state.items);

  const cartItemCount = items.reduce(
    (total, item) => total + item.quantity,
    0,
  );

  useEffect(() => {
    let isMounted = true;

    async function checkAuthentication() {
      const {
        data: { user },
        error,
      } = await supabase.auth.getUser();

      if (!isMounted) return;

      setIsAuthenticated(!error && !!user);
      setIsAuthLoading(false);
    }

    checkAuthentication();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setIsAuthenticated(!!session?.user);
      setIsAuthLoading(false);
    });

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, []);

  async function handleSignOut() {
    setIsSigningOut(true);

    const { error } = await supabase.auth.signOut();

    if (error) {
      console.error("Sign out failed:", error.message);
      setIsSigningOut(false);
      return;
    }

    setIsAuthenticated(false);
    setIsMenuOpen(false);

    router.push("/");
    router.refresh();

    setIsSigningOut(false);
  }

  return (
    <>
      {/* Announcement bar */}
      <div className="flex min-h-9 items-center justify-center bg-foreground px-4 py-2 text-center text-[10px] font-medium tracking-[0.18em] text-white sm:text-xs">
        STYLE WITHOUT LIMITS. DISCOVER KOMPLEX.
      </div>

      {/* Main navigation */}
      <header className="sticky top-0 z-50 border-b border-border bg-background/95 backdrop-blur-md">
        <div className="mx-auto flex h-[76px] max-w-[1600px] items-center justify-between px-5 sm:px-8 lg:px-12">
          {/* Brand logo */}
          <Link
            href="/"
            className="text-2xl font-black tracking-[-0.09em] sm:text-3xl"
            aria-label="KOMPLEX home"
            onClick={() => setIsMenuOpen(false)}
          >
            KOMPLEX<span className="text-accent">.</span>
          </Link>

          {/* Desktop navigation */}
          <nav className="hidden items-center gap-9 md:flex">
            {navigationLinks.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                className="text-xs font-medium tracking-[0.12em] transition-colors hover:text-accent"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Header actions */}
          <div className="flex items-center gap-3 sm:gap-5">
            <Link
              href="/shop"
              className="group hidden items-center gap-2 border-b border-foreground pb-1 text-[10px] font-semibold tracking-[0.15em] transition-colors hover:border-accent hover:text-accent sm:flex"
            >
              EXPLORE
              <ArrowUpRight
                size={14}
                className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              />
            </Link>

            {/* Desktop account actions */}
            {!isAuthLoading && (
              <div className="hidden items-center gap-3 sm:flex">
                {isAuthenticated ? (
                  <>
                    <Link
                      href="/account"
                      className="text-[10px] font-semibold tracking-[0.12em] transition-colors hover:text-accent"
                    >
                      ACCOUNT
                    </Link>

                    <button
                      type="button"
                      onClick={handleSignOut}
                      disabled={isSigningOut}
                      className="bg-foreground px-4 py-3 text-[10px] font-semibold tracking-[0.12em] text-white transition-colors hover:bg-accent disabled:opacity-60"
                    >
                      {isSigningOut ? "SIGNING OUT..." : "SIGN OUT"}
                    </button>
                  </>
                ) : (
                  <>
                    <Link
                      href="/login"
                      className="text-[10px] font-semibold tracking-[0.12em] transition-colors hover:text-accent"
                    >
                      SIGN IN
                    </Link>

                    <Link
                      href="/signup"
                      className="bg-foreground px-4 py-3 text-[10px] font-semibold tracking-[0.12em] text-white transition-colors hover:bg-accent"
                    >
                      SIGN UP
                    </Link>
                  </>
                )}
              </div>
            )}

            {/* Shopping cart */}
            <Link
              href="/cart"
              aria-label={`Shopping cart with ${cartItemCount} ${cartItemCount === 1 ? "item" : "items"}`}
              className="relative flex h-10 w-10 items-center justify-center text-foreground transition-colors hover:text-accent"
            >
              <ShoppingCart size={22} strokeWidth={1.7} />

              {cartItemCount > 0 && (
                <span className="absolute right-0 top-0 flex h-[17px] min-w-[17px] items-center justify-center rounded-full bg-accent px-1 text-[10px] font-semibold text-white">
                  {cartItemCount > 99 ? "99+" : cartItemCount}
                </span>
              )}
            </Link>

            {/* Mobile menu button */}
            <button
              type="button"
              onClick={() => setIsMenuOpen((previous) => !previous)}
              className="flex h-10 w-10 items-center justify-center text-foreground transition-colors hover:text-accent md:hidden"
              aria-label={
                isMenuOpen
                  ? "Close navigation menu"
                  : "Open navigation menu"
              }
              aria-expanded={isMenuOpen}
              aria-controls="mobile-navigation"
            >
              {isMenuOpen ? <X size={23} /> : <Menu size={23} />}
            </button>
          </div>
        </div>

        {/* Mobile navigation */}
        {isMenuOpen && (
          <nav
            id="mobile-navigation"
            className="border-t border-border bg-background px-5 py-6 md:hidden sm:px-8"
          >
            <div className="flex flex-col">
              {navigationLinks.map((link) => (
                <Link
                  key={link.label}
                  href={link.href}
                  onClick={() => setIsMenuOpen(false)}
                  className="border-b border-border py-4 text-xs font-semibold tracking-[0.16em] transition-colors hover:text-accent"
                >
                  {link.label}
                </Link>
              ))}

              {/* Mobile account actions */}
              {!isAuthLoading && (
                <div className="grid grid-cols-2 gap-3 border-b border-border py-5">
                  {isAuthenticated ? (
                    <>
                      <Link
                        href="/account"
                        onClick={() => setIsMenuOpen(false)}
                        className="border border-foreground py-4 text-center text-xs font-semibold tracking-[0.12em] transition-colors hover:border-accent hover:text-accent"
                      >
                        ACCOUNT
                      </Link>

                      <button
                        type="button"
                        onClick={handleSignOut}
                        disabled={isSigningOut}
                        className="bg-foreground py-4 text-center text-xs font-semibold tracking-[0.12em] text-white transition-colors hover:bg-accent disabled:opacity-60"
                      >
                        {isSigningOut ? "PLEASE WAIT..." : "SIGN OUT"}
                      </button>
                    </>
                  ) : (
                    <>
                      <Link
                        href="/login"
                        onClick={() => setIsMenuOpen(false)}
                        className="border border-foreground py-4 text-center text-xs font-semibold tracking-[0.12em] transition-colors hover:border-accent hover:text-accent"
                      >
                        SIGN IN
                      </Link>

                      <Link
                        href="/signup"
                        onClick={() => setIsMenuOpen(false)}
                        className="bg-foreground py-4 text-center text-xs font-semibold tracking-[0.12em] text-white transition-colors hover:bg-accent"
                      >
                        SIGN UP
                      </Link>
                    </>
                  )}
                </div>
              )}

              <Link
                href="/shop"
                onClick={() => setIsMenuOpen(false)}
                className="mt-5 flex items-center justify-between bg-foreground px-5 py-4 text-xs font-semibold tracking-[0.15em] text-white transition-colors hover:bg-accent"
              >
                EXPLORE ALL PRODUCTS
                <ArrowUpRight size={16} />
              </Link>
            </div>
          </nav>
        )}
      </header>
    </>
  );
}
