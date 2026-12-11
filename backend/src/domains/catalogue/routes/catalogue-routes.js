import express from 'express';

export function createCatalogueRoutes(catalogueController) {
  const router = express.Router();
  router.get('/categories', catalogueController.categories);
  router.get('/categories/:slug', catalogueController.categoryDetail);
  router.get('/products', catalogueController.listProducts);
  router.get('/products/:id', catalogueController.productDetail);
  router.get('/stores', catalogueController.listStores);
  router.get('/stores/:slug', catalogueController.storeDetail);
  return router;
}
