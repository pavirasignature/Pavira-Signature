/**
 * Order Controller
 * Handles order creation, updates, and tracking
 */

const Order = require("../models/Order");
const Product = require("../models/Product");
const Coupon = require("../models/Coupon");
const User = require("../models/User");
const { sendError, sendSuccess, sendPaginated } = require("../utils/response");
const {
  sendShippingUpdateEmail,
} = require("../utils/email");
const { generateInvoiceBuffer } = require("../utils/invoice");
const { supabase } = require("../utils/supabase");
const { emailQueue } = require("../utils/queue");
const { clearCache } = require("../utils/cache");

const ALLOWED_PAYMENT_METHODS = new Set(["razorpay", "stripe", "cod"]);
const FREE_SHIPPING_THRESHOLD = 999;
const FLAT_SHIPPING_FEE = 99;

/**
 * Create Order
 * POST /api/orders
 */
exports.createOrder = async (req, res) => {
  try {
    const { items, shippingAddress, paymentMethod, couponCode, idempotencyKey } = req.body;

    // Validation
    if (!items || !Array.isArray(items) || items.length === 0) {
      return sendError(res, 400, "Cart items are required and must be an array");
    }

    if (!shippingAddress || typeof shippingAddress !== "object") {
      return sendError(res, 400, "Shipping address is required");
    }

    const requiredAddrFields = ["fullName", "phone", "addressLine1", "city", "state", "postalCode"];
    for (const field of requiredAddrFields) {
      if (!shippingAddress[field] || !String(shippingAddress[field]).trim()) {
        return sendError(res, 400, `Shipping address field '${field}' is required`);
      }
    }

    const normalizedPaymentMethod = String(paymentMethod || "cod").toLowerCase().trim();
    if (!ALLOWED_PAYMENT_METHODS.has(normalizedPaymentMethod)) {
      return sendError(res, 400, "Invalid payment method");
    }

    if (idempotencyKey) {
      // Check for existing order with this idempotency key
      const { data: existingOrder } = await supabase
        .from("orders")
        .select("*")
        .contains("paymentInfo", { idempotencyKey })
        .maybeSingle();

      if (existingOrder) {
        return sendSuccess(res, 200, existingOrder, "Order already processed");
      }
    }

    // Aggregate quantities by product ID to prevent split-line quantity/stock bypasses
    const aggregatedQuantities = new Map();
    for (const item of items) {
      if (!item || !item.product) {
        return sendError(res, 400, "All items must specify a valid product ID");
      }

      const pid = String(item.product).trim();
      const qty = parseInt(item.quantity, 10);
      if (isNaN(qty) || !Number.isInteger(Number(item.quantity)) || qty <= 0) {
        return sendError(
          res,
          400,
          `Invalid quantity for item ${pid}. Quantity must be a positive integer.`
        );
      }

      const combinedQty = (aggregatedQuantities.get(pid) || 0) + qty;
      if (combinedQty > 100) {
        return sendError(res, 400, "Quantity exceeds maximum limit of 100 units per item");
      }
      aggregatedQuantities.set(pid, combinedQty);
    }

    // Calculate subtotal and validate stock
    let subtotal = 0;
    const orderItems = [];
    
    // Bulk fetch all products to eliminate N+1 queries
    const productIds = Array.from(aggregatedQuantities.keys());

    const { data: products, error: productError } = await supabase
      .from("products")
      .select("*")
      .in("id", productIds);
      
    if (productError) {
      return sendError(res, 400, "Invalid product IDs or products not found");
    }
    
    // Create a dictionary map for O(1) lookups
    const productMap = {};
    for (const p of (products || [])) {
      productMap[p.id] = p;
    }

    for (const [productId, qty] of aggregatedQuantities.entries()) {
      const product = productMap[productId];

      if (!product) {
        return sendError(res, 404, `Product not found: ${productId}`);
      }

      if (product.isActive === false) {
        return sendError(res, 400, `Product ${product.name} is no longer available`);
      }

      if (product.stock === 0) {
        return sendError(res, 400, `Product ${product.name} is currently out of stock`);
      }

      if (product.stock < qty) {
        return sendError(res, 400, `Insufficient stock for ${product.name}. Available: ${product.stock}, requested: ${qty}`);
      }

      const itemTotal = Number(product.price) * qty;
      subtotal += itemTotal;

      orderItems.push({
        product: product.id,
        name: product.name,
        image: product.images?.[0]?.url || product.image || "/placeholder.jpg",
        quantity: qty,
        price: Number(product.price),
        discount: 0,
      });
    }

    // Calculate taxes and shipping consistently with frontend checkout rules
    const taxPrice = 0; // GST removed
    const shippingPrice = subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : FLAT_SHIPPING_FEE;

    let discountPrice = 0;

    // Validate & apply coupon if provided
    if (couponCode && String(couponCode).trim() !== "") {
      const cleanCode = String(couponCode).toUpperCase().trim();
      const { data: coupon } = await supabase
        .from("coupons")
        .select("*")
        .eq("code", cleanCode)
        .maybeSingle();

      if (!coupon) {
        return sendError(res, 400, "Invalid coupon code");
      }

      const couponCheck = Coupon.validateAndCalculate(coupon, subtotal, req.userId);
      if (!couponCheck.valid) {
        return sendError(res, 400, couponCheck.message);
      }

      discountPrice = couponCheck.discount;
      const usedBy = Array.isArray(coupon.usedBy) ? coupon.usedBy : [];

      // Update coupon usage
      await supabase
        .from("coupons")
        .update({ 
          usageCount: (coupon.usageCount || 0) + 1,
          usedBy: [...usedBy, req.userId]
        })
        .eq("id", coupon.id);
    }

    const rawTotal = subtotal + taxPrice + shippingPrice - discountPrice;
    const totalPrice = Math.max(0, Math.round(rawTotal * 100) / 100);
    const activeSessionId = req.headers["x-auth-session-id"] || req.headers["x-session-id"] || null;

    // Create order
    const order = await Order.create({
      user: req.userId,
      items: orderItems,
      shippingAddress,
      paymentMethod: normalizedPaymentMethod,
      itemsPrice: Math.round(subtotal * 100) / 100,
      shippingPrice: Math.round(shippingPrice * 100) / 100,
      taxPrice: Math.round(taxPrice * 100) / 100,
      discountPrice: Math.round(discountPrice * 100) / 100,
      totalPrice,
      paymentInfo: {
        paymentStatus: "pending",
        idempotencyKey,
      },
      tracking: activeSessionId ? { sessionId: String(activeSessionId).slice(0, 128) } : {},
      orderStatus: "pending",
    });

    // Update product stock using atomic RPC lock or direct decrement fallback
    for (const item of orderItems) {
      try {
        const { error } = await supabase.rpc("decrement_product_stock", {
          p_id: item.product,
          qty: item.quantity
        });
        
        if (error) {
          // Direct fallback if RPC is not present
          const { data: currentProduct } = await supabase
            .from("products")
            .select("stock")
            .eq("id", item.product)
            .single();

          if (currentProduct && currentProduct.stock !== undefined) {
            await supabase
              .from("products")
              .update({ stock: Math.max(0, currentProduct.stock - item.quantity) })
              .eq("id", item.product);
          }
        }
      } catch (stockErr) {
        console.error("Stock update error:", stockErr);
      }
    }
    await clearCache("products:*");

    // Queue confirmation email instead of sending inline
    try {
      const { data: userData } = await supabase
        .from("users")
        .select("email")
        .eq("id", req.userId)
        .single();

      if (userData) {
        await emailQueue.add("send-confirmation", {
          orderId: order._id || order.id,
          userEmail: userData.email
        }, {
          attempts: 3,
          backoff: { type: "exponential", delay: 1000 }
        });
      }
    } catch (emailError) {
      console.error("Order confirmation email enqueue failed:", emailError);
    }

    // Clear user's cart after order is created
    try {
      await supabase
        .from("users")
        .update({ cart: [] })
        .eq("id", req.userId);
    } catch (err) {
      console.error("Error clearing cart after order creation:", err);
    }

    return sendSuccess(res, 201, order, "Order created successfully");
  } catch (error) {
    console.error("Create order error:", error);
    return sendError(res, 500, "Error creating order", error.message);
  }
};

