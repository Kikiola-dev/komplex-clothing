
import Image from "next/image";
import Link from "next/link";

import type { Product } from "@/types/product";

interface ProductCardProps {
  product: Product;
}

const currencyFormatter = new Intl.NumberFormat("en-NG", {
  style: "currency",
  currency: "NGN",
  maximumFractionDigits: 0,
});

export default function ProductCard({ product }: ProductCardProps) {
  const productImage = product.images[0];

  const formattedCategory = product.category.replace("-", " ");

  // Get unique colours from the product variants.
  const productColors = Array.from(
    new Map(
      product.variants.map((variant) => [
        variant.color.hex,
        variant.color,
      ]),
    ).values(),
  );

  return (
    <article className="group min-w-0">
      <Link
        href={`/products/${product.slug}`}
        className="block"
        aria-label={`View ${product.name}`}
      >
        {/* Product image */}
        <div className="relative aspect-[3/4] overflow-hidden bg-surface-muted">
          {productImage ? (
            <Image
              src={productImage.url}
              alt={productImage.alt || product.name}
              width={600}
              height={800}
              sizes="(max-width: 480px) 100vw, (max-width: 1024px) 50vw, 33vw"
              unoptimized
              className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-sm text-muted">
              Image unavailable
            </div>
          )}
        </div>

        {/* Product information */}
        <div className="pt-4">
          <p className="mb-2 text-[10px] font-medium uppercase tracking-[0.18em] text-muted">
            {formattedCategory}
          </p>

          <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-x-3">
            <h3 className="min-w-0 text-sm font-medium leading-5 tracking-[-0.02em] text-foreground transition-colors group-hover:text-accent sm:text-base">
              {product.name}
            </h3>

            <p className="whitespace-nowrap text-sm font-medium leading-5 text-foreground sm:text-base">
              {currencyFormatter.format(product.price)}
            </p>
          </div>

          {/* Available colours */}
          {productColors.length > 0 && (
            <div className="mt-3 flex items-center gap-2">
              <div className="flex items-center gap-1.5">
                {productColors.map((color) => (
                  <span
                    key={color.hex}
                    title={color.name}
                    aria-label={color.name}
                    className="h-4 w-4 rounded-full border border-black/15"
                    style={{ backgroundColor: color.hex }}
                  />
                ))}
              </div>

              <span className="text-[11px] text-muted">
                {productColors.length}{" "}
                {productColors.length === 1 ? "colour" : "colours"}
              </span>
            </div>
          )}
        </div>
      </Link>
    </article>
  );
}
