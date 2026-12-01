const { supabase, makeChainable } = require("../utils/supabase");

class Coupon {
  constructor(data) {
    if (!data) return;
    Object.assign(this, data);
    this._id = data.id || data._id;
  }

  static find(queryObj = {}) {
    const promise = (async () => {
      let query = supabase.from("coupons").select("*");
      if (queryObj.isActive !== undefined) {
        query = query.eq("isActive", queryObj.isActive);
      }
      const { data, error } = await query;
      if (error) throw error;
      return (data || []).map(item => new Coupon(item));
    })();
    return makeChainable(promise);
  }

  static findOne(queryObj = {}) {
    const promise = (async () => {
      let query = supabase.from("coupons").select("*");
      if (queryObj.code) {
        query = query.eq("code", queryObj.code.toUpperCase().trim());
      }
      const { data, error } = await query;
      if (error || !data || data.length === 0) return null;
      return new Coupon(data[0]);
    })();
    return makeChainable(promise);
  }

  static findById(id) {
    const promise = (async () => {
      if (!id) return null;
      const { data, error } = await supabase.from("coupons").select("*").eq("id", id).maybeSingle();
      if (error || !data) return null;
      return new Coupon(data);
    })();
    return makeChainable(promise);
  }

  static async create(payload) {
    const cleanPayload = {
      code: payload.code.toUpperCase().trim(),
      discountType: payload.discountType || "percentage",
      discountAmount: payload.discountAmount || 0,
      minPurchase: payload.minPurchase || 0,
      maxDiscount: payload.maxDiscount || null,
      expiryDate: payload.expiryDate || null,
      usageLimit: payload.usageLimit || null,
      usageCount: payload.usageCount || 0,
      isActive: payload.isActive !== undefined ? payload.isActive : true
    };
    const { data, error } = await supabase.from("coupons").insert([cleanPayload]).select().single();
    if (error) throw error;
    return new Coupon(data);
  }

  static async findByIdAndUpdate(id, updateData, options = {}) {
    const { data, error } = await supabase
      .from("coupons")
      .update(updateData)
      .eq("id", id)
      .select()
      .single();
    if (error) throw error;
    return new Coupon(data);
  }

  static async findByIdAndDelete(id) {
    const { data, error } = await supabase.from("coupons").delete().eq("id", id).select().maybeSingle();
    if (error) throw error;
    return data ? new Coupon(data) : null;
  }

  /**
   * Validate a coupon against an order subtotal and userId, and compute the discount.
   * Returns { valid: true, discount } or { valid: false, message }.
   */
  static validateAndCalculate(coupon, orderAmount, userId = null) {
    if (!coupon) {
      return { valid: false, message: "Invalid coupon code" };
    }
    if (!coupon.isActive) {
      return { valid: false, message: "Coupon is no longer active" };
    }
    if (coupon.expiryDate && new Date(coupon.expiryDate) < new Date()) {
      return { valid: false, message: "Coupon has expired" };
    }
    if (coupon.usageLimit && Number(coupon.usageCount || 0) >= Number(coupon.usageLimit)) {
      return { valid: false, message: "Coupon usage limit reached" };
    }
    const usedBy = Array.isArray(coupon.usedBy) ? coupon.usedBy : [];
    if (userId && usedBy.map(String).includes(String(userId))) {
      return { valid: false, message: "You have already used this coupon" };
    }
    const subtotal = Number(orderAmount) || 0;
    const minPurchase = Number(coupon.minPurchase || 0);
    if (minPurchase > 0 && subtotal < minPurchase) {
      return {
        valid: false,
        message: `Minimum order amount of ₹${minPurchase.toLocaleString("en-IN")} is required for this coupon`,
      };
    }

    const rawValue = Number(coupon.discountAmount ?? coupon.discountValue ?? 0);
    let discount = 0;
    if (coupon.discountType === "percentage") {
      discount = (subtotal * rawValue) / 100;
    } else {
      discount = rawValue;
    }

    if (coupon.maxDiscount && Number(coupon.maxDiscount) > 0) {
      discount = Math.min(discount, Number(coupon.maxDiscount));
    }

    discount = Math.max(0, Math.min(subtotal, Math.round(discount * 100) / 100));
    return { valid: true, discount };
  }
}

module.exports = Coupon;
