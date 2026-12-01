/**
 * Payment Controller
 * Handles Stripe and Razorpay payment processing
 */

const crypto = require("crypto");
const stripe = process.env.STRIPE_SECRET_KEY
  ? require("stripe")(process.env.STRIPE_SECRET_KEY)
  : null;
const Razorpay = require("razorpay");
const Order = require("../models/Order");
const { sendError, sendSuccess } = require("../utils/response");
const { supabase } = require("../utils/supabase");
const { sendOrderConfirmationEmail } = require("../utils/email");

const getOrderUserId = (order) =>
  typeof order?.user === "object" && order.user !== null
    ? order.user.id || order.user._id
    : order?.user;

const timingSafeHexEqual = (expectedHex, actualHex) => {
  if (typeof expectedHex !== "string" || typeof actualHex !== "string") return false;
  const a = Buffer.from(expectedHex, "utf8");
  const b = Buffer.from(actualHex, "utf8");
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
};

const appendAuditEvent = (paymentInfo, event) => {
  const existingEvents = Array.isArray(paymentInfo?.events) ? paymentInfo.events : [];
  return [
    ...existingEvents.slice(-19),
    {
      ...event,
      recordedAt: new Date().toISOString(),
    },
  ];
};

const razorpayKeyId =
  process.env.RAZORPAY_KEY_ID || 
  process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID;

const razorpaySecretKey =
  process.env.RAZORPAY_KEY_SECRET || 
  process.env.RAZORPAY_SECRET_KEY;

const hasRazorpayKeys = !!(razorpayKeyId && razorpaySecretKey);

const razorpay = hasRazorpayKeys
  ? new Razorpay({
      key_id: razorpayKeyId,
      key_secret: razorpaySecretKey,
    })
  : null;


/**
 * Create Stripe Payment Intent
 * POST /api/payments/stripe/create-intent
 */
exports.createStripePaymentIntent = async (req, res) => {
  if (!stripe) {
    return sendError(res, 501, "Stripe is not configured on this server");
  }
  try {
    const { orderId } = req.body;
    if (!orderId) {
      return sendError(res, 400, "Order ID is required");
    }

    const order = await Order.findById(orderId);
    if (!order) {
      return sendError(res, 404, "Order not found");
    }

    if (String(getOrderUserId(order)) !== String(req.userId) && req.user?.role !== "admin") {
      return sendError(res, 403, "Not authorized to pay for this order");
    }

    if (order.isPaid || order.paymentInfo?.paymentStatus === "completed") {
      return sendError(res, 400, "This order has already been paid");
    }

    const amountInPaise = Math.round(Number(order.totalPrice || 0) * 100);
    if (amountInPaise < 100) {
      return sendError(res, 400, "Order amount must be at least ₹1.00");
    }

    // Create payment intent
    const paymentIntent = await stripe.paymentIntents.create({
      amount: amountInPaise, // Calculated strictly from DB totalPrice
      currency: "inr",
      metadata: {
        orderId: String(order.id || order._id),
        userId: String(req.userId),
      },
      description: `Order #${order.orderNumber}`,
    });

    return sendSuccess(
      res,
      200,
      {
        clientSecret: paymentIntent.client_secret,
        amount: paymentIntent.amount,
      },
      "Payment intent created successfully",
    );
  } catch (error) {
    console.error("Create payment intent error:", error);
    return sendError(res, 500, "Error creating payment intent", error.message);
  }
};

/**
 * Confirm Stripe Payment
 * POST /api/payments/stripe/confirm
 */
