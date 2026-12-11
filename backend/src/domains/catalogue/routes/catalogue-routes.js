import express from 'express';

export function createCatalogueRoutes(catalogueController) {
  const router = express.Router();
  router.get('/categories', catalogueController.categories);
  router.get('/products', catalogueController.listProducts);
  router.get('/products/:id', catalogueController.productDetail);
  return router;
}
