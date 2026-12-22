
import { supabase } from "@/lib/supabase/client";

import type {
  Product,
  ProductCollection,
} from "@/types/product";

interface ProductRow {
  id: string;
  name: string;
  slug: string;
  description: string;
  category: Product["category"];
  collection: ProductCollection;
  price: number;
  status: Product["status"];
  is_featured: boolean;
  created_at: string;
  product_images: {
    id: string;
    image_url: string;
    alt_text: string | null;
    display_order: number;
  }[];
  product_variants: {
    id: string;
    size: string;
    color_name: string;
    color_hex: string;
    stock: number;
  }[];
}

async function fetchProducts(): Promise<Product[]> {
  const { data, error } = await supabase
    .from("products")
    .select(`
      id,
      name,
      slug,
      description,
      category,
      collection,
      price,
      status,
      is_featured,
      created_at,
      product_images (
        id,
        image_url,
        alt_text,
        display_order
      ),
      product_variants (
        id,
        size,
        color_name,
        color_hex,
        stock
      )
    `)
    .eq("status", "active")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error fetching products:", error);
    throw new Error("Unable to load products.");
  }

  const rows = (data ?? []) as unknown as ProductRow[];

  return rows.map((row) => ({
    id: row.id,
    name: row.name,
    slug: row.slug,
    description: row.description,
    category: row.category,
    collection: row.collection,
    price: Number(row.price),
    createdAt: row.created_at,
    status: row.status,
    isFeatured: row.is_featured,

    images: [...(row.product_images ?? [])]
      .sort((a, b) => a.display_order - b.display_order)
      .map((image) => ({
        id: image.id,
        url: image.image_url,
        alt: image.alt_text ?? row.name,
      })),

    variants: (row.product_variants ?? []).map((variant) => ({
      id: variant.id,
      size: variant.size,
      color: {
        name: variant.color_name,
        hex: variant.color_hex,
      },
      stock: variant.stock,
    })),
  }));
}

export async function getProducts(): Promise<Product[]> {
  return fetchProducts();
}

export async function getProductBySlug(
  slug: string,
): Promise<Product | undefined> {
  const products = await fetchProducts();

  return products.find((product) => product.slug === slug);
}

export async function getFeaturedProducts(): Promise<Product[]> {
  const products = await fetchProducts();

  return products.filter((product) => product.isFeatured);
}

export async function getProductsByCollection(
  collection: ProductCollection,
): Promise<Product[]> {
  const products = await fetchProducts();

  return products.filter(
    (product) =>
      product.collection === collection ||
      product.collection === "unisex",
  );
}

export function getTotalProductStock(product: Product): number {
  return product.variants.reduce(
    (total, variant) => total + variant.stock,
    0,
  );
}
