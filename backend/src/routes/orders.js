const express = require('express');
const { body } = require('express-validator');
const router = express.Router();

const {
  createOrder,
  getMyOrders,
  getOrder,
  cancelOrder,
} = require('../controllers/orderController');
const { protect } = require('../middleware/auth');
const { validate } = require('../middleware/validate');

// All order routes require authentication
router.use(protect);

router.post(
  '/',
  [
    body('items').isArray({ min: 1 }).withMessage('Items must be a non-empty array'),
    body('items.*.productId').notEmpty().withMessage('Product ID required'),
    body('items.*.quantity').isInt({ min: 1 }).withMessage('Quantity must be at least 1'),
    body('shippingAddress.fullName').notEmpty().withMessage('Full name required'),
    body('shippingAddress.address').notEmpty().withMessage('Address required'),
    body('shippingAddress.city').notEmpty().withMessage('City required'),
    body('shippingAddress.state').notEmpty().withMessage('State required'),
    body('shippingAddress.zipCode').notEmpty().withMessage('Zip code required'),
    body('shippingAddress.phone').notEmpty().withMessage('Phone required'),
    body('paymentMethod').isIn(['cod', 'card', 'wallet']).withMessage('Invalid payment method'),
  ],
  validate,
  createOrder
);

router.get('/my', getMyOrders);
router.get('/:id', getOrder);
router.put('/:id/cancel', cancelOrder);

module.exports = router;