exports.confirmStripePayment = async (req, res) => {
  if (!stripe) {
    return sendError(res, 501, "Stripe is not configured on this server");
  }
  try {
    const { orderId, paymentIntentId } = req.body;
    if (!orderId || !paymentIntentId) {
      return sendError(res, 400, "Order ID and paymentIntentId are required");
    }

    const order = await Order.findById(orderId);
    if (!order) {
      return sendError(res, 404, "Order not found");
    }

    if (String(getOrderUserId(order)) !== String(req.userId) && req.user?.role !== "admin") {
      return sendError(res, 403, "Not authorized to pay for this order");
    }

    // Idempotency guard
    if (order.isPaid || order.paymentInfo?.paymentStatus === "completed") {
      if (order.paymentInfo?.paymentId === paymentIntentId) {
        return sendSuccess(res, 200, order, "Payment already confirmed");
      }
      return sendError(res, 400, "Order has already been paid with another transaction");
    }

    // Verify payment intent directly with Stripe
    const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);

    if (paymentIntent.status !== "succeeded") {
      return sendError(res, 400, "Payment not completed");
    }

    if (String(paymentIntent.metadata?.orderId || "") !== String(order.id || order._id)) {
      return sendError(res, 400, "Payment intent does not belong to this order");
    }

    const expectedPaise = Math.round(Number(order.totalPrice || 0) * 100);
    if (
      String(paymentIntent.currency || "").toLowerCase() !== "inr" ||
      Number(paymentIntent.amount_received || 0) < expectedPaise
    ) {
      return sendError(res, 400, "Paid amount or currency does not match order total");
    }

    // Update order payment info
    const updatedOrder = await Order.findByIdAndUpdate(orderId, {
      paymentInfo: {
        ...(order.paymentInfo || {}),
        paymentId: paymentIntent.id,
        paymentStatus: "completed",
        amountPaid: paymentIntent.amount_received / 100,
        currency: "INR",
        paidAt: new Date().toISOString(),
        events: appendAuditEvent(order.paymentInfo, {
          provider: "stripe",
          type: "payment_intent.confirmed",
          transactionId: paymentIntent.id,
          amount: paymentIntent.amount_received,
        }),
      },
      isPaid: true,
      paidAt: new Date().toISOString(),
      orderStatus: "confirmed",
    });

    return sendSuccess(res, 200, updatedOrder, "Payment confirmed successfully");
  } catch (error) {
    console.error("Confirm stripe payment error:", error);
    return sendError(res, 500, "Error confirming payment", error.message);
  }
};

/**
 * Create Stripe Checkout Session
 * POST /api/payments/stripe/create-checkout-session
 */
exports.createStripeCheckoutSession = async (req, res) => {
  if (!stripe) {
    return sendError(res, 501, "Stripe is not configured on this server");
  }
  try {
    const { orderId } = req.body;
    if (!orderId) {
      return sendError(res, 400, "Order ID is required");
    }

    const order = await Order.findById(orderId);
    if (!order) {
      return sendError(res, 404, "Order not found");
    }

    if (String(getOrderUserId(order)) !== String(req.userId) && req.user?.role !== "admin") {
      return sendError(res, 403, "Not authorized to pay for this order");
    }

    if (order.isPaid || order.paymentInfo?.paymentStatus === "completed") {
      return sendError(res, 400, "This order has already been paid");
    }

    const lineItems = order.items.map((item) => {
      return {
        price_data: {
          currency: "inr",
          product_data: {
            name: item.name || "Luxury Decor Item",
            description: item.description || undefined,
          },
          unit_amount: Math.round(item.price * 100), // Convert to paise
        },
        quantity: item.quantity,
      };
    });

    // Add GST tax line item
    if (order.taxPrice && order.taxPrice > 0) {
      lineItems.push({
        price_data: {
          currency: "inr",
          product_data: {
            name: "GST (18%)",
          },
          unit_amount: Math.round(order.taxPrice * 100),
        },
        quantity: 1,
      });
    }

    // Add Shipping line item
    if (order.shippingPrice && order.shippingPrice > 0) {
      lineItems.push({
        price_data: {
          currency: "inr",
          product_data: {
            name: "Shipping Charges",
          },
          unit_amount: Math.round(order.shippingPrice * 100),
        },
        quantity: 1,
      });
    }

    const sessionConfig = {
      payment_method_types: ["card"],
      line_items: lineItems,
      mode: "payment",
      success_url: `${process.env.FRONTEND_URL || "https://pavira-signature-frontend.vercel.app"}/payment/success?session_id={CHECKOUT_SESSION_ID}&orderId=${order.id || order._id}`,
      cancel_url: `${process.env.FRONTEND_URL || "https://pavira-signature-frontend.vercel.app"}/checkout`,
      metadata: {
        orderId: order.id || order._id,
        userId: req.userId,
      },
    };

    // Apply Coupon Discount via native Stripe Coupons
    if (order.discountPrice && order.discountPrice > 0) {
      const coupon = await stripe.coupons.create({
        amount_off: Math.round(order.discountPrice * 100),
        currency: "inr",
        duration: "once",
        name: "Order Discount",
      });
      sessionConfig.discounts = [{ coupon: coupon.id }];
    }

    const session = await stripe.checkout.sessions.create(sessionConfig);

    return sendSuccess(
      res,
      200,
      {
        url: session.url,
        id: session.id,
      },
      "Stripe checkout session created successfully",
    );
  } catch (error) {
    console.error("Create Stripe checkout session error:", error);
    return sendError(res, 500, "Error creating Stripe checkout session", error.message);
  }
};

