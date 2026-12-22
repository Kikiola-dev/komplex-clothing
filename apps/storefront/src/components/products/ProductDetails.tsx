
"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Minus, Plus, ShoppingBag, CheckCircle } from "lucide-react";

import StoreFrontFooter from "@/components/layout/StoreFrontFooter";
import StoreFrontHeader from "@/components/layout/StoreFrontHeader";
import { useCartStore } from "@/stores/cartStore";
import type { Product } from "@/types/product";

interface ProductDetailsProps {
  product: Product;
}

const currencyFormatter = new Intl.NumberFormat("en-NG", {
  style: "currency",
  currency: "NGN",
  maximumFractionDigits: 0,
});

export default function ProductDetails({
  product,
}: ProductDetailsProps) {
  const addItem = useCartStore((state) => state.addItem);

  const availableVariants = product.variants;
  const initialVariant =
    availableVariants.find((variant) => variant.stock > 0) ??
    availableVariants[0];

  const [selectedVariantId, setSelectedVariantId] = useState(
    initialVariant?.id ?? "",
  );
  const [quantity, setQuantity] = useState(1);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [addedToBag, setAddedToBag] = useState(false);

  const selectedVariant = availableVariants.find(
    (variant) => variant.id === selectedVariantId,
  );

  const selectedColor = selectedVariant?.color.name;

  const colors = Array.from(
    new Map(
      availableVariants.map((variant) => [
        variant.color.name,
        variant.color,
      ]),
    ).values(),
  );

  const sizesForSelectedColor = availableVariants.filter(
    (variant) => variant.color.name === selectedColor,
  );

  // Show images that match the selected colour.
  // Fall back to the full gallery if no colour-specific images exist.
  const imagesForSelectedColor = selectedColor
    ? product.images.filter((image) =>
        image.alt?.toLowerCase().includes(selectedColor.toLowerCase()),
      )
    : [];

  const displayedImages =
    imagesForSelectedColor.length > 0
      ? imagesForSelectedColor
      : product.images;

  const productImage = displayedImages[selectedImageIndex];

  const totalStock = availableVariants.reduce(
    (total, variant) => total + variant.stock,
    0,
  );

  const handleColorChange = (colorName: string) => {
    const matchingVariant = availableVariants.find(
      (variant) =>
        variant.color.name === colorName && variant.stock > 0,
    );

    const fallbackVariant = availableVariants.find(
      (variant) => variant.color.name === colorName,
    );

    const nextVariant = matchingVariant ?? fallbackVariant;

    if (nextVariant) {
      setSelectedVariantId(nextVariant.id);
      setSelectedImageIndex(0);
      setQuantity(1);
      setAddedToBag(false);
    }
  };

  const handleSizeChange = (variantId: string) => {
    setSelectedVariantId(variantId);
    setQuantity(1);
    setAddedToBag(false);
  };

  const handleAddToBag = () => {
    if (!selectedVariant || selectedVariant.stock <= 0) return;

    addItem(product, selectedVariant, quantity);
    setAddedToBag(true);
  };

  const increaseQuantity = () => {
    if (!selectedVariant) return;

    setQuantity((current) =>
      Math.min(current + 1, selectedVariant.stock),
    );
    setAddedToBag(false);
  };

  const decreaseQuantity = () => {
    setQuantity((current) => Math.max(1, current - 1));
    setAddedToBag(false);
  };

  const formattedCategory = product.category.replace("-", " ");

  return (
    <>
      <StoreFrontHeader />

      <main className="min-h-screen bg-background">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <nav className="mb-8 text-xs text-muted">
            <Link href="/" className="transition-colors hover:text-foreground">
              Home
            </Link>
            <span className="mx-2">/</span>
            <span className="capitalize">{formattedCategory}</span>
            <span className="mx-2">/</span>
            <span className="text-foreground">{product.name}</span>
          </nav>

          <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
            <section>
              <div className="relative aspect-[3/4] overflow-hidden bg-surface-muted">
                {productImage ? (
                  <Image
                    src={productImage.url}
                    alt={productImage.alt || product.name}
                    fill
                    priority
                    unoptimized
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    className="object-cover"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-sm text-muted">
                    Image unavailable
                  </div>
                )}
              </div>

              {displayedImages.length > 1 && (
                <div className="mt-4 grid grid-cols-4 gap-3">
                  {displayedImages.map((image, index) => (
                    <button
                      key={image.id}
                      type="button"
                      onClick={() => setSelectedImageIndex(index)}
                      aria-label={`View product image ${index + 1}`}
                      className={`relative aspect-[3/4] overflow-hidden bg-surface-muted ${
                        selectedImageIndex === index
                          ? "ring-2 ring-foreground"
                          : "opacity-70 hover:opacity-100"
                      }`}
                    >
                      <Image
                        src={image.url}
                        alt={image.alt || product.name}
                        fill
                        unoptimized
                        sizes="25vw"
                        className="object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </section>

            <section className="lg:sticky lg:top-8 lg:h-fit">
              <p className="text-xs uppercase tracking-[0.2em] text-muted">
                {product.collection} collection
              </p>

              <h1 className="mt-3 text-3xl font-medium tracking-tight text-foreground sm:text-4xl">
                {product.name}
              </h1>

              <p className="mt-4 text-xl font-medium text-foreground">
                {currencyFormatter.format(product.price)}
              </p>

              <div className="my-7 border-t border-border" />

              <p className="text-sm leading-7 text-muted">
                {product.description}
              </p>

              <div className="mt-8">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-foreground">
                    Colour
                  </p>
                  <p className="text-sm text-muted">
                    {selectedVariant?.color.name ?? "Unavailable"}
                  </p>
                </div>

                <div className="mt-3 flex flex-wrap gap-3">
                  {colors.map((color) => {
                    const isSelected = selectedColor === color.name;

                    return (
                      <button
                        key={color.name}
                        type="button"
                        onClick={() => handleColorChange(color.name)}
                        aria-label={`Select ${color.name}`}
                        aria-pressed={isSelected}
                        className={`flex h-10 w-10 items-center justify-center rounded-full border ${
                          isSelected
                            ? "border-foreground"
                            : "border-border"
                        }`}
                      >
                        <span
                          className="h-7 w-7 rounded-full border border-black/10"
                          style={{ backgroundColor: color.hex }}
                        />
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="mt-8">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-foreground">
                    Size
                  </p>
                  <p className="text-xs text-muted">
                    Select your size
                  </p>
                </div>

                <div className="mt-3 grid grid-cols-4 gap-3">
                  {sizesForSelectedColor.map((variant) => {
                    const isSelected =
                      selectedVariantId === variant.id;
                    const isUnavailable = variant.stock <= 0;

                    return (
                      <button
                        key={variant.id}
                        type="button"
                        disabled={isUnavailable}
                        onClick={() => handleSizeChange(variant.id)}
                        aria-pressed={isSelected}
                        className={`border py-3 text-sm transition-colors ${
                          isSelected
                            ? "border-foreground bg-foreground text-white"
                            : "border-border text-foreground hover:border-foreground"
                        } ${
                          isUnavailable
                            ? "cursor-not-allowed opacity-30 line-through"
                            : ""
                        }`}
                      >
                        {variant.size}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="mt-8">
                {totalStock <= 0 ? (
                  <p className="text-sm font-medium text-red-600">
                    Out of stock
                  </p>
                ) : selectedVariant?.stock ? (
                  <p className="text-sm text-muted">
                    {selectedVariant.stock} available in this size
                  </p>
                ) : (
                  <p className="text-sm text-red-600">
                    This size is unavailable
                  </p>
                )}
              </div>

              <div className="mt-6 flex gap-4">
                <div className="flex h-14 items-center border border-border">
                  <button
                    type="button"
                    onClick={decreaseQuantity}
                    disabled={quantity <= 1}
                    aria-label="Decrease quantity"
                    className="px-3 disabled:opacity-30"
                  >
                    <Minus size={16} />
                  </button>

                  <span className="min-w-8 text-center text-sm">
                    {quantity}
                  </span>

                  <button
                    type="button"
                    onClick={increaseQuantity}
                    disabled={
                      !selectedVariant ||
                      quantity >= selectedVariant.stock
                    }
                    aria-label="Increase quantity"
                    className="px-3 disabled:opacity-30"
                  >
                    <Plus size={16} />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleAddToBag}
                  disabled={
                    !selectedVariant || selectedVariant.stock <= 0
                  }
                  className="flex h-14 flex-1 items-center justify-center gap-3 bg-foreground px-5 text-sm font-medium text-white transition-colors hover:bg-accent disabled:cursor-not-allowed disabled:opacity-40"
                >
                  {addedToBag ? (
                    <CheckCircle size={18} />
                  ) : (
                    <ShoppingBag size={18} />
                  )}

                  {addedToBag ? "Added to Bag" : "Add to Bag"}
                </button>
              </div>

              {addedToBag && (
                <div
                  role="status"
                  className="mt-4 flex items-center justify-between gap-4 border border-border bg-surface p-4"
                >
                  <div>
                    <p className="text-sm font-medium text-foreground">
                      Successfully added to your bag.
                    </p>
                    <p className="mt-1 text-xs text-muted">
                      {quantity} {quantity === 1 ? "item" : "items"} added.
                    </p>
                  </div>

                  <Link
                    href="/cart"
                    className="shrink-0 text-sm font-medium text-foreground underline underline-offset-4 transition-colors hover:text-accent"
                  >
                    View Shopping Bag
                  </Link>
                </div>
              )}

              <div className="mt-8 border-t border-border pt-6">
                <p className="text-sm leading-6 text-muted">
                  Designed for everyday wear. Style it your way with
                  KOMPLEX CLOTHING.
                </p>
              </div>
            </section>
          </div>
        </div>
      </main>

      <StoreFrontFooter />
    </>
  );
}
