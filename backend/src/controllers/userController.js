const User = require('../models/User');
const Order = require('../models/Order');
const { getPagination, paginatedResponse } = require('../middleware/validate');

// ─── Toggle Wishlist ──────────────────────────────────────────────────────────
exports.toggleWishlist = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    const productId = req.params.productId;
    const index = user.wishlist.indexOf(productId);

    if (index === -1) {
      user.wishlist.push(productId);
    } else {
      user.wishlist.splice(index, 1);
    }

    await user.save();
    res.json({ success: true, data: { wishlist: user.wishlist } });
  } catch (err) {
    next(err);
  }
};

// ─── Get Wishlist ─────────────────────────────────────────────────────────────
exports.getWishlist = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).populate(
      'wishlist',
      'title price images rating stock category'
    );
    res.json({ success: true, data: user.wishlist });
  } catch (err) {
    next(err);
  }
};

// ─── ADMIN: Get All Users ─────────────────────────────────────────────────────
exports.adminGetUsers = async (req, res, next) => {
  try {
    const { page, limit, skip } = getPagination(req.query);
    const filter = {};
    if (req.query.role) filter.role = req.query.role;
    if (req.query.active !== undefined) filter.isActive = req.query.active === 'true';

    const [users, total] = await Promise.all([
      User.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
      User.countDocuments(filter),
    ]);

    paginatedResponse(res, users, total, page, limit);
  } catch (err) {
    next(err);
  }
};

// ─── ADMIN: Get Single User ───────────────────────────────────────────────────
exports.adminGetUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    res.json({ success: true, data: user });
  } catch (err) {
    next(err);
  }
};

// ─── ADMIN: Update User ───────────────────────────────────────────────────────
exports.adminUpdateUser = async (req, res, next) => {
  try {
    const { role, isActive } = req.body;
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { ...(role && { role }), ...(isActive !== undefined && { isActive }) },
      { new: true, runValidators: true }
    );
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    res.json({ success: true, data: user });
  } catch (err) {
    next(err);
  }
};

// ─── ADMIN: Analytics Dashboard ───────────────────────────────────────────────
exports.getAnalytics = async (req, res, next) => {
  try {
    const Product = require('../models/Product');

    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const [
      totalRevenue,
      totalOrders,
      totalUsers,
      totalProducts,
      recentOrders,
      topProducts,
      revenueByDay,
    ] = await Promise.all([
      // Total revenue from delivered/shipped orders
      Order.aggregate([
        { $match: { status: { $in: ['delivered', 'shipped'] } } },
        { $group: { _id: null, total: { $sum: '$total' } } },
      ]),

      Order.countDocuments(),
      User.countDocuments({ role: 'user' }),
      Product.countDocuments({ isActive: true }),

      // Recent 5 orders
      Order.find()
        .sort({ createdAt: -1 })
        .limit(5)
        .populate('userId', 'name email')
        .lean(),

      // Top selling products
      Product.find({ isActive: true })
        .sort({ soldCount: -1 })
        .limit(5)
        .select('title price images soldCount')
        .lean(),

      // Revenue last 7 days
      Order.aggregate([
        {
          $match: {
            createdAt: { $gte: sevenDaysAgo },
            status: { $in: ['delivered', 'shipped', 'confirmed'] },
          },
        },
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
            revenue: { $sum: '$total' },
            orders: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
      ]),
    ]);

    res.json({
      success: true,
      data: {
        totalRevenue: totalRevenue[0]?.total || 0,
        totalOrders,
        totalUsers,
        totalProducts,
        recentOrders,
        topProducts,
        revenueByDay: revenueByDay.map((d) => ({
          date: d._id,
          revenue: d.revenue,
          orders: d.orders,
        })),
      },
    });
  } catch (err) {
    next(err);
  }
};
