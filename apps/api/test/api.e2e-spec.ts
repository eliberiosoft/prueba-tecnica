import { type INestApplication, Logger } from '@nestjs/common';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import request from 'supertest';
import type { App } from 'supertest/types';
import { ApiModule } from '../src/api.module';
import { CategoriesRepository } from '../src/categories/categories.repository';
import { Category } from '../src/categories/category.entity';
import { SubCategory } from '../src/categories/subcategory.entity';
import { configureHttpApp } from '../src/common/http/configure-http-app';
import { AppConfigModule } from '../src/config/config.module';
import type { ProductPageDto } from '../src/products/dto/product-page.dto';
import { SEARCH_MAX_LENGTH } from '../src/products/dto/product-query.dto';
import { Product } from '../src/products/product.entity';
import { type ProductSlice, ProductsRepository } from '../src/products/products.repository';
import { PasswordHasher } from '../src/users/password-hasher.service';
import { Role } from '../src/users/role.enum';
import { User } from '../src/users/user.entity';
import { UsersRepository } from '../src/users/users.repository';
import { InMemoryProductsRepository } from './fixtures/in-memory-products.repository.fixture';
import { buildProduct } from './fixtures/product.fixture';

const INVALID_CREDENTIALS = 'Usuario o contraseña incorrectos';
const newProduct = {
  upcCode: '123456789012',
  upcDescription: 'Agua Saborizada 600ml',
  categoryCode: 'BEB',
  subCategoryCode: 'BEB-ENE',
};

class FailingProductsRepository extends InMemoryProductsRepository {
  failListing = false;

  override findPage(
    ...args: Parameters<InMemoryProductsRepository['findPage']>
  ): Promise<ProductSlice> {
    return this.failListing
      ? Promise.reject(new Error('relation "products" does not exist'))
      : super.findPage(...args);
  }
}

async function buildUsersRepository(): Promise<Pick<UsersRepository, 'findByUsername'>> {
  const hasher = new PasswordHasher();
  const users = [
    Object.assign(new User(), {
      id: 1,
      username: 'admin@prueba.local',
      role: Role.Admin,
      passwordHash: await hasher.hash('Admin123!'),
    }),
    Object.assign(new User(), {
      id: 2,
      username: 'manager@prueba.local',
      role: Role.Manager,
      passwordHash: await hasher.hash('Manager123!'),
    }),
  ];
  return {
    findByUsername: (username) =>
      Promise.resolve(users.find((user) => user.username === username) ?? null),
  };
}

const categoriesRepository: Pick<
  CategoriesRepository,
  'findAllCategories' | 'categoryExists' | 'findSubCategory' | 'findSubCategoriesOf'
> = {
  findAllCategories: () =>
    Promise.resolve([Object.assign(new Category(), { code: 'BEB', name: 'BEB' })]),
  categoryExists: (code) => Promise.resolve(code === 'BEB'),
  findSubCategory: (code) =>
    Promise.resolve(
      code === 'BEB-ENE' ? Object.assign(new SubCategory(), { code, categoryCode: 'BEB' }) : null,
    ),
  findSubCategoriesOf: () => Promise.resolve([]),
};

