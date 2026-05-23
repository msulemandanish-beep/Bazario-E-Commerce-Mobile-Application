const express = require('express');
const { body } = require('express-validator');
const router = express.Router();

const {
  createProduct,
  updateProduct,
  deleteProduct,
  adminGetProducts,
} = require('../controllers/productController');
const {
  adminGetOrders,
  updateOrderStatus,
} = require('../controllers/orderController');
const {
  adminGetUsers,
  adminGetUser,
  adminUpdateUser,
  getAnalytics,
} = require('../controllers/userController');
const { protect, requireAdmin } = require('../middleware/auth');
const { validate } = require('../middleware/validate');

// All admin routes require auth + admin role
router.use(protect, requireAdmin);

// ─── Products ─────────────────────────────────────────────────────────────────
router.get('/products', adminGetProducts);

router.post(
  '/products',
  [
    body('title').trim().notEmpty().withMessage('Title required'),
    body('description').trim().notEmpty().withMessage('Description required'),
    body('price').isFloat({ min: 0 }).withMessage('Valid price required'),
    body('category').trim().notEmpty().withMessage('Category required'),
    body('stock').isInt({ min: 0 }).withMessage('Valid stock required'),
  ],
  validate,
  createProduct
);

router.put('/products/:id', updateProduct);
router.delete('/products/:id', deleteProduct);

// ─── Orders ───────────────────────────────────────────────────────────────────
router.get('/orders', adminGetOrders);
router.put(
  '/orders/:id/status',
  [
    body('status')
      .isIn(['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'])
      .withMessage('Invalid status'),
  ],
  validate,
  updateOrderStatus
);

// ─── Users ────────────────────────────────────────────────────────────────────
router.get('/users', adminGetUsers);
router.get('/users/:id', adminGetUser);
router.put('/users/:id', adminUpdateUser);

// ─── Analytics ────────────────────────────────────────────────────────────────
router.get('/analytics', getAnalytics);

module.exports = router;
