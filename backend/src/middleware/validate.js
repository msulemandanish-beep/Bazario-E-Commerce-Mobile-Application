const { validationResult } = require('express-validator');

// ─── Validate Request ─────────────────────────────────────────────────────────
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const errMap = {};
    errors.array().forEach((e) => { errMap[e.path] = e.msg; });
    return res.status(400).json({ success: false, message: 'Validation failed', errors: errMap });
  }
  next();
};

// ─── Pagination Helper ────────────────────────────────────────────────────────
const getPagination = (query) => {
  const page = Math.max(1, parseInt(query.page) || 1);
  const limit = Math.min(50, Math.max(1, parseInt(query.limit) || 20));
  const skip = (page - 1) * limit;
  return { page, limit, skip };
};

// ─── Paginated Response ───────────────────────────────────────────────────────
const paginatedResponse = (res, data, total, page, limit) => {
  res.json({
    success: true,
    data,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit),
    },
  });
};

module.exports = { validate, getPagination, paginatedResponse };
