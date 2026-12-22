
import { notFound } from "next/navigation";

import ProductDetails from "@/components/products/ProductDetails";
import { getProductBySlug } from "@/lib/products";

export const instant = false;

interface ProductPageProps {
  params: Promise<{ slug: string }>;
}

export default async function ProductPage({
  params,
}: ProductPageProps) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  if (!product) {
    notFound();
  }

  return <ProductDetails product={product} />;
}
