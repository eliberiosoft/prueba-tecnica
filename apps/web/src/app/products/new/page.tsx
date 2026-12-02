import { ProductForm } from '@/components/products/product-form';
import { PAGE_CONTAINER, PAGE_TITLE } from '@/components/ui/styles';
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
    <main className={PAGE_CONTAINER}>
      <h1 className={`mb-6 ${PAGE_TITLE}`}>Nuevo producto</h1>
      <ProductForm
        initialValues={EMPTY_PRODUCT}
        categories={categories}
        initialSubcategories={[]}
      />
    </main>
  );
}
