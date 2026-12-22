
"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
} from "lucide-react";

import StoreFrontFooter from "@/components/layout/StoreFrontFooter";
import StoreFrontHeader from "@/components/layout/StoreFrontHeader";
import { useCartStore } from "@/stores/cartStore";

const currencyFormatter = new Intl.NumberFormat("en-NG", {
  style: "currency",
  currency: "NGN",
  maximumFractionDigits: 0,
});

export default function CartPage() {
  const items = useCartStore((state) => state.items);
  const updateQuantity = useCartStore((state) => state.updateQuantity);
  const removeItem = useCartStore((state) => state.removeItem);

  const [hasHydrated, setHasHydrated] = useState(false);

  useEffect(() => {
    const unsubscribe = useCartStore.persist.onFinishHydration(() => {
      setHasHydrated(true);
    });

    if (useCartStore.persist.hasHydrated()) {
      setHasHydrated(true);
    }

    return unsubscribe;
  }, []);

  const subtotal = items.reduce(
    (total, item) => total + item.price * item.quantity,
    0,
  );

  return (
    <>
      <StoreFrontHeader />

      <main className="min-h-screen bg-background">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="mb-10">
            <p className="text-xs uppercase tracking-[0.2em] text-muted">
              KOMPLEX CLOTHING
            </p>

            <h1 className="mt-3 text-3xl font-medium tracking-tight text-foreground sm:text-4xl">
              Your Shopping Bag
            </h1>

            <p className="mt-2 text-sm text-muted">
              {hasHydrated
                ? `${items.length} ${items.length === 1 ? "item" : "items"} in your bag`
                : "Loading your shopping bag..."}
            </p>
          </div>

          {!hasHydrated ? (
            <div className="flex min-h-[350px] items-center justify-center text-sm text-muted">
              Loading your shopping bag...
            </div>
          ) : items.length === 0 ? (
            <div className="flex min-h-[350px] flex-col items-center justify-center border border-border px-6 text-center">
              <ShoppingBag size={40} strokeWidth={1.2} />

              <h2 className="mt-6 text-xl font-medium text-foreground">
                Your bag is currently empty
              </h2>

              <p className="mt-2 max-w-sm text-sm leading-6 text-muted">
                Looks like you haven't added anything to your bag yet.
                Explore our collections and find something you love.
              </p>

              <Link
                href="/#featured"
                className="mt-7 inline-flex h-12 items-center justify-center bg-foreground px-8 text-sm font-medium text-white transition-colors hover:bg-accent"
              >
                Continue Shopping
              </Link>
            </div>
          ) : (
            <div className="grid gap-12 lg:grid-cols-[1fr_360px]">
              <section>
                <div className="hidden border-b border-border pb-4 text-xs uppercase tracking-wider text-muted sm:grid sm:grid-cols-[1fr_120px_100px] sm:gap-6">
                  <span>Product</span>
                  <span>Quantity</span>
                  <span className="text-right">Total</span>
                </div>

                <div className="divide-y divide-border">
                  {items.map((item) => (
                    <div
                      key={`${item.productId}-${item.variantId}`}
                      className="grid gap-5 py-6 sm:grid-cols-[1fr_120px_100px] sm:items-center sm:gap-6"
                    >
                      <div className="flex gap-4">
                        <Link
                          href={`/products/${item.slug}`}
                          className="relative h-32 w-24 shrink-0 overflow-hidden bg-surface-muted sm:h-36 sm:w-28"
                        >
                          {item.image ? (
                            <Image
                              src={item.image}
                              alt={item.name}
                              fill
                              unoptimized
                              sizes="112px"
                              className="object-cover"
                            />
                          ) : (
                            <div className="flex h-full items-center justify-center text-xs text-muted">
                              No image
                            </div>
                          )}
                        </Link>

                        <div className="min-w-0 py-1">
                          <Link
                            href={`/products/${item.slug}`}
                            className="text-sm font-medium text-foreground hover:underline"
                          >
                            {item.name}
                          </Link>

                          <p className="mt-2 text-sm text-muted">
                            {currencyFormatter.format(item.price)}
                          </p>

                          <div className="mt-3 flex items-center gap-2 text-xs text-muted">
                            <span
                              className="h-3 w-3 rounded-full border border-black/10"
                              style={{
                                backgroundColor: item.color.hex,
                              }}
                            />
                            <span>{item.color.name}</span>
                            <span>·</span>
                            <span>Size: {item.size}</span>
                          </div>

                          <button
                            type="button"
                            onClick={() =>
                              removeItem(item.productId, item.variantId)
                            }
                            className="mt-4 inline-flex items-center gap-2 text-xs text-muted transition-colors hover:text-red-600"
                          >
                            <Trash2 size={14} />
                            Remove
                          </button>
                        </div>
                      </div>

                      <div className="flex items-center justify-between sm:justify-start">
                        <span className="text-xs text-muted sm:hidden">
                          Quantity
                        </span>

                        <div className="flex h-10 items-center border border-border">
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(
                                item.productId,
                                item.variantId,
                                item.quantity - 1,
                              )
                            }
                            disabled={item.quantity <= 1}
                            aria-label={`Decrease quantity of ${item.name}`}
                            className="px-2 disabled:opacity-30"
                          >
                            <Minus size={14} />
                          </button>

                          <span className="min-w-8 text-center text-sm">
                            {item.quantity}
                          </span>

                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(
                                item.productId,
                                item.variantId,
                                item.quantity + 1,
                              )
                            }
                            disabled={item.quantity >= item.stock}
                            aria-label={`Increase quantity of ${item.name}`}
                            className="px-2 disabled:opacity-30"
                          >
                            <Plus size={14} />
                          </button>
                        </div>
                      </div>

                      <div className="flex items-center justify-between sm:justify-end">
                        <span className="text-xs text-muted sm:hidden">
                          Item total
                        </span>

                        <p className="text-sm font-medium text-foreground">
                          {currencyFormatter.format(
                            item.price * item.quantity,
                          )}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

                <Link
                  href="/#featured"
                  className="mt-6 inline-flex items-center gap-2 text-sm text-muted transition-colors hover:text-foreground"
                >
                  <ArrowLeft size={16} />
                  Continue shopping
                </Link>
              </section>

              <aside className="h-fit border border-border p-6">
                <h2 className="text-lg font-medium text-foreground">
                  Order Summary
                </h2>

                <div className="mt-6 flex items-center justify-between border-b border-border pb-5 text-sm">
                  <span className="text-muted">Subtotal</span>
                  <span className="font-medium text-foreground">
                    {currencyFormatter.format(subtotal)}
                  </span>
                </div>

                <div className="flex items-center justify-between border-b border-border py-5 text-sm">
                  <span className="text-muted">Delivery</span>
                  <span className="text-muted">Calculated at checkout</span>
                </div>

                <div className="flex items-center justify-between py-5">
                  <span className="font-medium text-foreground">Total</span>
                  <span className="text-lg font-medium text-foreground">
                    {currencyFormatter.format(subtotal)}
                  </span>
                </div>

                <Link
                  href="/checkout"
                  className="flex h-14 w-full items-center justify-center bg-foreground px-5 text-sm font-medium text-white transition-colors hover:bg-accent"
                >
                  Proceed to Checkout
                </Link>

                <p className="mt-4 text-center text-xs leading-5 text-muted">
                  Delivery charges will be calculated during checkout.
                </p>
              </aside>
            </div>
          )}
        </div>
      </main>

      <StoreFrontFooter />
    </>
  );
}
