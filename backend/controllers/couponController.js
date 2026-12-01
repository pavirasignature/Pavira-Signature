const Coupon = require('../models/Coupon');
const { sendError, sendSuccess } = require('../utils/response');

// @desc    Get all coupons
// @route   GET /api/coupons
// @access  Private/Admin
exports.getCoupons = async (req, res, next) => {
  try {
    const coupons = await Coupon.find();

    return sendSuccess(res, 200, { coupons: coupons || [] }, 'Coupons fetched successfully');
  } catch (error) {
    console.error('Get coupons error:', error);
    return sendError(res, 500, 'Error fetching coupons', error.message);
  }
};

// @desc    Get single coupon
// @route   GET /api/coupons/:id
// @access  Private/Admin
exports.getCoupon = async (req, res, next) => {
  try {
    const coupon = await Coupon.findById(req.params.id);

    if (!coupon) {
      return sendError(res, 404, 'Coupon not found');
    }

    return sendSuccess(res, 200, { coupon }, 'Coupon fetched successfully');
  } catch (error) {
    console.error('Get coupon error:', error);
    return sendError(res, 500, 'Error fetching coupon', error.message);
  }
};

// @desc    Create coupon
// @route   POST /api/coupons
// @access  Private/Admin
exports.createCoupon = async (req, res, next) => {
  try {
    const {
      code,
      discountType,
      discountAmount,
      discountValue,
      minPurchase,
      maxDiscount,
      expiryDate,
      usageLimit,
      isActive,
    } = req.body;

    if (!code || typeof code !== "string") {
      return sendError(res, 400, "Coupon code is required");
    }

    const coupon = await Coupon.create({
      code,
      discountType,
      discountAmount: discountAmount ?? discountValue ?? 0,
      minPurchase,
      maxDiscount,
      expiryDate,
      usageLimit,
      isActive,
    });

    return sendSuccess(res, 201, { coupon }, 'Coupon created successfully');
  } catch (error) {
    console.error('Create coupon error:', error);
    return sendError(res, 500, 'Error creating coupon', error.message);
  }
};

// @desc    Update coupon
// @route   PUT /api/coupons/:id
// @access  Private/Admin
exports.updateCoupon = async (req, res, next) => {
  try {
    let coupon = await Coupon.findById(req.params.id);

    if (!coupon) {
      return sendError(res, 404, 'Coupon not found');
    }

    const allowedFields = [
      "code",
      "discountType",
      "discountAmount",
      "minPurchase",
      "maxDiscount",
      "expiryDate",
      "usageLimit",
      "isActive",
    ];
    const sanitizedUpdate = {};
    for (const key of allowedFields) {
      if (req.body[key] !== undefined) {
        sanitizedUpdate[key] =
          key === "code" ? String(req.body[key]).toUpperCase().trim() : req.body[key];
      }
    }

    coupon = await Coupon.findByIdAndUpdate(req.params.id, sanitizedUpdate);

    return sendSuccess(res, 200, { coupon }, 'Coupon updated successfully');
  } catch (error) {
    console.error('Update coupon error:', error);
    return sendError(res, 500, 'Error updating coupon', error.message);
  }
};

// @desc    Delete coupon
// @route   DELETE /api/coupons/:id
// @access  Private/Admin
exports.deleteCoupon = async (req, res, next) => {
  try {
    const coupon = await Coupon.findById(req.params.id);

    if (!coupon) {
      return sendError(res, 404, 'Coupon not found');
    }

    await Coupon.findByIdAndDelete(req.params.id);

    return sendSuccess(res, 200, null, 'Coupon deleted successfully');
  } catch (error) {
    console.error('Delete coupon error:', error);
    return sendError(res, 500, 'Error deleting coupon', error.message);
  }
};

// @desc    Validate coupon
// @route   POST /api/coupons/validate
// @access  Private
exports.validateCoupon = async (req, res, next) => {
  try {
    const { code, orderAmount } = req.body;
    if (!code || typeof code !== 'string') {
      return sendError(res, 400, 'Coupon code is required');
    }

    const coupon = await Coupon.findOne({ code: code.toUpperCase().trim() });
    if (!coupon) {
      return sendError(res, 404, 'Invalid coupon code');
    }

    const result = Coupon.validateAndCalculate(coupon, orderAmount, req.userId);
    if (!result.valid) {
      return sendError(res, 400, result.message);
    }

    return sendSuccess(res, 200, {
      coupon: {
        code: coupon.code,
        discountType: coupon.discountType,
        discountAmount: coupon.discountAmount,
        discountValue: coupon.discountAmount,
        discount: result.discount
      }
    }, 'Coupon validated successfully');
  } catch (error) {
    console.error('Validate coupon error:', error);
    return sendError(res, 500, 'Error validating coupon', error.message);
  }
};
