
"use client";

import { useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

import ProductCard from "@/components/products/ProductCard";
import type {
  Product,
  ProductCategory,
  ProductCollection,
} from "@/types/product";

interface ShopContentProps {
  products: Product[];
}

type SortOption = "newest" | "price-low" | "price-high";
type GenderFilter = "all" | "men" | "women";
type CategoryFilter = ProductCategory | "tops" | "bottoms" | "all";

const categoryGroups: {
  label: string;
  value: "tops" | "bottoms";
  categories: {
    label: string;
    value: ProductCategory;
  }[];
}[] = [
  {
    label: "TOPS",
    value: "tops",
    categories: [
      { label: "Tees", value: "t-shirts" },
      { label: "Tanks", value: "tanks" },
      { label: "Crop Tops", value: "crop-tops" },
      { label: "Hoodies", value: "hoodies" },
      { label: "Shirts", value: "shirts" },
    ],
  },
  {
    label: "BOTTOMS",
    value: "bottoms",
    categories: [
      { label: "Joggers", value: "joggers" },
      { label: "Shorts", value: "shorts" },
    ],
  },
];

const standaloneCategories: {
  label: string;
  value: ProductCategory;
}[] = [
  { label: "Sets", value: "sets" },
  { label: "Accessories", value: "accessories" },
];

const genderOptions: {
  label: string;
  value: GenderFilter;
}[] = [
  { label: "All", value: "all" },
  { label: "Men", value: "men" },
  { label: "Women", value: "women" },
];

function matchesGender(
  product: Product,
  gender: GenderFilter,
): boolean {
  if (gender === "all") {
    return true;
  }

  return (
    product.collection === gender ||
    product.collection === "unisex"
  );
}

function matchesCategory(
  product: Product,
  category: CategoryFilter,
): boolean {
  if (category === "all") {
    return true;
  }

  if (category === "tops") {
    return categoryGroups
      .find((group) => group.value === "tops")
      ?.categories.some(
        (item) => item.value === product.category,
      ) ?? false;
  }

  if (category === "bottoms") {
    return categoryGroups
      .find((group) => group.value === "bottoms")
      ?.categories.some(
        (item) => item.value === product.category,
      ) ?? false;
  }

  return product.category === category;
}

function isNewArrival(product: Product): boolean {
  if (product.isNew === true) {
    return true;
  }

  if (!product.createdAt) {
    return false;
  }

  const createdDate = new Date(product.createdAt);

  if (Number.isNaN(createdDate.getTime())) {
    return false;
  }

  const now = new Date();
  const daysSinceCreated =
    (now.getTime() - createdDate.getTime()) /
    (1000 * 60 * 60 * 24);

  return daysSinceCreated >= 0 && daysSinceCreated <= 30;
}

function isOnSale(product: Product): boolean {
  return (
    product.compareAtPrice !== undefined &&
    product.compareAtPrice > product.price
  );
}

function isCategoryFilter(value: string | null): value is CategoryFilter {
  if (!value) {
    return false;
  }

  return (
    value === "tops" ||
    value === "bottoms" ||
    value === "hoodies" ||
    value === "t-shirts" ||
    value === "shirts" ||
    value === "tanks" ||
    value === "crop-tops" ||
    value === "joggers" ||
    value === "shorts" ||
    value === "sets" ||
    value === "accessories"
  );
}

function isSortOption(value: string | null): value is SortOption {
  return (
    value === "newest" ||
    value === "price-low" ||
    value === "price-high"
  );
}

function getGenderFromParams(
  genderParam: string | null,
  collectionParam: string | null,
): GenderFilter {
  const value = genderParam ?? collectionParam;

  if (value === "men" || value === "women") {
    return value;
  }

  return "all";
}

export default function ShopContent({
  products,
}: ShopContentProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [expandedGroups, setExpandedGroups] = useState<string[]>([
    "tops",
    "bottoms",
  ]);

  const selectedGender = getGenderFromParams(
    searchParams.get("gender"),
    searchParams.get("collection"),
  );

  const categoryParam = searchParams.get("category");

  const selectedCategory: CategoryFilter = isCategoryFilter(categoryParam)
    ? categoryParam
    : "all";

  const newArrivalsOnly = searchParams.get("new") === "true";
  const saleOnly = searchParams.get("sale") === "true";

  const sortParam = searchParams.get("sort");

  const sortOption: SortOption = isSortOption(sortParam)
    ? sortParam
    : "newest";

  function updateSearchParams(
    updates: Record<string, string | null>,
  ) {
    const params = new URLSearchParams(searchParams.toString());

    Object.entries(updates).forEach(([key, value]) => {
      if (value === null) {
        params.delete(key);
      } else {
        params.set(key, value);
      }
    });

    // Use the new gender parameter instead of the old collection parameter.
    if ("gender" in updates) {
      params.delete("collection");
    }

    const query = params.toString();

    router.push(query ? `${pathname}?${query}` : pathname, {
      scroll: false,
    });
  }

  function clearFilters() {
    updateSearchParams({
      gender: null,
      collection: null,
      category: null,
      new: null,
      sale: null,
      sort: null,
    });

    setMobileFiltersOpen(false);
  }

  function handleGenderChange(gender: GenderFilter) {
    const categoryStillAvailable =
      selectedCategory === "all" ||
      products.some(
        (product) =>
          matchesGender(product, gender) &&
          matchesCategory(product, selectedCategory),
      );

    updateSearchParams({
      gender: gender === "all" ? null : gender,
      collection: null,
      category: categoryStillAvailable
        ? selectedCategory === "all"
          ? null
          : selectedCategory
        : null,
    });
  }

  function handleCategoryChange(category: CategoryFilter) {
    updateSearchParams({
      category: category === "all" ? null : category,
    });

    setMobileFiltersOpen(false);
  }

  function toggleGroup(group: string) {
    setExpandedGroups((current) =>
      current.includes(group)
        ? current.filter((item) => item !== group)
        : [...current, group],
    );
  }

  const genderProducts = useMemo(
    () =>
      products.filter((product) =>
        matchesGender(product, selectedGender),
      ),
    [products, selectedGender],
  );

  const availableCategories = useMemo(
    () =>
      genderProducts.map((product) => product.category),
    [genderProducts],
  );

  const hasCategory = (category: ProductCategory) =>
    availableCategories.includes(category);

  const hasTops = categoryGroups
    .find((group) => group.value === "tops")
    ?.categories.some((item) => hasCategory(item.value)) ?? false;

  const hasBottoms = categoryGroups
    .find((group) => group.value === "bottoms")
    ?.categories.some((item) => hasCategory(item.value)) ?? false;

  const hasNewArrivals = genderProducts.some(isNewArrival);
  const hasSaleProducts = genderProducts.some(isOnSale);

  const filteredProducts = useMemo(() => {
    const result = products.filter((product) => {
      return (
        matchesGender(product, selectedGender) &&
        matchesCategory(product, selectedCategory) &&
        (!newArrivalsOnly || isNewArrival(product)) &&
        (!saleOnly || isOnSale(product))
      );
    });

    if (sortOption === "price-low") {
      return [...result].sort((a, b) => a.price - b.price);
    }

    if (sortOption === "price-high") {
      return [...result].sort((a, b) => b.price - a.price);
    }

    return [...result].sort((a, b) => {
      const firstDate = a.createdAt
        ? Date.parse(a.createdAt)
        : Number.NaN;

      const secondDate = b.createdAt
        ? Date.parse(b.createdAt)
        : Number.NaN;

      const firstHasDate = Number.isFinite(firstDate);
      const secondHasDate = Number.isFinite(secondDate);

      if (firstHasDate && secondHasDate) {
        return secondDate - firstDate;
      }

      if (firstHasDate !== secondHasDate) {
        return firstHasDate ? -1 : 1;
      }

      return 0;
    });
  }, [
    products,
    selectedGender,
    selectedCategory,
    newArrivalsOnly,
    saleOnly,
    sortOption,
  ]);

  const hasActiveFilters =
    selectedGender !== "all" ||
    selectedCategory !== "all" ||
    newArrivalsOnly ||
    saleOnly;

  const titleParts = [
    selectedGender === "all"
      ? null
      : selectedGender.toUpperCase(),
    selectedCategory === "all"
      ? null
      : selectedCategory.toUpperCase(),
    newArrivalsOnly ? "NEW ARRIVALS" : null,
    saleOnly ? "SALE" : null,
  ].filter(Boolean);

  function renderCategoryNavigation() {
    return (
      <nav aria-label="Shop categories" className="space-y-7">
        <button
          type="button"
          onClick={() => handleCategoryChange("all")}
          className={`block text-xs font-semibold uppercase tracking-[0.14em] transition-colors ${
            selectedCategory === "all" &&
            !newArrivalsOnly &&
            !saleOnly
              ? "text-foreground"
              : "text-muted hover:text-foreground"
          }`}
        >
          Shop All
        </button>

        {categoryGroups.map((group) => {
          const groupAvailable =
            group.value === "tops" ? hasTops : hasBottoms;

          if (!groupAvailable) {
            return null;
          }

          const expanded = expandedGroups.includes(group.value);
          const groupActive = selectedCategory === group.value;

          return (
            <div key={group.value}>
              <div className="flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => handleCategoryChange(group.value)}
                  className={`text-xs font-semibold uppercase tracking-[0.14em] transition-colors ${
                    groupActive
                      ? "text-foreground"
                      : "text-muted hover:text-foreground"
                  }`}
                >
                  {group.label}
                </button>

                <button
                  type="button"
                  onClick={() => toggleGroup(group.value)}
                  aria-label={`${
                    expanded ? "Collapse" : "Expand"
                  } ${group.label}`}
                  aria-expanded={expanded}
                  className="p-1 text-muted hover:text-foreground"
                >
                  <span aria-hidden="true">
                    {expanded ? "−" : "+"}
                  </span>
                </button>
              </div>

              {expanded && (
                <div className="mt-4 space-y-3 border-l border-border pl-4">
                  {group.categories
                    .filter((item) => hasCategory(item.value))
                    .map((item) => (
                      <button
                        key={item.value}
                        type="button"
                        onClick={() =>
                          handleCategoryChange(item.value)
                        }
                        className={`block text-xs transition-colors ${
                          selectedCategory === item.value
                            ? "font-semibold text-foreground"
                            : "text-muted hover:text-foreground"
                        }`}
                      >
                        {item.label}
                      </button>
                    ))}
                </div>
              )}
            </div>
          );
        })}

        {standaloneCategories
          .filter((item) => hasCategory(item.value))
          .map((item) => (
            <button
              key={item.value}
              type="button"
              onClick={() => handleCategoryChange(item.value)}
              className={`block text-xs font-semibold uppercase tracking-[0.14em] transition-colors ${
                selectedCategory === item.value
                  ? "text-foreground"
                  : "text-muted hover:text-foreground"
              }`}
            >
              {item.label}
            </button>
          ))}

        {hasNewArrivals && (
          <button
            type="button"
            onClick={() =>
              updateSearchParams({
                new: newArrivalsOnly ? null : "true",
                sale: null,
                category: null,
              })
            }
            className={`block text-xs font-semibold uppercase tracking-[0.14em] transition-colors ${
              newArrivalsOnly
                ? "text-foreground"
                : "text-muted hover:text-foreground"
            }`}
          >
            New Arrivals
          </button>
        )}

        {hasSaleProducts && (
          <button
            type="button"
            onClick={() =>
              updateSearchParams({
                sale: saleOnly ? null : "true",
                new: null,
                category: null,
              })
            }
            className={`block text-xs font-semibold uppercase tracking-[0.14em] transition-colors ${
              saleOnly
                ? "text-foreground"
                : "text-muted hover:text-foreground"
            }`}
          >
            Sale
          </button>
        )}
      </nav>
    );
  }

  function renderGenderFilters() {
    return (
      <div>
        <h3 className="mb-4 text-[10px] font-semibold uppercase tracking-[0.18em] text-muted">
          Gender
        </h3>

        <div className="flex flex-wrap gap-2">
          {genderOptions.map((option) => {
            const available =
              option.value === "all" ||
              products.some((product) =>
                matchesGender(product, option.value),
              );

            if (!available) {
              return null;
            }

            return (
              <button
                key={option.value}
                type="button"
                onClick={() => handleGenderChange(option.value)}
                aria-pressed={selectedGender === option.value}
                className={`border px-3 py-2 text-[10px] font-medium uppercase tracking-[0.1em] transition-colors ${
                  selectedGender === option.value
                    ? "border-foreground bg-foreground text-white"
                    : "border-border text-muted hover:border-foreground hover:text-foreground"
                }`}
              >
                {option.label}
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-background">
      {/* Shop introduction */}
      <section className="border-b border-border px-5 py-14 sm:px-8 sm:py-20 lg:px-12">
        <div className="mx-auto max-w-[1600px]">
          <p className="mb-4 text-[10px] font-semibold uppercase tracking-[0.25em] text-muted">
            THE KOMPLEX COLLECTION
          </p>

          <h1 className="text-4xl font-black uppercase tracking-[-0.07em] sm:text-6xl lg:text-7xl">
            {titleParts.length > 0
              ? titleParts.join(" / ")
              : "SHOP ALL"}
            <span className="text-accent">.</span>
          </h1>

          <p className="mt-5 max-w-xl text-sm leading-7 text-muted sm:text-base">
            Explore the KOMPLEX collection. Discover everyday
            essentials designed for comfort, confidence and
            individual expression.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-[1600px] px-5 py-8 sm:px-8 lg:px-12 lg:py-12">
        <div className="flex items-center justify-between border-b border-border pb-5 lg:hidden">
          <p className="text-xs text-muted">
            {filteredProducts.length}{" "}
            {filteredProducts.length === 1 ? "PRODUCT" : "PRODUCTS"}
          </p>

          <button
            type="button"
            onClick={() => setMobileFiltersOpen((open) => !open)}
            aria-expanded={mobileFiltersOpen}
            className="border border-border px-4 py-3 text-[10px] font-semibold uppercase tracking-[0.14em]"
          >
            {mobileFiltersOpen ? "Close Filters" : "Filter"}
          </button>
        </div>

        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[210px_minmax(0,1fr)] lg:gap-12">
          {/* Desktop sidebar */}
          <aside className="hidden lg:block">
            <div className="sticky top-8 space-y-10">
              <div>
                <h2 className="mb-6 text-[10px] font-semibold uppercase tracking-[0.2em] text-muted">
                  Categories
                </h2>
                {renderCategoryNavigation()}
              </div>

              <div className="border-t border-border pt-7">
                {renderGenderFilters()}
              </div>

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted underline underline-offset-4 hover:text-foreground"
                >
                  Clear Filters
                </button>
              )}
            </div>
          </aside>

          {/* Mobile filter panel */}
          {mobileFiltersOpen && (
            <div className="space-y-8 border-b border-border pb-8 lg:hidden">
              <div>
                <h2 className="mb-6 text-[10px] font-semibold uppercase tracking-[0.2em] text-muted">
                  Categories
                </h2>
                {renderCategoryNavigation()}
              </div>

              <div className="border-t border-border pt-7">
                {renderGenderFilters()}
              </div>

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted underline underline-offset-4 hover:text-foreground"
                >
                  Clear Filters
                </button>
              )}
            </div>
          )}

          {/* Products */}
          <div className="min-w-0">
            <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
              <p className="text-xs text-muted">
                {filteredProducts.length}{" "}
                {filteredProducts.length === 1
                  ? "PRODUCT"
                  : "PRODUCTS"}
              </p>

              <div className="flex items-center gap-4">
                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="hidden text-[10px] font-semibold uppercase tracking-[0.14em] text-muted hover:text-foreground sm:block"
                  >
                    Clear Filters
                  </button>
                )}

                <select
                  value={sortOption}
                  onChange={(event) =>
                    updateSearchParams({
                      sort:
                        event.target.value === "newest"
                          ? null
                          : event.target.value,
                    })
                  }
                  aria-label="Sort products"
                  className="border-b border-border bg-transparent py-2 text-xs text-foreground outline-none focus:border-foreground"
                >
                  <option value="newest">Newest</option>
                  <option value="price-low">
                    Price: Low to High
                  </option>
                  <option value="price-high">
                    Price: High to Low
                  </option>
                </select>
              </div>
            </div>

            {filteredProducts.length > 0 ? (
              <div className="grid grid-cols-1 gap-x-6 gap-y-12 min-[480px]:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3">
                {filteredProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                  />
                ))}
              </div>
            ) : (
              <div className="flex min-h-[300px] flex-col items-center justify-center text-center">
                <h2 className="text-xl font-semibold uppercase tracking-tight">
                  No products found
                </h2>

                <p className="mt-3 max-w-sm text-sm leading-6 text-muted">
                  There are no products matching these filters.
                  Try changing your selections.
                </p>

                <button
                  type="button"
                  onClick={clearFilters}
                  className="mt-6 bg-foreground px-6 py-3 text-[10px] font-semibold tracking-[0.15em] text-white transition-colors hover:bg-accent"
                >
                  VIEW ALL PRODUCTS
                </button>
              </div>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}
