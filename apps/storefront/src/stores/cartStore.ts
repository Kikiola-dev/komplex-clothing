
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import type {
  Product,
  ProductColor,
  ProductVariant,
} from "@/types/product";

export interface CartItem {
  productId: string;
  variantId: string;
  slug: string;
  name: string;
  price: number;
  image: string;
  size: string;
  color: ProductColor;
  quantity: number;
  stock: number;
}

interface CartStore {
  items: CartItem[];

  addItem: (
    product: Product,
    variant: ProductVariant,
    quantity?: number,
  ) => void;

  removeItem: (productId: string, variantId: string) => void;

  updateQuantity: (
    productId: string,
    variantId: string,
    quantity: number,
  ) => void;

  clearCart: () => void;
}

export const useCartStore = create<CartStore>()(
  persist(
    (set) => ({
      items: [],

      addItem: (product, variant, quantity = 1) => {
        if (quantity <= 0 || variant.stock <= 0) return;

        set((state) => {
          const existingItem = state.items.find(
            (item) =>
              item.productId === product.id &&
              item.variantId === variant.id,
          );

          if (existingItem) {
            return {
              items: state.items.map((item) =>
                item.productId === product.id &&
                item.variantId === variant.id
                  ? {
                      ...item,
                      quantity: Math.min(
                        item.quantity + quantity,
                        variant.stock,
                      ),
                    }
                  : item,
              ),
            };
          }

          const newItem: CartItem = {
            productId: product.id,
            variantId: variant.id,
            slug: product.slug,
            name: product.name,
            price: product.price,
            image: product.images[0]?.url ?? "",
            size: variant.size,
            color: variant.color,
            quantity: Math.min(quantity, variant.stock),
            stock: variant.stock,
          };

          return {
            items: [...state.items, newItem],
          };
        });
      },

      removeItem: (productId, variantId) => {
        set((state) => ({
          items: state.items.filter(
            (item) =>
              !(
                item.productId === productId &&
                item.variantId === variantId
              ),
          ),
        }));
      },

      updateQuantity: (productId, variantId, quantity) => {
        if (quantity <= 0) return;

        set((state) => ({
          items: state.items.map((item) =>
            item.productId === productId &&
            item.variantId === variantId
              ? {
                  ...item,
                  quantity: Math.min(quantity, item.stock),
                }
              : item,
          ),
        }));
      },

      clearCart: () => set({ items: [] }),
    }),
    {
      name: "komplex-shopping-bag",
      storage: createJSONStorage(() => localStorage),
    },
  ),
);
