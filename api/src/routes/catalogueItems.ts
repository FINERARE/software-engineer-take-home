import { Router } from 'express';
import { findAll, getById, updateOne } from '../db';
import type { CatalogueItem } from '../types';

export const catalogueItemsRouter = Router();

const EDITABLE_FIELDS = ['quantity', 'cost', 'margin', 'disabled', 'entity'] as const;

catalogueItemsRouter.get('/', (req, res) => {
  const products = findAll('products');
  const suppliers = findAll('suppliers');
  const customers = findAll('customers');

  const items = findAll('catalogue-items').filter(item => !item.deletedAt);
  const productId = req.query.productId;
  const filtered = productId ? items.filter(item => item.productId === productId) : items;

  res.json(
    filtered.map(item => ({
      ...item,
      product: products.find(product => product._id === item.productId) ?? null,
      supplier: suppliers.find(supplier => supplier._id === item.supplierId) ?? null,
      customer: customers.find(customer => customer._id === item.customerId) ?? null
    }))
  );
});

catalogueItemsRouter.patch('/:id', (req, res) => {
  const item = getById('catalogue-items', req.params.id);
  if (!item || item.deletedAt) {
    res.status(404).json({ error: 'Item not found' });
    return;
  }

  const patch: Record<string, unknown> = {};
  for (const field of EDITABLE_FIELDS) {
    if (field in req.body) {
      patch[field] = req.body[field];
    }
  }

  if (patch.entity && !['UK', 'US'].includes(patch.entity as string)) {
    res.status(400).json({ error: 'Unknown entity' });
    return;
  }

  res.json(updateOne('catalogue-items', item._id, patch as Partial<CatalogueItem>));
});
