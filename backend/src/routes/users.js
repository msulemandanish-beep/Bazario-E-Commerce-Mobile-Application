const express = require('express');
const router = express.Router();

const { toggleWishlist, getWishlist } = require('../controllers/userController');
const { protect } = require('../middleware/auth');

router.use(protect);

router.get('/wishlist', getWishlist);
router.post('/wishlist/:productId', toggleWishlist);

module.exports = router;