/**
 * Get User Orders
 * GET /api/orders
 */
exports.getOrders = async (req, res) => {
  try {
    const { page = 1, limit = 10, status } = req.query;

    let query = supabase
      .from("orders")
      .select(`
        *,
        user:users(firstName, lastName, name, email, phone)
      `, { count: "exact" })
      .order("created_at", { ascending: false });

    // Apply user filter if not admin
    if (req.user.role !== "admin") {
      query = query.eq("user", req.userId);
    }

    // Apply status filter if provided
    if (status) {
      query = query.eq("orderStatus", status);
    }

    const pageNum = Math.max(1, Number(page));
    const limitNum = Math.min(50, Math.max(1, Number(limit)));
    const from = (pageNum - 1) * limitNum;
    const to = from + limitNum - 1;

    query = query.range(from, to);

    const { data: orders, error, count } = await query;

    if (error) throw error;

    const total = count || 0;
    const pagination = {
      current: pageNum,
      limit: limitNum,
      total,
      pages: Math.ceil(total / limitNum),
    };

    return sendPaginated(
      res,
      200,
      orders || [],
      pagination,
      "Orders fetched successfully",
    );
  } catch (error) {
    console.error("Get orders error:", error);
    return sendError(res, 500, "Error fetching orders", error.message);
  }
};