describe('API (e2e)', () => {
  let app: INestApplication<App>;
  let products: FailingProductsRepository;
  let adminToken: string;
  let managerToken: string;

  async function login(username: string, password: string): Promise<request.Response> {
    return request(app.getHttpServer()).post('/auth/login').send({ username, password });
  }

  async function tokenFor(username: string, password: string): Promise<string> {
    const body: unknown = (await login(username, password)).body;
    if (
      typeof body !== 'object' ||
      body === null ||
      !('accessToken' in body) ||
      typeof body.accessToken !== 'string'
    ) {
      throw new Error(`No se pudo iniciar sesión como ${username}`);
    }
    return body.accessToken;
  }

  beforeAll(async () => {
    process.env.DATABASE_URL = 'postgresql://prueba:prueba@localhost:5432/pruebas';
    process.env.JWT_SECRET = 'e2e'.repeat(16);
    process.env.JWT_EXPIRES_IN = '1h';
    process.env.CSV_PATH = 'no-se-usa.csv';
    jest.spyOn(Logger.prototype, 'error').mockImplementation(() => undefined);
    products = new FailingProductsRepository();
    const moduleRef = await Test.createTestingModule({ imports: [AppConfigModule, ApiModule] })
      .overrideProvider(getRepositoryToken(User))
      .useValue({})
      .overrideProvider(getRepositoryToken(Category))
      .useValue({})
      .overrideProvider(getRepositoryToken(SubCategory))
      .useValue({})
      .overrideProvider(getRepositoryToken(Product))
      .useValue({})
      .overrideProvider(UsersRepository)
      .useValue(await buildUsersRepository())
      .overrideProvider(CategoriesRepository)
      .useValue(categoriesRepository)
      .overrideProvider(ProductsRepository)
      .useValue(products)
      .compile();
    const nestApp = moduleRef.createNestApplication<NestExpressApplication>({ bodyParser: false });
    configureHttpApp(nestApp);
    app = await nestApp.init();
    adminToken = await tokenFor('admin@prueba.local', 'Admin123!');
    managerToken = await tokenFor('manager@prueba.local', 'Manager123!');
  });

  afterAll(async () => {
    await app.close();
    jest.restoreAllMocks();
  });

  const server = (): App => app.getHttpServer();
  const asAdmin = (call: request.Test): request.Test =>
    call.set('Authorization', `Bearer ${adminToken}`);
  const asManager = (call: request.Test): request.Test =>
    call.set('Authorization', `Bearer ${managerToken}`);

  describe('autenticación', () => {
    it('devuelve un accessToken con credenciales válidas', async () => {
      const response = await login('admin@prueba.local', 'Admin123!');

      expect(response.status).toBe(200);
      expect(response.body).toEqual({ accessToken: expect.any(String) as string });
    });

    it('responde el mismo 401 para usuario inexistente y contraseña incorrecta', async () => {
      const unknownUser = await login('nadie@prueba.local', 'Admin123!');
      const wrongPassword = await login('admin@prueba.local', 'incorrecta');

      expect([unknownUser.status, wrongPassword.status]).toEqual([401, 401]);
      expect(unknownUser.body).toMatchObject({ message: INVALID_CREDENTIALS });
      expect(wrongPassword.body).toMatchObject({ message: INVALID_CREDENTIALS });
    });

    it('no acepta el login con credenciales en la URL', async () => {
      const response = await request(server()).get(
        '/auth/login?username=admin@prueba.local&password=Admin123!',
      );

      expect(response.status).toBe(404);
    });

    it('responde 401 a productos y categorías sin token', async () => {
      const [productsResponse, categoriesResponse] = await Promise.all([
        request(server()).get('/products'),
        request(server()).get('/categories'),
      ]);

      expect([productsResponse.status, categoriesResponse.status]).toEqual([401, 401]);
      expect(productsResponse.body).toMatchObject({ requestId: expect.any(String) as string });
    });

    it('no acepta el token en el cuerpo de la petición', async () => {
      const response = await request(server())
        .post('/products')
        .send({ ...newProduct, token: adminToken });

      expect(response.status).toBe(401);
    });
  });

  describe('permisos del manager', () => {
    it('puede consultar productos y categorías', async () => {
      expect((await asManager(request(server()).get('/products'))).status).toBe(200);
      expect((await asManager(request(server()).get('/categories'))).status).toBe(200);
    });

    it.each([
      ['POST', '/products'],
      ['PUT', '/products/1'],
      ['DELETE', '/products/1'],
    ])('recibe 403 en %s %s', async (method, path) => {
      const call =
        method === 'POST'
          ? request(server()).post(path)
          : method === 'PUT'
            ? request(server()).put(path)
            : request(server()).delete(path);

      const response = await asManager(call).send(newProduct);

      expect(response.status).toBe(403);
    });
  });

  describe('listado con búsqueda y filtros', () => {
    const milk = Object.assign(new SubCategory(), { code: 'LAC-LEC', categoryCode: 'LAC' });
    const extraProducts = [
      buildProduct({
        id: 101,
        upcCode: '750100000101',
        upcDescription: 'Leche Entera 1L',
        subCategoryCode: milk.code,
        subCategory: milk,
      }),
      buildProduct({ id: 102, upcCode: '750100000102', upcDescription: 'Galletas 50% Avena' }),
    ];

    beforeAll(() => extraProducts.forEach((product) => products.products.set(product.id, product)));
    afterAll(() => extraProducts.forEach((product) => products.products.delete(product.id)));

    const list = (query: Record<string, string>): request.Test =>
      asManager(request(server()).get('/products').query(query));

    it('responde 400 y no 500 a una página enorme', async () => {
      const response = await list({ page: '99999999999999999999' });

      expect(response.status).toBe(400);
      expect(response.body).toMatchObject({
        errors: [
          {
            field: 'page',
            message: expect.stringMatching(/page no puede ser mayor que/) as string,
          },
        ],
      });
    });
    const upcsOf = (response: request.Response): string[] =>
      (response.body as ProductPageDto).items.map((item) => item.upcCode);

    it('busca por texto en la descripción o en el UPC', async () => {
      const byDescription = await list({ search: 'leche' });
      const byUpc = await list({ search: '0693' });

      expect(byDescription.status).toBe(200);
      expect(upcsOf(byDescription)).toEqual(['750100000101']);
      expect(upcsOf(byUpc)).toEqual(['795106933306']);
    });

    it('normaliza la categoría a mayúsculas y cuenta el total con el filtro', async () => {
      const response = await list({ categoryCode: 'lac' });

      expect(response.status).toBe(200);
      expect(response.body).toMatchObject({ page: 1, pageSize: 20, total: 1 });
      expect(upcsOf(response)).toEqual(['750100000101']);
    });

    it('busca el % como un carácter y no como comodín', async () => {
      const response = await list({ search: '%' });

      expect(response.body).toMatchObject({ total: 1 });
      expect(upcsOf(response)).toEqual(['750100000102']);
    });

    it('responde 400 en español si la búsqueda supera el máximo', async () => {
      const response = await list({ search: 'a'.repeat(SEARCH_MAX_LENGTH + 1) });

      expect(response.status).toBe(400);
      expect(response.body).toMatchObject({
        errors: [{ field: 'search', message: 'search no puede superar 100 caracteres' }],
      });
    });
  });

  describe('gestión del admin', () => {
    it('responde 400 indicando el campo obligatorio que falta', async () => {
      const { upcCode: _upc, ...withoutUpc } = newProduct;

      const response = await asAdmin(request(server()).post('/products')).send(withoutUpc);

      expect(response.status).toBe(400);
      expect(response.body).toMatchObject({
        errors: expect.arrayContaining([
          { field: 'upcCode', message: 'El código UPC es obligatorio' },
        ]) as unknown,
      });
    });

    it('crea un producto e ignora la auditoría enviada por el cliente', async () => {
      const response = await asAdmin(request(server()).post('/products')).send({
        ...newProduct,
        addedBy: 'falso',
        dateAdded: '2000-01-01T00:00:00Z',
      });

      expect(response.status).toBe(201);
      expect(response.body).toMatchObject({ addedBy: 'admin@prueba.local', categoryCode: 'BEB' });
      expect(response.body).not.toMatchObject({ dateAdded: '2000-01-01T00:00:00Z' });
    });

    it('responde 409 si el UPC ya existe', async () => {
      const response = await asAdmin(request(server()).post('/products')).send({
        ...newProduct,
        upcCode: '795106933306',
      });

      expect(response.status).toBe(409);
      expect(response.body).toEqual({
        statusCode: 409,
        message: 'El código UPC ya existe',
        requestId: expect.any(String) as string,
      });
    });

    it.each(['get', 'put', 'delete'] as const)(
      'responde 404 al hacer %s sobre un producto inexistente',
      async (method) => {
        const response = await asAdmin(request(server())[method]('/products/999')).send(newProduct);

        expect(response.status).toBe(404);
        expect(response.body).toMatchObject({ message: 'El producto no existe' });
      },
    );

    it('elimina con DELETE y el producto deja de existir', async () => {
      const deleted = await asAdmin(request(server()).delete('/products/1'));
      const afterwards = await asAdmin(request(server()).get('/products/1'));

      expect(deleted.status).toBe(204);
      expect(afterwards.status).toBe(404);
    });

    it('no existe la ruta GET /products/:id/delete', async () => {
      expect((await asAdmin(request(server()).get('/products/1/delete'))).status).toBe(404);
    });
  });

  describe('errores y cabeceras', () => {
    it('responde 500 genérico con requestId sin exponer el detalle', async () => {
      products.failListing = true;

      const response = await asAdmin(request(server()).get('/products'));
      products.failListing = false;

      expect(response.status).toBe(500);
      expect(response.body).toEqual({
        statusCode: 500,
        message: 'Ocurrió un error inesperado',
        requestId: expect.any(String) as string,
      });
      expect(JSON.stringify(response.body)).not.toContain('relation');
    });

    it('responde 400 en español a un JSON mal formado', async () => {
      const response = await request(server())
        .post('/auth/login')
        .set('Content-Type', 'application/json')
        .send('{"username":');

      expect(response.status).toBe(400);
      expect(response.body).toMatchObject({ message: 'La petición no tiene un formato válido' });
    });

    it('devuelve el X-Request-Id recibido', async () => {
      const response = await request(server())
        .get('/products')
        .set('X-Request-Id', '3f0c9a5be1d24c7f8a6b2d1e4c5f6a7b');

      expect(response.headers['x-request-id']).toBe('3f0c9a5be1d24c7f8a6b2d1e4c5f6a7b');
    });

    it('no envía cabeceras CORS a otro origen', async () => {
      const response = await asAdmin(request(server()).get('/products')).set(
        'Origin',
        'https://otro.example',
      );

      expect(response.headers['access-control-allow-origin']).toBeUndefined();
    });
  });
});
