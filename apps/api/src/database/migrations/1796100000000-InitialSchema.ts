import type { MigrationInterface, QueryRunner } from 'typeorm';

export class InitialSchema1796100000000 implements MigrationInterface {
  name = 'InitialSchema1796100000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE categories (
        code varchar(20) PRIMARY KEY,
        name varchar(100) NOT NULL
      )`);
    await queryRunner.query(`
      CREATE TABLE subcategories (
        code varchar(30) PRIMARY KEY,
        category_code varchar(20) NOT NULL REFERENCES categories (code),
        CONSTRAINT chk_subcategories_prefix CHECK (code LIKE category_code || '-%')
      )`);
    await queryRunner.query(
      'CREATE INDEX idx_subcategories_category_code ON subcategories (category_code)',
    );
    await queryRunner.query(`
      CREATE TABLE products (
        id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
        upc_code varchar(12) NOT NULL,
        upc_description varchar(255),
        subcategory_code varchar(30) NOT NULL REFERENCES subcategories (code),
        source_id integer,
        date_added timestamptz NOT NULL,
        updated_date timestamptz NOT NULL,
        added_by varchar(100) NOT NULL,
        modified_by varchar(100) NOT NULL,
        CONSTRAINT uq_products_upc_code UNIQUE (upc_code),
        CONSTRAINT chk_products_upc_code CHECK (upc_code ~ '^[0-9]{12}$')
      )`);
    await queryRunner.query(
      'CREATE INDEX idx_products_subcategory_code ON products (subcategory_code)',
    );
    await queryRunner.query(
      'CREATE INDEX idx_products_updated_date ON products (updated_date DESC, id DESC)',
    );
    await queryRunner.query(`
      CREATE TABLE import_rows (
        id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
        fingerprint char(64) NOT NULL,
        line_number integer NOT NULL,
        raw text NOT NULL,
        source_id varchar(50),
        status varchar(20) NOT NULL,
        reasons text[] NOT NULL DEFAULT '{}',
        product_id integer REFERENCES products (id) ON DELETE SET NULL,
        processed_at timestamptz NOT NULL DEFAULT now(),
        CONSTRAINT uq_import_rows_fingerprint UNIQUE (fingerprint),
        CONSTRAINT chk_import_rows_status
          CHECK (status IN ('LOADED', 'NORMALIZED', 'WARNING', 'REJECTED'))
      )`);
    await queryRunner.query(`
      CREATE TABLE users (
        id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
        username varchar(100) NOT NULL,
        password_hash varchar(255) NOT NULL,
        role varchar(20) NOT NULL,
        created_at timestamptz NOT NULL DEFAULT now(),
        CONSTRAINT uq_users_username UNIQUE (username),
        CONSTRAINT chk_users_role CHECK (role IN ('admin', 'manager'))
      )`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP TABLE users');
    await queryRunner.query('DROP TABLE import_rows');
    await queryRunner.query('DROP TABLE products');
    await queryRunner.query('DROP TABLE subcategories');
    await queryRunner.query('DROP TABLE categories');
  }
}
