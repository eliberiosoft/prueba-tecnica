import { ProductForm } from '@/components/products/product-form';
import { ProductNotFound } from '@/components/products/product-not-found';
import { findProduct, getCategories, getSubcategories } from '@/lib/api-server';
import { requireProductManager } from '@/lib/server-session';
import type { ProductInput, ProductResponse } from '@/lib/types';

interface EditProductPageProps {
  params: Promise<{ id: string }>;
}

function toProductInput(product: ProductResponse): ProductInput {
  return {
    upcCode: product.upcCode,
    upcDescription: product.upcDescription ?? '',
    categoryCode: product.categoryCode,
    subCategoryCode: product.subCategoryCode,
  };
}

export default async function EditProductPage({ params }: EditProductPageProps) {
  const { id } = await params;
  await requireProductManager();
  const product = await findProduct(id);
  if (!product) {
    return <ProductNotFound />;
  }
  const [categories, subcategories] = await Promise.all([
    getCategories(),
    getSubcategories(product.categoryCode),
  ]);

  return (
    <main>
      <h1>Editar producto</h1>
      <ProductForm
        productId={product.id}
        initialValues={toProductInput(product)}
        categories={categories}
        initialSubcategories={subcategories}
      />
    </main>
  );
}
