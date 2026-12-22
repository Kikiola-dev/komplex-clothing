
"use client";

import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  LockKeyhole,
  PackageCheck,
  ShoppingBag,
} from "lucide-react";

import StoreFrontFooter from "@/components/layout/StoreFrontFooter";
import StoreFrontHeader from "@/components/layout/StoreFrontHeader";
import { supabase } from "@/lib/supabase/client";
import { useCartStore } from "@/stores/cartStore";

const currencyFormatter = new Intl.NumberFormat("en-NG", {
  style: "currency",
  currency: "NGN",
  maximumFractionDigits: 0,
});

const DELIVERY_FEE = 3500;

interface OrderConfirmation {
  orderId: string;
  orderNumber: string;
  customer: {
    firstName: string;
    lastName: string;
    address: string;
    city: string;
    state: string;
  };
  subtotal: number;
  deliveryFee: number;
  total: number;
}

const inputClassName =
  "mt-2 h-12 w-full border border-border bg-white px-4 text-sm text-foreground outline-none transition-colors placeholder:text-muted focus:border-foreground";

export default function CheckoutPage() {
  const router = useRouter();

  const items = useCartStore((state) => state.items);
  const clearCart = useCartStore((state) => state.clearCart);

  const [hasHydrated, setHasHydrated] = useState(false);
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const [order, setOrder] = useState<OrderConfirmation | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  // Wait for the persisted shopping bag to load.
  useEffect(() => {
    const unsubscribe = useCartStore.persist.onFinishHydration(() => {
      setHasHydrated(true);
    });

    if (useCartStore.persist.hasHydrated()) {
      setHasHydrated(true);
    }

    return unsubscribe;
  }, []);

  // Require an authenticated customer before displaying checkout.
  useEffect(() => {
    let isMounted = true;

    async function verifyAuthentication() {
      try {
        const {
          data: { user },
          error,
        } = await supabase.auth.getUser();

        if (!isMounted) return;

        if (error || !user) {
          router.replace("/login?next=%2Fcheckout");
          return;
        }

        setIsCheckingAuth(false);
      } catch {
        if (isMounted) {
          router.replace("/login?next=%2Fcheckout");
        }
      }
    }

    verifyAuthentication();

    return () => {
      isMounted = false;
    };
  }, [router]);

  const subtotal = items.reduce(
    (total, item) => total + item.price * item.quantity,
    0,
  );

  const total = subtotal + DELIVERY_FEE;

  async function handlePlaceOrder(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (items.length === 0 || isSubmitting) return;

    setIsSubmitting(true);
    setErrorMessage("");

    const formData = new FormData(event.currentTarget);

    const customer = {
      firstName: String(formData.get("firstName") ?? ""),
      lastName: String(formData.get("lastName") ?? ""),
      email: String(formData.get("email") ?? ""),
      phone: String(formData.get("phone") ?? ""),
      address: String(formData.get("address") ?? ""),
      city: String(formData.get("city") ?? ""),
      state: String(formData.get("state") ?? ""),
    };

    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          firstName: customer.firstName,
          lastName: customer.lastName,
          email: customer.email,
          phone: customer.phone,
          deliveryAddress: customer.address,
          deliveryCity: customer.city,
          deliveryState: customer.state,
          items: items.map((item) => ({
            variantId: item.variantId,
            quantity: item.quantity,
          })),
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "We couldn't place your order.");
      }

      if (
        !result.order ||
        !result.order.orderId ||
        !result.order.orderNumber
      ) {
        throw new Error("We couldn't confirm your order. Please try again.");
      }

      const confirmedOrder: OrderConfirmation = {
        orderId: result.order.orderId,
        orderNumber: result.order.orderNumber,
        customer: {
          firstName: customer.firstName,
          lastName: customer.lastName,
          address: customer.address,
          city: customer.city,
          state: customer.state,
        },
        subtotal: Number(result.order.subtotal),
        deliveryFee: Number(result.order.deliveryFee),
        total: Number(result.order.total),
      };

      setOrder(confirmedOrder);
      clearCart();

      router.push(
        `/order-confirmation?orderNumber=${encodeURIComponent(
          confirmedOrder.orderNumber,
        )}`,
      );
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <>
      <StoreFrontHeader />

      <main className="min-h-screen bg-background">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          {!hasHydrated || isCheckingAuth ? (
            <div className="flex min-h-[400px] items-center justify-center text-sm text-muted">
              Checking your account...
            </div>
          ) : order ? (
            <div className="mx-auto max-w-2xl py-10 text-center">
              <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-green-50 text-green-700">
                <CheckCircle2 size={42} strokeWidth={1.5} />
              </div>

              <p className="mt-8 text-xs font-medium uppercase tracking-[0.2em] text-accent">
                KOMPLEX CLOTHING
              </p>

              <h1 className="mt-3 text-3xl font-medium tracking-tight text-foreground sm:text-4xl">
                Thank you for your order!
              </h1>

              <p className="mt-4 text-sm leading-7 text-muted">
                Your order has been saved successfully. Your order reference
                is displayed below.
              </p>

              <div className="mt-8 border border-border p-6 text-left">
                <div className="flex items-center justify-between gap-4 border-b border-border pb-5">
                  <span className="text-sm text-muted">
                    Order reference
                  </span>

                  <span className="text-sm font-semibold text-foreground">
                    {order.orderNumber}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-4 border-b border-border py-5">
                  <span className="text-sm text-muted">
                    Customer
                  </span>

                  <span className="text-right text-sm font-medium text-foreground">
                    {order.customer.firstName} {order.customer.lastName}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-4 border-b border-border py-5">
                  <span className="text-sm text-muted">
                    Delivery address
                  </span>

                  <span className="max-w-[60%] text-right text-sm text-foreground">
                    {order.customer.address}, {order.customer.city},{" "}
                    {order.customer.state}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-4 border-b border-border py-5">
                  <span className="text-sm text-muted">
                    Subtotal
                  </span>

                  <span className="text-sm font-medium text-foreground">
                    {currencyFormatter.format(order.subtotal)}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-4 border-b border-border py-5">
                  <span className="text-sm text-muted">
                    Delivery
                  </span>

                  <span className="text-sm font-medium text-foreground">
                    {currencyFormatter.format(order.deliveryFee)}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-4 pt-5">
                  <span className="text-sm text-muted">
                    Order total
                  </span>

                  <span className="text-lg font-semibold text-foreground">
                    {currencyFormatter.format(order.total)}
                  </span>
                </div>
              </div>

              <div className="mt-6 flex items-start gap-3 bg-surface-muted p-4 text-left">
                <PackageCheck
                  size={20}
                  className="mt-0.5 shrink-0 text-foreground"
                />

                <p className="text-xs leading-6 text-muted">
                  This checkout is still in demonstration payment mode.
                  Your order has been recorded, but no payment has been
                  collected and no real delivery has been scheduled.
                </p>
              </div>

              <Link
                href="/#featured"
                className="mt-8 inline-flex h-12 items-center justify-center bg-foreground px-8 text-sm font-medium text-white transition-colors hover:bg-accent"
              >
                Continue Shopping
              </Link>
            </div>
          ) : !items.length ? (
            <div className="flex min-h-[400px] flex-col items-center justify-center text-center">
              <ShoppingBag size={42} strokeWidth={1.2} />

              <h1 className="mt-6 text-2xl font-medium text-foreground">
                Your shopping bag is empty
              </h1>

              <p className="mt-3 max-w-sm text-sm leading-6 text-muted">
                Add some products to your shopping bag before proceeding
                to checkout.
              </p>

              <Link
                href="/#featured"
                className="mt-7 inline-flex h-12 items-center justify-center bg-foreground px-8 text-sm font-medium text-white transition-colors hover:bg-accent"
              >
                Continue Shopping
              </Link>
            </div>
          ) : (
            <>
              <div className="mb-10">
                <Link
                  href="/cart"
                  className="mb-6 inline-flex items-center gap-2 text-sm text-muted transition-colors hover:text-foreground"
                >
                  <ArrowLeft size={16} />
                  Back to shopping bag
                </Link>

                <p className="text-xs uppercase tracking-[0.2em] text-muted">
                  KOMPLEX CLOTHING
                </p>

                <h1 className="mt-3 text-3xl font-medium tracking-tight text-foreground sm:text-4xl">
                  Checkout
                </h1>

                <p className="mt-2 text-sm text-muted">
                  Complete your details to place your order.
                </p>
              </div>

              <form
                onSubmit={handlePlaceOrder}
                className="grid gap-12 lg:grid-cols-[1fr_380px]"
              >
                <div className="space-y-10">
                  {/* Contact information */}
                  <section>
                    <div className="mb-6 flex items-center gap-3">
                      <span className="flex h-9 w-9 items-center justify-center border border-border text-sm font-medium">
                        01
                      </span>

                      <div>
                        <h2 className="text-lg font-medium text-foreground">
                          Contact Information
                        </h2>

                        <p className="mt-1 text-xs text-muted">
                          How can we reach you?
                        </p>
                      </div>
                    </div>

                    <div className="grid gap-5 sm:grid-cols-2">
                      <label className="block text-sm font-medium text-foreground">
                        First Name
                        <input
                          type="text"
                          name="firstName"
                          placeholder="Enter first name"
                          autoComplete="given-name"
                          required
                          maxLength={100}
                          className={inputClassName}
                        />
                      </label>

                      <label className="block text-sm font-medium text-foreground">
                        Last Name
                        <input
                          type="text"
                          name="lastName"
                          placeholder="Enter last name"
                          autoComplete="family-name"
                          required
                          maxLength={100}
                          className={inputClassName}
                        />
                      </label>

                      <label className="block text-sm font-medium text-foreground sm:col-span-2">
                        Email Address
                        <input
                          type="email"
                          name="email"
                          placeholder="you@example.com"
                          autoComplete="email"
                          required
                          maxLength={254}
                          className={inputClassName}
                        />
                      </label>

                      <label className="block text-sm font-medium text-foreground sm:col-span-2">
                        Phone Number
                        <input
                          type="tel"
                          name="phone"
                          placeholder="Enter phone number"
                          autoComplete="tel"
                          required
                          maxLength={30}
                          className={inputClassName}
                        />
                      </label>
                    </div>
                  </section>

                  {/* Delivery information */}
                  <section>
                    <div className="mb-6 flex items-center gap-3">
                      <span className="flex h-9 w-9 items-center justify-center border border-border text-sm font-medium">
                        02
                      </span>

                      <div>
                        <h2 className="text-lg font-medium text-foreground">
                          Delivery Information
                        </h2>

                        <p className="mt-1 text-xs text-muted">
                          Where should we deliver your order?
                        </p>
                      </div>
                    </div>

                    <div className="grid gap-5 sm:grid-cols-2">
                      <label className="block text-sm font-medium text-foreground sm:col-span-2">
                        Street Address
                        <input
                          type="text"
                          name="address"
                          placeholder="House number and street name"
                          autoComplete="street-address"
                          required
                          maxLength={500}
                          className={inputClassName}
                        />
                      </label>

                      <label className="block text-sm font-medium text-foreground">
                        City
                        <input
                          type="text"
                          name="city"
                          placeholder="Enter city"
                          autoComplete="address-level2"
                          required
                          maxLength={100}
                          className={inputClassName}
                        />
                      </label>

                      <label className="block text-sm font-medium text-foreground">
                        State
                        <input
                          type="text"
                          name="state"
                          placeholder="Enter state"
                          autoComplete="address-level1"
                          required
                          maxLength={100}
                          className={inputClassName}
                        />
                      </label>
                    </div>
                  </section>

                  {/* Payment information */}
                  <section>
                    <div className="mb-6 flex items-center gap-3">
                      <span className="flex h-9 w-9 items-center justify-center border border-border text-sm font-medium">
                        03
                      </span>

                      <div>
                        <h2 className="text-lg font-medium text-foreground">
                          Payment
                        </h2>

                        <p className="mt-1 text-xs text-muted">
                          Demo checkout
                        </p>
                      </div>
                    </div>

                    <div className="border border-border p-5">
                      <div className="flex items-center gap-3">
                        <LockKeyhole
                          size={20}
                          className="text-foreground"
                        />

                        <p className="text-sm font-medium text-foreground">
                          Demonstration Payment
                        </p>
                      </div>

                      <p className="mt-3 text-xs leading-6 text-muted">
                        This checkout is currently in demonstration mode.
                        No real payment will be processed, and you will
                        not be asked for card details.
                      </p>
                    </div>
                  </section>
                </div>

                {/* Order summary */}
                <aside className="h-fit border border-border p-5 sm:p-6">
                  <h2 className="text-lg font-medium text-foreground">
                    Order Summary
                  </h2>

                  <p className="mt-1 text-xs text-muted">
                    {items.length} {items.length === 1 ? "item" : "items"} in
                    your order
                  </p>

                  <div className="mt-6 max-h-[400px] space-y-5 overflow-y-auto">
                    {items.map((item) => (
                      <div
                        key={`${item.productId}-${item.variantId}`}
                        className="flex gap-4"
                      >
                        <div className="relative h-24 w-20 shrink-0 overflow-hidden bg-surface-muted">
                          {item.image ? (
                            <Image
                              src={item.image}
                              alt={item.name}
                              fill
                              unoptimized
                              sizes="80px"
                              className="object-cover"
                            />
                          ) : (
                            <div className="flex h-full items-center justify-center text-xs text-muted">
                              No image
                            </div>
                          )}

                          <span className="absolute right-1 top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-foreground px-1 text-[10px] text-white">
                            {item.quantity}
                          </span>
                        </div>

                        <div className="min-w-0 flex-1 py-1">
                          <p className="text-sm font-medium text-foreground">
                            {item.name}
                          </p>

                          <p className="mt-2 text-xs text-muted">
                            {item.color.name} · Size {item.size}
                          </p>

                          <p className="mt-3 text-sm font-medium text-foreground">
                            {currencyFormatter.format(
                              item.price * item.quantity,
                            )}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="mt-6 space-y-4 border-t border-border pt-5 text-sm">
                    <div className="flex items-center justify-between">
                      <span className="text-muted">Subtotal</span>

                      <span className="font-medium text-foreground">
                        {currencyFormatter.format(subtotal)}
                      </span>
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="text-muted">Delivery</span>

                      <span className="font-medium text-foreground">
                        {currencyFormatter.format(DELIVERY_FEE)}
                      </span>
                    </div>

                    <div className="flex items-center justify-between border-t border-border pt-5">
                      <span className="font-medium text-foreground">
                        Total
                      </span>

                      <span className="text-lg font-semibold text-foreground">
                        {currencyFormatter.format(total)}
                      </span>
                    </div>
                  </div>

                  {errorMessage && (
                    <p
                      role="alert"
                      className="mt-5 border border-red-200 bg-red-50 p-3 text-xs leading-5 text-red-700"
                    >
                      {errorMessage}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="mt-7 flex h-14 w-full items-center justify-center bg-foreground px-5 text-sm font-medium text-white transition-colors hover:bg-accent disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {isSubmitting ? "Placing Order..." : "Place Order"}
                  </button>

                  <p className="mt-4 text-center text-xs leading-5 text-muted">
                    By placing your order, you confirm that your delivery
                    information is correct.
                  </p>
                </aside>
              </form>
            </>
          )}
        </div>
      </main>

      <StoreFrontFooter />
    </>
  );
}
