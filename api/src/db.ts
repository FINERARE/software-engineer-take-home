// Helpers for reading and writing the JSON files in api/data. Use them as they are.
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { CatalogueItem, Customer, EntityConfig, FxConfig, Product, Supplier } from './types';

const dataDir = join(dirname(fileURLToPath(import.meta.url)), '..', 'data');

type Collections = {
  products: Product;
  suppliers: Supplier;
  customers: Customer;
  'catalogue-items': CatalogueItem;
};

type CollectionName = keyof Collections;

const filePath = (name: string) => {
  return join(dataDir, `${name}.json`);
};

// Returns every document, including soft-deleted ones. Callers must filter on deletedAt themselves.
export const findAll = <N extends CollectionName>(name: N): Collections[N][] => {
  return JSON.parse(readFileSync(filePath(name), 'utf8'));
};

export const getById = <N extends CollectionName>(name: N, _id: string): Collections[N] | null => {
  const docs = findAll(name);
  return docs.find(doc => doc._id === _id) ?? null;
};

export const insertOne = <N extends CollectionName>(name: N, doc: Collections[N]): Collections[N] => {
  const docs = findAll(name);
  writeFileSync(filePath(name), JSON.stringify([...docs, doc], null, 2) + '\n');
  return doc;
};

export const updateOne = <N extends CollectionName>(
  name: N,
  _id: string,
  patch: Partial<Collections[N]>
): Collections[N] | null => {
  const docs = findAll(name);
  const index = docs.findIndex(doc => doc._id === _id);
  if (index === -1) {
    return null;
  }
  const updated = { ...docs[index], ...patch, updatedAt: new Date().toISOString() } as Collections[N];
  docs[index] = updated;
  writeFileSync(filePath(name), JSON.stringify(docs, null, 2) + '\n');
  return updated;
};

export const getEntities = (): EntityConfig[] => {
  return JSON.parse(readFileSync(filePath('entities'), 'utf8'));
};

export const getFx = (): FxConfig => {
  return JSON.parse(readFileSync(filePath('fx'), 'utf8'));
};