/**
 * Verify Stripe Checkout Session Payment
 * POST /api/payments/stripe/verify
 */
exports.verifyStripeSession = async (req, res) => {
  if (!stripe) {
    return sendError(res, 501, "Stripe is not configured on this server");
  }
  try {
    const { sessionId, orderId } = req.body;
    if (!sessionId || !orderId) {
      return sendError(res, 400, "sessionId and orderId are required");
    }

    const order = await Order.findById(orderId);
    if (!order) {
      return sendError(res, 404, "Order not found");
    }

    if (String(getOrderUserId(order)) !== String(req.userId) && req.user?.role !== "admin") {
      return sendError(res, 403, "Not authorized to verify this payment");
    }

    const session = await stripe.checkout.sessions.retrieve(sessionId);

    if (session.payment_status !== "paid") {
      return sendError(res, 400, "Payment has not been completed");
    }

    if (String(session.metadata?.orderId || "") !== String(order.id || order._id)) {
      return sendError(res, 400, "Stripe session does not match this order");
    }

    const expectedPaise = Math.round(Number(order.totalPrice || 0) * 100);
    if (
      String(session.currency || "").toLowerCase() !== "inr" ||
      Number(session.amount_total || 0) < expectedPaise
    ) {
      return sendError(res, 400, "Paid amount or currency does not match order total");
    }

    const txId = session.payment_intent || session.id;
    if (order.isPaid || order.paymentInfo?.paymentStatus === "completed") {
      if (order.paymentInfo?.paymentId === txId) {
        return sendSuccess(res, 200, order, "Stripe payment already verified");
      }
      return sendError(res, 400, "Order has already been paid with another transaction");
    }

    const updatedOrder = await Order.findByIdAndUpdate(orderId, {
      paymentInfo: {
        ...(order.paymentInfo || {}),
        paymentId: txId,
        paymentStatus: "completed",
        amountPaid: session.amount_total / 100,
        currency: "INR",
        paidAt: new Date().toISOString(),
        events: appendAuditEvent(order.paymentInfo, {
          provider: "stripe",
          type: "checkout_session.verified",
          transactionId: txId,
          amount: session.amount_total,
        }),
      },
      isPaid: true,
      paidAt: new Date().toISOString(),
      orderStatus: "confirmed",
    });

    return sendSuccess(res, 200, updatedOrder, "Stripe payment verified successfully");
  } catch (error) {
    console.error("Verify Stripe session error:", error);
    return sendError(res, 500, "Error verifying Stripe session", error.message);
  }
};

/**
 * Create Razorpay Order (STEP 2)
 * POST /api/payments/razorpay/create-order
 */
exports.createRazorpayOrder = async (req, res) => {
  if (!razorpay) {
    return sendError(res, 501, "Razorpay is not configured on this server");
  }
  try {
    const { orderId } = req.body;

    const order = await Order.findById(orderId);
    if (!order) {
      return sendError(res, 404, "Order not found");
    }

    const orderUserId = typeof order.user === "object" ? order.user?.id : order.user;
    if (String(orderUserId) !== String(req.userId) && req.user?.role !== "admin") {
      return sendError(res, 403, "Not authorized to pay for this order");
    }

    if (order.isPaid || order.paymentInfo?.paymentStatus === "completed") {
      return sendError(res, 400, "This order has already been paid");
    }

    const amountInPaise = Math.round(Number(order.totalPrice || 0) * 100);
    if (amountInPaise < 100) {
      return sendError(res, 400, "Order amount must be at least ₹1.00");
    }

    // Create Razorpay order with auto-capture enabled (STEP 2 & 8)
    const razorpayOrder = await razorpay.orders.create({
      amount: amountInPaise,
      currency: "INR",
      receipt: String(order.orderNumber || orderId).substring(0, 40),
      payment_capture: 1,
      notes: {
        orderId: String(order.id || order._id),
        userId: String(req.userId),
      },
    });

    // Store razorpayOrderId in Supabase order
    await Order.findByIdAndUpdate(orderId, {
      paymentInfo: {
        ...order.paymentInfo,
        razorpayOrderId: razorpayOrder.id,
        paymentStatus: "initiated",
      },
    });

    return sendSuccess(
      res,
      200,
      {
        id: razorpayOrder.id,
        order_id: razorpayOrder.id,
        amount: razorpayOrder.amount,
        currency: razorpayOrder.currency,
        keyId: razorpayKeyId || process.env.RAZORPAY_KEY_ID || process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
      },
      "Razorpay order created successfully",
    );
  } catch (error) {
    console.error("Create razorpay order error:", error);
    return sendError(res, 500, "Error creating Razorpay order", error.message);
  }
};

