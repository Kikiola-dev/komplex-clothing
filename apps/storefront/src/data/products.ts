
import type { Product } from "@/types/product";

export const products: Product[] = [
  {
    id: "product-001",
    name: "Essential Oversized Hoodie",
    slug: "essential-oversized-hoodie",
    description:
      "A premium oversized hoodie designed for everyday comfort and effortless streetwear styling.",
    category: "hoodies",
    collection: "unisex",
    price: 45000,
    images: [
      {
        id: "image-001",
        url: "https://images.unsplash.com/photo-1556821840-3a63f95609a7",
        alt: "Oversized hoodie",
      },
    ],
    variants: [
      {
        id: "variant-001",
        size: "S",
        color: { name: "Black", hex: "#151515" },
        stock: 8,
      },
      {
        id: "variant-002",
        size: "M",
        color: { name: "Black", hex: "#151515" },
        stock: 12,
      },
      {
        id: "variant-003",
        size: "L",
        color: { name: "Black", hex: "#151515" },
        stock: 6,
      },
    ],
    status: "active",
    isFeatured: true,
  },
  {
    id: "product-002",
    name: "Minimal Graphic Tee",
    slug: "minimal-graphic-tee",
    description:
      "A clean everyday T-shirt with a relaxed fit and understated graphic detailing.",
    category: "t-shirts",
    collection: "men",
    price: 22000,
    images: [
      {
        id: "image-002",
        url: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab",
        alt: "Minimal graphic T-shirt",
      },
    ],
    variants: [
      {
        id: "variant-004",
        size: "M",
        color: { name: "White", hex: "#F5F5F5" },
        stock: 10,
      },
      {
        id: "variant-005",
        size: "L",
        color: { name: "White", hex: "#F5F5F5" },
        stock: 7,
      },
    ],
    status: "active",
    isFeatured: true,
  },
  {
    id: "product-004",
    name: "Everyday Relaxed Joggers",
    slug: "everyday-relaxed-joggers",
    description:
      "Comfortable relaxed-fit joggers made for everyday movement and casual styling.",
    category: "joggers",
    collection: "unisex",
    price: 28000,
    images: [
      {
        id: "image-004",
        url: "https://images.unsplash.com/photo-1552902865-b72c031ac5ea",
        alt: "Relaxed fit joggers",
      },
    ],
    variants: [
      {
        id: "variant-008",
        size: "M",
        color: { name: "Grey", hex: "#858585" },
        stock: 8,
      },
      {
        id: "variant-009",
        size: "L",
        color: { name: "Grey", hex: "#858585" },
        stock: 4,
      },
    ],
    status: "active",
    isFeatured: true,
  },
  {
    id: "product-005",
    name: "Essential Everyday Shorts",
    slug: "essential-everyday-shorts",
    description:
      "Minimal everyday shorts with a comfortable fit and versatile styling.",
    category: "shorts",
    collection: "men",
    price: 18000,
    images: [
      {
        id: "image-005",
        url: "https://images.unsplash.com/photo-1591195853828-11db59a44f6b",
        alt: "Everyday shorts",
      },
    ],
    variants: [
      {
        id: "variant-010",
        size: "M",
        color: { name: "Black", hex: "#151515" },
        stock: 6,
      },
      {
        id: "variant-011",
        size: "L",
        color: { name: "Black", hex: "#151515" },
        stock: 10,
      },
    ],
    status: "active",
    isFeatured: false,
  },
];
