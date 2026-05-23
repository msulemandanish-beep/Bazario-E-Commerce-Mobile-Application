const Order = require('../models/Order');
const Product = require('../models/Product');
const { getPagination, paginatedResponse } = require('../middleware/validate');

// ─── Create Order ─────────────────────────────────────────────────────────────
exports.createOrder = async (req, res, next) => {
  try {
    const { items, shippingAddress, paymentMethod } = req.body;

    // Fetch and validate all products
    const productIds = items.map((i) => i.productId);
    const products = await Product.find({ _id: { $in: productIds }, isActive: true });

    if (products.length !== items.length) {
      return res.status(400).json({ success: false, message: 'One or more products are unavailable' });
    }

    const productMap = new Map(products.map((p) => [p._id.toString(), p]));

    // Build order items and validate stock
    let total = 0;
    const orderItems = [];

    for (const item of items) {
      const product = productMap.get(item.productId);
      if (!product) {
        return res.status(400).json({ success: false, message: `Product ${item.productId} not found` });
      }
      if (product.stock < item.quantity) {
        return res.status(400).json({
          success: false,
          message: `Insufficient stock for "${product.title}". Available: ${product.stock}`,
        });
      }
      const itemTotal = product.price * item.quantity;
      total += itemTotal;
      orderItems.push({
        product: product._id,
        quantity: item.quantity,
        price: product.price,
        title: product.title,
        image: product.images[0] || '',
      });
    }

    // Create order
    const order = await Order.create({
      userId: req.user._id,
      items: orderItems,
      total,
      shippingAddress,
      paymentMethod,
    });

    // Decrement stock
    const stockUpdates = items.map((item) =>
      Product.findByIdAndUpdate(item.productId, {
        $inc: { stock: -item.quantity, soldCount: item.quantity },
      })
    );
    await Promise.all(stockUpdates);

    const populated = await Order.findById(order._id).populate('items.product', 'title images price');
    res.status(201).json({ success: true, data: populated });
  } catch (err) {
    next(err);
  }
};

// ─── Get My Orders ────────────────────────────────────────────────────────────
exports.getMyOrders = async (req, res, next) => {
  try {
    const { page, limit, skip } = getPagination(req.query);
    const filter = { userId: req.user._id };

    const [orders, total] = await Promise.all([
      Order.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate('items.product', 'title images price')
        .lean(),
      Order.countDocuments(filter),
    ]);

    paginatedResponse(res, orders, total, page, limit);
  } catch (err) {
    next(err);
  }
};

// ─── Get Single Order ─────────────────────────────────────────────────────────
exports.getOrder = async (req, res, next) => {
  try {
    const order = await Order.findOne({
      _id: req.params.id,
      userId: req.user._id,
    }).populate('items.product', 'title images price');

    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
    res.json({ success: true, data: order });
  } catch (err) {
    next(err);
  }
};

// ─── Cancel Order ─────────────────────────────────────────────────────────────
exports.cancelOrder = async (req, res, next) => {
  try {
    const order = await Order.findOne({ _id: req.params.id, userId: req.user._id });
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });

    if (!['pending', 'confirmed'].includes(order.status)) {
      return res.status(400).json({
        success: false,
        message: `Cannot cancel order with status "${order.status}"`,
      });
    }

    order.status = 'cancelled';
    await order.save();

    // Restore stock
    const restoreUpdates = order.items.map((item) =>
      Product.findByIdAndUpdate(item.product, {
        $inc: { stock: item.quantity, soldCount: -item.quantity },
      })
    );
    await Promise.all(restoreUpdates);

    res.json({ success: true, data: order });
  } catch (err) {
    next(err);
  }
};

// ─── ADMIN: Get All Orders ────────────────────────────────────────────────────
exports.adminGetOrders = async (req, res, next) => {
  try {
    const { page, limit, skip } = getPagination(req.query);
    const filter = {};
    if (req.query.status) filter.status = req.query.status;

    const [orders, total] = await Promise.all([
      Order.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate('userId', 'name email')
        .populate('items.product', 'title images')
        .lean(),
      Order.countDocuments(filter),
    ]);

    paginatedResponse(res, orders, total, page, limit);
  } catch (err) {
    next(err);
  }
};

// ─── ADMIN: Update Order Status ───────────────────────────────────────────────
exports.updateOrderStatus = async (req, res, next) => {
  try {
    const { status, trackingNumber } = req.body;

    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { status, ...(trackingNumber && { trackingNumber }) },
      { new: true, runValidators: true }
    );

    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
    res.json({ success: true, data: order });
  } catch (err) {
    next(err);
  }
};