/**
 * Get Order by ID
 * GET /api/orders/:id
 */
exports.getOrder = async (req, res) => {
  try {
    const { id } = req.params;

    let query = supabase
      .from("orders")
      .select(`
        *,
        user:users(firstName, lastName, email, phone),
        items
      `)
      .eq("id", id);

    // Apply user filter for non-admins at the database query level to prevent IDOR
    if (req.user.role !== "admin") {
      query = query.eq("user", req.userId);
    }

    const { data: order, error } = await query.single();

    if (error || !order) {
      return sendError(res, 404, "Order not found");
    }

    return sendSuccess(res, 200, order, "Order fetched successfully");
  } catch (error) {
    console.error("Get order error:", error);
    return sendError(res, 500, "Error fetching order", error.message);
  }
};

/**
 * Update Order Status
 * PUT /api/orders/:id/status
 */
exports.updateOrderStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, trackingId, note } = req.body;

    const order = await Order.findById(id);
    if (!order) {
      return sendError(res, 404, "Order not found");
    }

    const validStatuses = [
      "pending",
      "confirmed",
      "processing",
      "packed",
      "shipped",
      "out_for_delivery",
      "delivered",
      "cancelled",
    ];
    if (!validStatuses.includes(status)) {
      return sendError(res, 400, "Invalid order status");
    }

    const updateData = {
      orderStatus: status,
    };

    if (status === "shipped" && trackingId) {
      updateData.tracking = {
        ...(order.tracking || {}),
        trackingNumber: trackingId,
        shippedAt: new Date().toISOString(),
      };
    }

    const currentTracking = updateData.tracking || order.tracking || {};
    updateData.tracking = currentTracking;

    if (status === "delivered") {
      updateData.tracking.isDelivered = true;
      updateData.tracking.deliveredAt = new Date().toISOString();
      
      if (order.paymentMethod === "cod") {
        updateData.isPaid = true;
        updateData.paidAt = new Date().toISOString();
        updateData.paymentInfo = {
          ...(order.paymentInfo || {}),
          paymentStatus: "completed",
          paidAt: new Date().toISOString(),
        };
      }

      // Clear user's cart when order is delivered/completed
      try {
        const userId = typeof order.user === "object" ? order.user.id : order.user;
        await supabase
          .from("users")
          .update({ cart: [] })
          .eq("id", userId);
      } catch (err) {
        console.error("Error clearing cart after order delivery:", err);
      }
    }

    // Add to status history inside tracking object
    const statusHistory = updateData.tracking.statusHistory || currentTracking.statusHistory || [];
    statusHistory.push({
      status,
      timestamp: new Date().toISOString(),
      note,
    });
    updateData.tracking.statusHistory = statusHistory;

    const updatedOrder = await Order.findByIdAndUpdate(
      id,
      updateData
    );

    // Send email notification
    try {
      const { data: userData } = await supabase
        .from("users")
        .select("email")
        .eq("id", order.user)
        .single();

      if (userData) {
        await sendShippingUpdateEmail(userData.email, updatedOrder);
      }
    } catch (emailError) {
      console.error("Shipping update email failed:", emailError);
    }

    return sendSuccess(res, 200, updatedOrder, "Order status updated successfully");
  } catch (error) {
    console.error("Update order status error:", error);
    return sendError(res, 500, "Error updating order status", error.message);
  }
};

/**
 * Generate Invoice
 * GET /api/orders/:id/invoice
 */