/**
 * Verify Razorpay Payment (STEP 7, 8, 9 & 10)
 * POST /api/payments/razorpay/verify
 */
exports.verifyRazorpayPayment = async (req, res) => {
  if (!razorpay) {
    return sendError(res, 501, "Razorpay is not configured on this server");
  }
  try {
    const { orderId, razorpayPaymentId, razorpayOrderId, razorpaySignature } =
      req.body;

    if (!orderId || !razorpayPaymentId || !razorpayOrderId || !razorpaySignature) {
      return sendError(res, 400, "Missing payment verification parameters");
    }

    const secret =
      process.env.RAZORPAY_KEY_SECRET ||
      process.env.RAZORPAY_SECRET_KEY ||
      razorpaySecretKey;

    if (!secret) {
      return sendError(res, 500, "Razorpay secret key not found");
    }

    // Verify HMAC-SHA256 signature using constant-time comparison
    const body = razorpayOrderId + "|" + razorpayPaymentId;
    const expectedSignature = crypto
      .createHmac("sha256", secret)
      .update(body)
      .digest("hex");

    if (!timingSafeHexEqual(expectedSignature, String(razorpaySignature))) {
      console.warn("Security Alert: Invalid Razorpay signature for order:", orderId);
      return sendError(res, 400, "Invalid payment signature. Verification failed.");
    }

    const order = await Order.findById(orderId);
    if (!order) {
      return sendError(res, 404, "Order not found");
    }

    const orderUserId = getOrderUserId(order);
    if (String(orderUserId) !== String(req.userId) && req.user?.role !== "admin") {
      return sendError(res, 403, "Not authorized to verify this payment");
    }

    // Verify razorpayOrderId matches the order created for this DB order
    if (
      order.paymentInfo?.razorpayOrderId &&
      String(order.paymentInfo.razorpayOrderId) !== String(razorpayOrderId)
    ) {
      return sendError(res, 400, "Razorpay order ID mismatch");
    }

    // Idempotency guard against duplicate submissions
    if (order.isPaid || order.paymentInfo?.paymentStatus === "completed") {
      if (order.paymentInfo?.paymentId === razorpayPaymentId) {
        return sendSuccess(res, 200, order, "Payment already verified");
      }
      return sendError(res, 400, "Order has already been paid with another transaction");
    }

    // Fetch authoritative payment state, amount, and currency from Razorpay
    const expectedPaise = Math.round(Number(order.totalPrice || 0) * 100);
    const payment = await razorpay.payments.fetch(razorpayPaymentId);
    if (!payment) {
      return sendError(res, 400, "Unable to verify payment with gateway");
    }
    if (String(payment.currency || "").toUpperCase() !== "INR" || Number(payment.amount || 0) < expectedPaise) {
      return sendError(res, 400, "Payment amount or currency mismatch");
    }
    if (payment.status === "authorized") {
      await razorpay.payments.capture(
        razorpayPaymentId,
        payment.amount,
        payment.currency || "INR",
      );
    } else if (payment.status !== "captured") {
      return sendError(res, 400, `Payment is not captured (status: ${payment.status})`);
    }

    // Update order status in Supabase
    const updatedOrder = await Order.findByIdAndUpdate(orderId, {
      paymentInfo: {
        ...(order.paymentInfo || {}),
        paymentId: razorpayPaymentId,
        razorpayOrderId: razorpayOrderId,
        paymentStatus: "completed",
        amountPaid: Number(payment.amount) / 100,
        currency: payment.currency || "INR",
        paidAt: new Date().toISOString(),
        events: appendAuditEvent(order.paymentInfo, {
          provider: "razorpay",
          type: "payment.verified",
          transactionId: razorpayPaymentId,
          amount: Number(payment.amount),
        }),
      },
      isPaid: true,
      paidAt: new Date().toISOString(),
      orderStatus: "confirmed",
    });

    // Send confirmation email
    try {
      const { data: userData } = await supabase
        .from("users")
        .select("email")
        .eq("id", req.userId)
        .single();

      if (userData && userData.email) {
        await sendOrderConfirmationEmail(userData.email, updatedOrder);
      }
    } catch (emailErr) {
      console.warn("Order confirmation email notice:", emailErr.message);
    }

    return sendSuccess(res, 200, updatedOrder, "Payment verified successfully");
  } catch (error) {
    console.error("Verify razorpay payment error:", error);
    return sendError(res, 500, "Error verifying payment", error.message);
  }
};

