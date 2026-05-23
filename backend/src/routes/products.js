const express = require('express');
const router = express.Router();

const {
  getProducts,
  getProduct,
  searchProducts,
  getFeatured,
  getCategories,
} = require('../controllers/productController');

// ─── Public Product Routes ─────────────────────────────────────────────────────
router.get('/', getProducts);
router.get('/search', searchProducts);
router.get('/featured', getFeatured);
router.get('/categories', getCategories);
router.get('/:id', getProduct);

module.exports = router;