exports.generateOrderInvoice = async (req, res) => {
  try {
    const { id } = req.params;

    const order = await Order.findById(id);
    if (!order) {
      return sendError(res, 404, "Order not found");
    }

    // Check if user is owner or admin. Handle case where order.user might be an object
    const orderUserId = typeof order.user === "object" ? order.user.id || order.user._id : order.user;
    if (orderUserId !== req.userId && req.user.role !== "admin") {
      return sendError(
        res,
        403,
        "Not authorized to generate invoice for this order",
      );
    }

    try {
      // Get user data for invoice generation
      const { data: userData } = await supabase
        .from("users")
        .select("*")
        .eq("id", orderUserId)
        .single();

      const pdfBuffer = await generateInvoiceBuffer(order, userData);
      const safeOrderNumber = String(order.orderNumber || order.id || order._id || "order").replace(/[^a-zA-Z0-9_-]/g, "");
      const invoiceNumber = `INV-${safeOrderNumber}`;

      // Update order with invoice metadata (without relying on local server filesystem)
      await Order.findByIdAndUpdate(id, {
        gstInvoice: {
          invoiceNumber,
          generatedAt: new Date().toISOString(),
        },
      });

      res.setHeader("Content-Type", "application/pdf");
      res.setHeader("Content-Disposition", `attachment; filename="${invoiceNumber}.pdf"`);
      res.setHeader("Cache-Control", "no-store");
      return res.status(200).send(pdfBuffer);
    } catch (invoiceError) {
      throw invoiceError;
    }
  } catch (error) {
    console.error("Generate invoice error:", error);
    return sendError(res, 500, "Error generating invoice", error.message);
  }
};

/**
 * Cancel Order
 * PUT /api/orders/:id/cancel
 */
exports.cancelOrder = async (req, res) => {
  try {
    const { id } = req.params;
    const { reason } = req.body;

    const order = await Order.findById(id);
    if (!order) {
      return sendError(res, 404, "Order not found");
    }

    const orderUserId = typeof order.user === "object" ? order.user?.id || order.user?._id : order.user;
    if (String(orderUserId) !== String(req.userId) && req.user.role !== "admin") {
      return sendError(res, 403, "Not authorized to cancel this order");
    }

    if (
      ["shipped", "out_for_delivery", "delivered", "cancelled", "refunded"].includes(order.orderStatus)
    ) {
      return sendError(
        res,
        400,
        `Cannot cancel order with current status '${order.orderStatus}'`,
      );
    }

    // Restore product stock
    for (const item of order.items) {
      const { data: currentProduct } = await supabase
        .from("products")
        .select("stock")
        .eq("id", item.product)
        .single();

      if (currentProduct) {
        await supabase
          .from("products")
          .update({ stock: currentProduct.stock + item.quantity })
          .eq("id", item.product);
      }
    }
    await clearCache("products:*");

    const tracking = order.tracking || {};
    const statusHistory = tracking.statusHistory || [];
    statusHistory.push({
      status: "cancelled",
      timestamp: new Date().toISOString(),
      note: reason || "Order cancelled by user",
    });
    tracking.statusHistory = statusHistory;

    const updatedOrder = await Order.findByIdAndUpdate(id, {
      orderStatus: "cancelled",
      tracking,
    });

    // Clear user's cart when order is cancelled
    await supabase
      .from("users")
      .update({ cart: [] })
      .eq("id", req.userId);

    return sendSuccess(res, 200, updatedOrder, "Order cancelled successfully");
  } catch (error) {
    console.error("Cancel order error:", error);
    return sendError(res, 500, "Error cancelling order", error.message);
  }
};

/**
 * Add to Cart
 * POST /api/orders/cart
 * Private
 */