/**
 * Capture Razorpay Payment (Explicit STEP 8)
 * POST /api/payments/razorpay/capture
 */
exports.captureRazorpayPayment = async (req, res) => {
  if (!razorpay) {
    return sendError(res, 501, "Razorpay is not configured on this server");
  }
  try {
    const { paymentId, amount, currency = "INR" } = req.body;
    if (!paymentId || !amount) {
      return sendError(res, 400, "paymentId and amount are required");
    }

    const captured = await razorpay.payments.capture(
      paymentId,
      Math.round(Number(amount)),
      currency,
    );
    return sendSuccess(res, 200, captured, "Payment captured successfully");
  } catch (error) {
    console.error("Razorpay capture error:", error);
    return sendError(res, 500, "Error capturing payment", error.message);
  }
};

/**
 * Razorpay Webhook Handler (STEP 11: Realtime Backup)
 * POST /api/payments/razorpay/webhook
 */
exports.handleRazorpayWebhook = async (req, res) => {
  try {
    const webhookSignature = req.headers["x-razorpay-signature"];
    const webhookEventId = req.headers["x-razorpay-event-id"];
    const webhookSecret =
      process.env.RAZORPAY_WEBHOOK_SECRET || process.env.RAZORPAY_KEY_SECRET;

    if (!webhookSignature || !webhookSecret) {
      return res.status(400).json({ status: "error", message: "Missing webhook signature or secret" });
    }

    // Verify webhook signature against raw request payload when available
    const payloadToSign = req.rawBody
      ? req.rawBody
      : Buffer.from(JSON.stringify(req.body || {}), "utf8");
    const expectedSignature = crypto
      .createHmac("sha256", webhookSecret)
      .update(payloadToSign)
      .digest("hex");

    if (!timingSafeHexEqual(expectedSignature, String(webhookSignature))) {
      console.warn("Razorpay Webhook: Invalid signature rejected");
      return res.status(400).json({ status: "error", message: "Invalid webhook signature" });
    }

    const event = req.body.event;
    const payload = req.body.payload;

    console.log("Razorpay Webhook Received Event:", event);

    if (
      event === "payment.captured" ||
      event === "order.paid" ||
      event === "payment.authorized"
    ) {
      const paymentEntity = payload.payment?.entity;
      const orderNotes = paymentEntity?.notes || {};
      const orderId = orderNotes.orderId;

      if (orderId && paymentEntity) {
        const existingOrder = await Order.findById(orderId);
        if (existingOrder) {
          // Replay protection via event ID or already-paid check
          const processedEvents = Array.isArray(existingOrder.paymentInfo?.processedWebhookIds)
            ? existingOrder.paymentInfo.processedWebhookIds
            : [];
          if (webhookEventId && processedEvents.includes(webhookEventId)) {
            return res.status(200).json({ status: "ok", deduplicated: true });
          }

          const expectedPaise = Math.round(Number(existingOrder.totalPrice || 0) * 100);
          if (
            String(paymentEntity.currency || "").toUpperCase() !== "INR" ||
            Number(paymentEntity.amount || 0) < expectedPaise
          ) {
            console.warn(`Razorpay Webhook: Amount/currency mismatch on order ${orderId}`);
            return res.status(400).json({ status: "error", message: "Amount or currency mismatch" });
          }

          if (!existingOrder.isPaid) {
            await Order.findByIdAndUpdate(orderId, {
              paymentInfo: {
                ...(existingOrder.paymentInfo || {}),
                paymentId: paymentEntity.id,
                paymentStatus: "completed",
                amountPaid: Number(paymentEntity.amount) / 100,
                currency: paymentEntity.currency || "INR",
                paidAt: new Date().toISOString(),
                processedWebhookIds: webhookEventId
                  ? [...processedEvents.slice(-19), webhookEventId]
                  : processedEvents,
                events: appendAuditEvent(existingOrder.paymentInfo, {
                  provider: "razorpay_webhook",
                  type: event,
                  transactionId: paymentEntity.id,
                  eventId: webhookEventId || null,
                }),
              },
              isPaid: true,
              paidAt: new Date().toISOString(),
              orderStatus: "confirmed",
            });
            console.log(`Razorpay Webhook: Order ${orderId} marked as paid`);

            // Attempt email confirmation via webhook
            try {
              const { data: userData } = await supabase
                .from("users")
                .select("email")
                .eq("id", getOrderUserId(existingOrder))
                .single();
              if (userData && userData.email) {
                await sendOrderConfirmationEmail(userData.email, existingOrder);
              }
            } catch (emailErr) {
              console.warn("Webhook email notice:", emailErr.message);
            }
          }
        }
      }
    } else if (event === "payment.failed") {
      const paymentEntity = payload.payment?.entity;
      const orderNotes = paymentEntity?.notes || {};
      const orderId = orderNotes.orderId;

      if (orderId && paymentEntity) {
        const failedOrder = await Order.findById(orderId);
        if (failedOrder && !failedOrder.isPaid) {
          await Order.findByIdAndUpdate(orderId, {
            paymentInfo: {
              ...(failedOrder.paymentInfo || {}),
              paymentStatus: "failed",
              paymentId: paymentEntity.id,
              events: appendAuditEvent(failedOrder.paymentInfo, {
                provider: "razorpay_webhook",
                type: "payment.failed",
                transactionId: paymentEntity.id,
                eventId: webhookEventId || null,
              }),
            },
          });
          console.log(`Razorpay Webhook: Payment failed for Order ${orderId}`);
        }
      }
    } else if (event === "refund.created" || event === "refund.processed") {
      const refundEntity = payload.refund?.entity;
      const paymentId = refundEntity?.payment_id;

      if (paymentId) {
        const { data: matchedOrders } = await supabase
          .from("orders")
          .select("id")
          .eq("paymentInfo->>paymentId", paymentId);

        if (matchedOrders && matchedOrders.length > 0) {
          for (const ord of matchedOrders) {
            const fullOrd = await Order.findById(ord.id);
            if (fullOrd && fullOrd.orderStatus !== "refunded") {
              await Order.findByIdAndUpdate(ord.id, {
                orderStatus: "refunded",
                paymentInfo: {
                  ...(fullOrd.paymentInfo || {}),
                  paymentStatus: "refunded",
                  events: appendAuditEvent(fullOrd.paymentInfo, {
                    provider: "razorpay_webhook",
                    type: event,
                    transactionId: paymentId,
                    eventId: webhookEventId || null,
                  }),
                },
              });
              console.log(`Razorpay Webhook: Order ${ord.id} marked as refunded`);
            }
          }
        }
      }
    }

    return res.status(200).json({ status: "ok" });
  } catch (error) {
    console.error("Razorpay webhook error:", error);
    return res.status(500).json({ status: "error", message: "Webhook processing failed" });
  }
};

