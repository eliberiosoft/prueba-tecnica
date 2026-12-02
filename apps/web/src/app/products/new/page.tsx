import { ProductForm } from '@/components/products/product-form';
import { getCategories } from '@/lib/api-server';
import { requireProductManager } from '@/lib/server-session';
import type { ProductInput } from '@/lib/types';

const EMPTY_PRODUCT: ProductInput = {
  upcCode: '',
  upcDescription: '',
  categoryCode: '',
  subCategoryCode: '',
};

export default async function NewProductPage() {
  await requireProductManager();
  const categories = await getCategories();

  return (
    <main>
      <h1>Nuevo producto</h1>
      <ProductForm
        initialValues={EMPTY_PRODUCT}
        categories={categories}
        initialSubcategories={[]}
      />
    </main>
  );
}
