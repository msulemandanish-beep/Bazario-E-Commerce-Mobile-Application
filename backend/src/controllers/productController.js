const Product = require('../models/Product');
const { getPagination, paginatedResponse } = require('../middleware/validate');

// ─── Get All Products (with filters + pagination) ─────────────────────────────
exports.getProducts = async (req, res, next) => {
  try {
    const { page, limit, skip } = getPagination(req.query);
    const { category, minPrice, maxPrice, sortBy, search } = req.query;

    const filter = { isActive: true };
    if (category) filter.category = category.toLowerCase();
    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = Number(minPrice);
      if (maxPrice) filter.price.$lte = Number(maxPrice);
    }
    if (search) {
      filter.$text = { $search: search };
    }

    const sortMap = {
      price_asc: { price: 1 },
      price_desc: { price: -1 },
      newest: { createdAt: -1 },
      rating: { rating: -1 },
    };
    const sort = sortMap[sortBy] || { createdAt: -1 };

    const [products, total] = await Promise.all([
      Product.find(filter).sort(sort).skip(skip).limit(limit).lean(),
      Product.countDocuments(filter),
    ]);

    paginatedResponse(res, products, total, page, limit);
  } catch (err) {
    next(err);
  }
};

// ─── Get Single Product ───────────────────────────────────────────────────────
exports.getProduct = async (req, res, next) => {
  try {
    const product = await Product.findOne({ _id: req.params.id, isActive: true });
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }
    res.json({ success: true, data: product });
  } catch (err) {
    next(err);
  }
};

// ─── Search Products ──────────────────────────────────────────────────────────
exports.searchProducts = async (req, res, next) => {
  try {
    const { q, page: pageStr, limit: limitStr } = req.query;
    if (!q || q.trim().length < 2) {
      return res.status(400).json({ success: false, message: 'Search query must be at least 2 characters' });
    }

    const { page, limit, skip } = getPagination({ page: pageStr, limit: limitStr });
    const filter = {
      isActive: true,
      $text: { $search: q.trim() },
    };

    const [products, total] = await Promise.all([
      Product.find(filter, { score: { $meta: 'textScore' } })
        .sort({ score: { $meta: 'textScore' } })
        .skip(skip)
        .limit(limit)
        .lean(),
      Product.countDocuments(filter),
    ]);

    paginatedResponse(res, products, total, page, limit);
  } catch (err) {
    next(err);
  }
};

// ─── Get Featured Products ────────────────────────────────────────────────────
exports.getFeatured = async (req, res, next) => {
  try {
    const products = await Product.find({ isActive: true, isFeatured: true })
      .sort({ createdAt: -1 })
      .limit(10)
      .lean();
    res.json({ success: true, data: products });
  } catch (err) {
    next(err);
  }
};

// ─── Get Categories ───────────────────────────────────────────────────────────
exports.getCategories = async (req, res, next) => {
  try {
    const categories = await Product.aggregate([
      { $match: { isActive: true } },
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]);
    res.json({
      success: true,
      data: categories.map((c) => ({ name: c._id, productCount: c.count })),
    });
  } catch (err) {
    next(err);
  }
};

// ─── ADMIN: Create Product ────────────────────────────────────────────────────
exports.createProduct = async (req, res, next) => {
  try {
    const product = await Product.create(req.body);
    res.status(201).json({ success: true, data: product });
  } catch (err) {
    next(err);
  }
};

// ─── ADMIN: Update Product ────────────────────────────────────────────────────
exports.updateProduct = async (req, res, next) => {
  try {
    const product = await Product.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
    res.json({ success: true, data: product });
  } catch (err) {
    next(err);
  }
};

// ─── ADMIN: Delete Product ────────────────────────────────────────────────────
exports.deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findByIdAndUpdate(
      req.params.id,
      { isActive: false },
      { new: true }
    );
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
    res.json({ success: true, message: 'Product deactivated', data: null });
  } catch (err) {
    next(err);
  }
};

// ─── ADMIN: Get All Products (including inactive) ─────────────────────────────
exports.adminGetProducts = async (req, res, next) => {
  try {
    const { page, limit, skip } = getPagination(req.query);
    const filter = {};
    if (req.query.category) filter.category = req.query.category.toLowerCase();
    if (req.query.active !== undefined) filter.isActive = req.query.active === 'true';

    const [products, total] = await Promise.all([
      Product.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
      Product.countDocuments(filter),
    ]);

    paginatedResponse(res, products, total, page, limit);
  } catch (err) {
    next(err);
  }
};