/**
 * Handle COD (Cash on Delivery)
 * POST /api/payments/cod/confirm
 */
exports.confirmCODPayment = async (req, res) => {
  try {
    const { orderId } = req.body;
    if (!orderId) {
      return sendError(res, 400, "Order ID is required");
    }

    const order = await Order.findById(orderId);
    if (!order) {
      return sendError(res, 404, "Order not found");
    }

    if (String(getOrderUserId(order)) !== String(req.userId) && req.user?.role !== "admin") {
      return sendError(res, 403, "Not authorized to confirm this order");
    }

    if (String(order.paymentMethod || "").toLowerCase() !== "cod") {
      return sendError(res, 400, "Order payment method is not Cash on Delivery");
    }

    if (order.isPaid) {
      return sendError(res, 400, "Order is already paid");
    }

    if (["cancelled", "delivered", "refunded"].includes(order.orderStatus)) {
      return sendError(res, 400, `Cannot confirm order in ${order.orderStatus} state`);
    }

    if (order.orderStatus === "confirmed") {
      return sendSuccess(res, 200, order, "COD order already confirmed");
    }

    const updatedOrder = await Order.findByIdAndUpdate(orderId, {
      paymentInfo: {
        ...(order.paymentInfo || {}),
        paymentStatus: "pending",
        paidAt: null,
        events: appendAuditEvent(order.paymentInfo, {
          provider: "cod",
          type: "cod.confirmed",
        }),
      },
      orderStatus: "confirmed",
    });

    return sendSuccess(res, 200, updatedOrder, "COD order confirmed successfully");
  } catch (error) {
    console.error("Confirm COD payment error:", error);
    return sendError(res, 500, "Error confirming COD order", error.message);
  }
};

