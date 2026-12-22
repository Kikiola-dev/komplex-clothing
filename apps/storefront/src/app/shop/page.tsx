
import { Suspense } from "react";

import StoreFrontHeader from "@/components/layout/StoreFrontHeader";
import StoreFrontFooter from "@/components/layout/StoreFrontFooter";
import ShopContent from "@/components/products/ShopContent";
import { getProducts } from "@/lib/products";

export const instant = false;

export default async function ShopPage() {
  const products = await getProducts();

  return (
    <>
      <StoreFrontHeader />

      <Suspense
        fallback={
          <main className="flex min-h-[60vh] items-center justify-center">
            <p className="text-xs font-medium tracking-[0.2em] text-muted">
              LOADING PRODUCTS...
            </p>
          </main>
        }
      >
        <ShopContent products={products} />
      </Suspense>

      <StoreFrontFooter />
    </>
  );
}
