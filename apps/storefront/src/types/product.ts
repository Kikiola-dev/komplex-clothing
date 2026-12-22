
export type ProductCategory =
  | "hoodies"
  | "t-shirts"
  | "shirts"
  | "tanks"
  | "crop-tops"
  | "joggers"
  | "shorts"
  | "sets"
  | "accessories";

export type ProductCollection = "men" | "women" | "unisex";

export type ProductStatus = "active" | "inactive";

export interface ProductImage {
  id: string;
  url: string;
  alt: string;
}

export interface ProductColor {
  name: string;
  hex: string;
}

export interface ProductVariant {
  id: string;
  size: string;
  color: ProductColor;
  stock: number;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  description: string;
  category: ProductCategory;
  collection: ProductCollection;
  price: number;
  compareAtPrice?: number;
  createdAt?: string;
  isNew?: boolean;
  images: ProductImage[];
  variants: ProductVariant[];
  status: ProductStatus;
  isFeatured: boolean;
}