/**
 * Disabled Direct Card Processing Endpoint
 * POST /api/payments/card/process
 * Simulated card checkout without a gateway is prohibited in production.
 */
exports.processCardPayment = async (_req, res) => {
  return sendError(
    res,
    410,
    "Direct unverified card processing is disabled. Please complete payment through Razorpay or Stripe.",
  );
};

/**
 * Get Payment Details
 * GET /api/payments/:orderId
 */
exports.getPaymentDetails = async (req, res) => {
  try {
    const { orderId } = req.params;

    const order = await Order.findById(orderId);
    if (!order) {
      return sendError(res, 404, "Order not found");
    }

    if (order.user !== req.userId && req.user.role !== "admin") {
      return sendError(res, 403, "Not authorized to view this payment");
    }

    const paymentDetails = {
      orderNumber: order.orderNumber,
      totalAmount: order.totalPrice,
      paymentMethod: order.paymentMethod,
      paymentStatus: order.paymentInfo?.paymentStatus,
      paidAt: order.paymentInfo?.paidAt,
      isPaid: order.isPaid,
    };

    return sendSuccess(
      res,
      200,
      paymentDetails,
      "Payment details fetched successfully",
    );
  } catch (error) {
    console.error("Get payment details error:", error);
    return sendError(res, 500, "Error fetching payment details", error.message);
  }
};

/**
 * Refund Payment
 * POST /api/payments/:orderId/refund (Admin only)
 */
exports.refundPayment = async (req, res) => {
  try {
    const { orderId } = req.params;
    const { reason } = req.body;

    if (req.user.role !== "admin") {
      return sendError(res, 403, "Admin access required");
    }

    const order = await Order.findById(orderId);
    if (!order) {
      return sendError(res, 404, "Order not found");
    }

    if (!order.isPaid) {
      return sendError(res, 400, "Order has not been paid");
    }

    let updatedPaymentInfo = { ...order.paymentInfo };

    try {
      // Process refund based on payment method
      if (order.paymentMethod === "stripe" && order.paymentInfo?.paymentId) {
        const refund = await stripe.refunds.create({
          payment_intent: order.paymentInfo.paymentId,
          reason: reason || "requested_by_customer",
        });

        updatedPaymentInfo.paymentStatus = "refunded";
      } else if (
        order.paymentMethod === "razorpay" &&
        order.paymentInfo?.paymentId
      ) {
        if (!razorpay) {
          return sendError(res, 501, "Razorpay is not configured on this server");
        }
        await razorpay.payments.refund(order.paymentInfo.paymentId, {
          notes: {
            reason: reason || "requested_by_customer",
          },
        });

        updatedPaymentInfo.paymentStatus = "refunded";
      }

      const updatedOrder = await Order.findByIdAndUpdate(orderId, {
        paymentInfo: updatedPaymentInfo,
      });

      return sendSuccess(res, 200, updatedOrder, "Payment refunded successfully");
    } catch (paymentError) {
      throw paymentError;
    }
  } catch (error) {
    console.error("Refund payment error:", error);
    return sendError(res, 500, "Error processing refund", error.message);
  }
};