// @desc    Update tracking info
// @route   PUT /api/orders/:id/tracking
// @access  Private/Admin
exports.updateTracking = async (req, res, next) => {
  try {
    const { carrier, trackingNumber, estimatedDelivery } = req.body;
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    order.tracking = {
      carrier,
      trackingNumber,
      estimatedDelivery: estimatedDelivery ? new Date(estimatedDelivery) : null,
      shippedAt: Date.now(),
    };

    const updatedOrder = await Order.findByIdAndUpdate(req.params.id, {
      tracking: order.tracking,
      orderStatus: "shipped",
    });

    res.status(200).json({
      success: true,
      order: updatedOrder,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Add item to cart
// @route   POST /api/orders/cart
// @access  Private
exports.addToCart = async (req, res, next) => {
  try {
    const { productId, quantity } = req.body;

    if (!productId || !quantity) {
      return res.status(400).json({
        success: false,
        message: "Product ID and quantity are required",
      });
    }

    const parsedQty = parseInt(quantity, 10);
    if (!parsedQty || !Number.isInteger(Number(quantity)) || parsedQty < 1 || parsedQty > 100) {
      return res.status(400).json({
        success: false,
        message: "Quantity must be a positive integer between 1 and 100",
      });
    }

    const product = await Product.findById(productId);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // Check if item already in cart
    const existingItem = user.cart.find(
      (item) => item.product && item.product.toString() === productId,
    );

    const totalQuantity = existingItem
      ? Number(existingItem.quantity || 0) + parsedQty
      : parsedQty;

    if (totalQuantity > 100) {
      return res.status(400).json({
        success: false,
        message: "Cart item quantity cannot exceed 100 units",
      });
    }

    if (product.stock === 0) {
      return res.status(400).json({
        success: false,
        message: `${product.name || "Product"} is currently out of stock`,
      });
    }

    if (product.stock < totalQuantity) {
      return res.status(400).json({
        success: false,
        message: `Insufficient stock. Available: ${product.stock}, Requested: ${totalQuantity}`,
      });
    }

    if (existingItem) {
      existingItem.quantity = totalQuantity;
    } else {
      user.cart.push({
        product: productId,
        quantity: parsedQty,
        price: product.price,
      });
    }

    await user.save();

    res.status(200).json({
      success: true,
      cart: user.cart,
      message: "Item added to cart successfully",
    });
  } catch (error) {
    console.error("Add to cart error:", error);
    return sendError(res, 500, "Error adding item to cart", error.message);
  }
};

// @desc    Get user cart
// @route   GET /api/orders/cart
// @access  Private
exports.getCart = async (req, res, next) => {
  try {
    const user = await User.findById(req.userId).populate(
      "cart.product",
      "name price images stock",
    );
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // Filter out items with deleted/missing products
    const validCart = user.cart.filter((item) => item.product);

    // If there were invalid items, clean them up
    if (validCart.length !== user.cart.length) {
      user.cart = validCart;
      await user.save().catch((err) => {
        console.error("Error cleaning invalid cart items:", err);
      });
    }

    res.status(200).json({
      success: true,
      cart: validCart,
      message: "Cart retrieved successfully",
    });
  } catch (error) {
    console.error("Get cart error:", error);
    res.status(500).json({
      success: false,
      message: "Error retrieving cart",
      error: error.message,
    });
  }
};

// @desc    Update cart item quantity
// @route   PUT /api/orders/cart/:productId
// @access  Private
exports.updateCartItem = async (req, res, next) => {
  try {
    const { productId } = req.params;
    const { quantity } = req.body;

    const parsedQty = parseInt(quantity, 10);
    if (!parsedQty || !Number.isInteger(Number(quantity)) || parsedQty < 1 || parsedQty > 100) {
      return res.status(400).json({
        success: false,
        message: "Quantity must be a positive integer between 1 and 100",
      });
    }

    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const cartItem = user.cart.find(
      (item) => item.product && item.product.toString() === productId,
    );

    if (!cartItem) {
      return res.status(404).json({
        success: false,
        message: "Item not found in cart",
      });
    }

    // Validate stock availability
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    if (product.stock === 0) {
      return res.status(400).json({
        success: false,
        message: `${product.name || "Product"} is currently out of stock`,
      });
    }

    if (product.stock < parsedQty) {
      return res.status(400).json({
        success: false,
        message: `Insufficient stock. Available: ${product.stock}, Requested: ${parsedQty}`,
      });
    }

    cartItem.quantity = parsedQty;
    await user.save();

    res.status(200).json({
      success: true,
      cart: user.cart,
      message: "Cart item quantity updated successfully",
    });
  } catch (error) {
    console.error("Update cart item error:", error);
    return sendError(res, 500, "Error updating cart item", error.message);
  }
};

// @desc    Remove item from cart
// @route   DELETE /api/orders/cart/:productId
// @access  Private
exports.removeFromCart = async (req, res, next) => {
  try {
    const { productId } = req.params;

    if (!productId) {
      return res.status(400).json({
        success: false,
        message: "Product ID is required",
      });
    }

    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // Filter cart items, handling null product references
    const initialCartLength = user.cart.length;
    user.cart = user.cart.filter((item) => {
      // Skip items with null/undefined product references
      if (!item.product) {
        return false;
      }
      return item.product.toString() !== productId;
    });

    // Check if item was actually removed
    if (user.cart.length === initialCartLength) {
      return res.status(404).json({
        success: false,
        message: "Item not found in cart",
      });
    }

    await user.save();

    res.status(200).json({
      success: true,
      cart: user.cart,
      message: "Item removed from cart successfully",
    });
  } catch (error) {
    console.error("Remove from cart error:", error);
    res.status(500).json({
      success: false,
      message: "Error removing item from cart",
      error: error.message,
    });
  }
};

// @desc    Delete order (Admin Only)
// @route   DELETE /api/orders/:id
// @access  Private/Admin
exports.deleteOrder = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    await Order.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: "Order deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};
