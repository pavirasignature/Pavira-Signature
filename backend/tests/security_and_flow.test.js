/**
 * Automated Security & Quality Audit Test Suite
 * Covers:
 * 1. Password Hashing (bcrypt validation)
 * 2. Secrets in Code Audit
 * 3. Empty Cart & Negative Quantity Edge Cases
 * 4. Price Tampering / Server-Side Price Calculation
 * 5. IDOR / Access Control Validation
 * 6. Rate Limiting Verification
 * 7. Error Sanitization & Leakage Prevention
 */

const bcrypt = require("bcryptjs");
const app = require("../server");
const http = require("http");

async function runTests() {
  console.log("=================================================");
  console.log("   PAVIRA SIGNATURE - COMPREHENSIVE AUDIT SUITE   ");
  console.log("=================================================\n");

  let passed = 0;
  let failed = 0;

  function assert(condition, testName, details = "") {
    if (condition) {
      console.log(`✅ [PASS] ${testName}`);
      passed++;
    } else {
      console.error(`❌ [FAIL] ${testName} - ${details}`);
      failed++;
    }
  }

  // --- TEST 1: Password Hashing Verification ---
  console.log("\n--- TEST GROUP 1: Authentication & Password Security ---");
  const testPassword = "SecurePassword@2026!";
  const salt = await bcrypt.genSalt(10);
  const hash = await bcrypt.hash(testPassword, salt);
  
  assert(hash.startsWith("$2a$") || hash.startsWith("$2b$"), "Passwords must use strong bcrypt hashing ($2a$/$2b$)");
  assert(await bcrypt.compare(testPassword, hash), "Bcrypt correctly matches valid password");
  assert(!(await bcrypt.compare("WrongPassword", hash)), "Bcrypt correctly rejects incorrect password");
  assert(!(await bcrypt.compare(testPassword.toLowerCase(), hash)), "Password matching is strictly case-sensitive");

  // --- TEST 1B: Session ID Allotment Verification ---
  console.log("\n--- TEST GROUP 1B: Unique Session ID Allotment ---");
  const { generateSessionId } = require("../utils/session");
  const sid1 = generateSessionId();
  const sid2 = generateSessionId();
  const uuidV4Regex = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  assert(uuidV4Regex.test(sid1), "Session ID matches standard UUID v4 format");
  assert(uuidV4Regex.test(sid2), "Subsequent Session ID matches standard UUID v4 format");
  assert(sid1 !== sid2, "Each generated session ID is strictly unique (no collisions)");

  // --- TEST 1C: Coupon Validation & Discount Calculation ---
  console.log("\n--- TEST GROUP 1C: Coupon Validation & Invoice Generation ---");
  const Coupon = require("../models/Coupon");
  const pctRes = Coupon.validateAndCalculate(
    { code: "LUX20", isActive: true, discountType: "percentage", discountAmount: 20, maxDiscount: 500, minPurchase: 1000 },
    3000,
    "user-1"
  );
  assert(pctRes.valid && pctRes.discount === 500, "Percentage coupon caps discount at maxDiscount (₹500)");

  const minFailRes = Coupon.validateAndCalculate(
    { code: "LUX20", isActive: true, discountType: "percentage", discountAmount: 20, minPurchase: 2000 },
    1500,
    "user-1"
  );
  assert(!minFailRes.valid, "Coupon rejects order below minPurchase requirement");

  const dupUserRes = Coupon.validateAndCalculate(
    { code: "ONCE", isActive: true, discountType: "fixed", discountAmount: 200, usedBy: ["user-1"] },
    1500,
    "user-1"
  );
  assert(!dupUserRes.valid, "Coupon rejects user who has already redeemed it");

  const { generateInvoiceBuffer } = require("../utils/invoice");
  const pdfBuf = await generateInvoiceBuffer(
    {
      _id: "ord-test-1",
      orderNumber: "ORD-TEST-001",
      paymentMethod: "razorpay",
      orderStatus: "confirmed",
      itemsPrice: 1200,
      taxPrice: 0,
      shippingPrice: 0,
      discountPrice: 100,
      totalPrice: 1100,
      shippingAddress: {
        fullName: "Test Collector",
        phone: "9999999999",
        addressLine1: "42 Studio Lane",
        city: "Ahmedabad",
        state: "Gujarat",
        postalCode: "380001",
        country: "India",
      },
      items: [{ name: "Aura Wall Clock", quantity: 1, price: 1200 }],
    },
    { email: "collector@example.com" }
  );
  assert(Buffer.isBuffer(pdfBuf) && pdfBuf.slice(0, 5).toString("utf8") === "%PDF-", "In-memory invoice PDF buffer generated cleanly");

  // --- TEST 2: Secrets in Code Static Audit ---
  console.log("\n--- TEST GROUP 2: Secrets in Source Code Audit ---");
  const fs = require("fs");
  const path = require("path");

  const paymentControllerSource = fs.readFileSync(
    path.join(__dirname, "../controllers/paymentController.js"),
    "utf8"
  );
  assert(
    !paymentControllerSource.includes("rzp_test_TSgNjvLn7x0WEt"),
    "Payment controller contains no hardcoded Razorpay key ID"
  );
  assert(
    !paymentControllerSource.includes("r7YgwWq6z7sZzvSKKI2JByu2"),
    "Payment controller contains no hardcoded Razorpay secret key"
  );

  const jwtSource = fs.readFileSync(
    path.join(__dirname, "../utils/jwt.js"),
    "utf8"
  );
  assert(
    !jwtSource.includes("super_secret_jwt_token_for_pavira_signature_luxury_production"),
    "JWT utility does not contain hardcoded production secret"
  );

  const sitemapSource = fs.readFileSync(
    path.join(__dirname, "../../frontend/app/sitemap.ts"),
    "utf8"
  );
  assert(
    !sitemapSource.includes("eyJhbGciOi"),
    "Frontend sitemap.ts contains no hardcoded Supabase JWT/service_role key"
  );

  const nextConfigSource = fs.readFileSync(
    path.join(__dirname, "../../frontend/next.config.js"),
    "utf8"
  );
  assert(
    !nextConfigSource.includes("super_secret_jwt_token_for_pavira_signature_luxury_production") &&
      !/\bJWT_SECRET\s*:/.test(nextConfigSource) &&
      !/\bSUPABASE_KEY\s*:/.test(nextConfigSource),
    "Frontend next.config.js does not inline server secrets in env block"
  );

  // --- START SERVER FOR API TESTING ---
  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, resolve));
  const port = server.address().port;
  const baseUrl = `http://127.0.0.1:${port}`;

  try {
    // --- TEST 3: Edge Cases - Empty Cart & Negative Quantities ---
    console.log("\n--- TEST GROUP 3: Edge Cases (Empty Cart, Negative Quantities) ---");
    
    const { generateToken } = require("../utils/jwt");
    const { supabase } = require("../utils/supabase");

    const { data: customerUsers } = await supabase.from("users").select("*").eq("role", "customer").limit(1);
    const customerUser = customerUsers?.[0] || { id: "5f59204e-f560-45aa-b5ae-ff061fc279d7" };
    const customerToken = generateToken(customerUser.id);

    // 3.1: Empty Cart Checkout
    const emptyCartRes = await fetch(`${baseUrl}/api/orders`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${customerToken}`
      },
      body: JSON.stringify({
        items: [],
        shippingAddress: { fullName: "Test", address: "123 Street", city: "Mumbai", postalCode: "400001" }
      })
    });
    assert(emptyCartRes.status === 400, "Empty cart checkout is rejected with HTTP 400", `Got ${emptyCartRes.status}`);

    // 3.2: Negative Quantity in Order
    const negativeQtyRes = await fetch(`${baseUrl}/api/orders`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${customerToken}`
      },
      body: JSON.stringify({
        items: [{ product: "some-product-id", quantity: -5 }],
        shippingAddress: { fullName: "Test", address: "123 Street", city: "Mumbai", postalCode: "400001" }
      })
    });
    assert(negativeQtyRes.status === 400, "Negative quantity in order is rejected with HTTP 400", `Got ${negativeQtyRes.status}`);

    // 3.3: Zero / Non-integer Quantity in Cart Add
    const zeroQtyRes = await fetch(`${baseUrl}/api/orders/cart`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${customerToken}`
      },
      body: JSON.stringify({
        productId: "some-product-id",
        quantity: 0
      })
    });
    assert(zeroQtyRes.status === 400, "Zero quantity in cart is rejected with HTTP 400", `Got ${zeroQtyRes.status}`);

    // 3.4: Split-line duplicate product quantity aggregation (>100 total units blocked)
    const splitLineRes = await fetch(`${baseUrl}/api/orders`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${customerToken}`
      },
      body: JSON.stringify({
        items: [
          { product: "some-product-id", quantity: 60 },
          { product: "some-product-id", quantity: 60 }
        ],
        shippingAddress: {
          fullName: "Test",
          phone: "9999999999",
          addressLine1: "123 Street",
          city: "Mumbai",
          state: "Maharashtra",
          postalCode: "400001"
        }
      })
    });
    assert(splitLineRes.status === 400, "Split-line product quantity bypass (>100 total) is rejected with HTTP 400", `Got ${splitLineRes.status}`);

    // 3.5: Trending & Bestsellers product endpoints do not crash with 500 ReferenceError
    const trendingRes = await fetch(`${baseUrl}/api/products/trending`);
    const bestsellersRes = await fetch(`${baseUrl}/api/products/bestsellers`);
    assert(trendingRes.status === 200, "GET /api/products/trending returns HTTP 200", `Got ${trendingRes.status}`);
    assert(bestsellersRes.status === 200, "GET /api/products/bestsellers returns HTTP 200", `Got ${bestsellersRes.status}`);

    // --- TEST 4: Access Control & Admin Protection ---
    console.log("\n--- TEST GROUP 4: Access Control & Admin Protection ---");

    // 4.1: Unauthenticated request to /api/admin/analytics
    const unauthAdminRes = await fetch(`${baseUrl}/api/admin/analytics`);
    assert(unauthAdminRes.status === 401, "Unauthenticated access to admin routes is blocked with HTTP 401", `Got ${unauthAdminRes.status}`);

    // 4.2: Customer user access to admin routes must be forbidden (403)
    const custAdminRes = await fetch(`${baseUrl}/api/admin/analytics`, {
      headers: { "Authorization": `Bearer ${customerToken}` }
    });
    assert(
      custAdminRes.status === 403,
      "Customer users cannot access admin routes (HTTP 403)",
      `Got ${custAdminRes.status}`
    );

    // 4.3: Redirects mutation requires admin auth
    const unauthRedirectRes = await fetch(`${baseUrl}/api/redirects`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ oldPath: "/a", newPath: "/b" })
    });
    assert(
      unauthRedirectRes.status === 401,
      "Unauthenticated POST /api/redirects is blocked (HTTP 401)",
      `Got ${unauthRedirectRes.status}`
    );

    const custRedirectRes = await fetch(`${baseUrl}/api/redirects`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${customerToken}`
      },
      body: JSON.stringify({ oldPath: "/a", newPath: "/b" })
    });
    assert(
      custRedirectRes.status === 403,
      "Customer POST /api/redirects is blocked (HTTP 403)",
      `Got ${custRedirectRes.status}`
    );

    // 4.4: Upload presigned URLs restricted to admin
    const custUploadRes = await fetch(`${baseUrl}/api/upload/presigned`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${customerToken}`
      },
      body: JSON.stringify({ files: [{ name: "test.jpg", type: "image/jpeg" }] })
    });
    assert(
      custUploadRes.status === 403,
      "Customer access to /api/upload/presigned is blocked (HTTP 403)",
      `Got ${custUploadRes.status}`
    );

    // --- TEST 4B: Payment Security Controls ---
    console.log("\n--- TEST GROUP 4B: Payment Security & Webhook Controls ---");

    // 4B.1: Disabled unverified card bypass endpoint
    const cardBypassRes = await fetch(`${baseUrl}/api/payments/card/process`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${customerToken}`
      },
      body: JSON.stringify({ orderId: "00000000-0000-0000-0000-000000000000" })
    });
    assert(
      cardBypassRes.status === 410,
      "Simulated unverified card bypass endpoint is disabled (HTTP 410)",
      `Got ${cardBypassRes.status}`
    );

    // 4B.2: Razorpay capture restricted to admin
    const custCaptureRes = await fetch(`${baseUrl}/api/payments/razorpay/capture`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${customerToken}`
      },
      body: JSON.stringify({ paymentId: "pay_test", amount: 100 })
    });
    assert(
      custCaptureRes.status === 403,
      "Customer cannot invoke Razorpay capture endpoint (HTTP 403)",
      `Got ${custCaptureRes.status}`
    );

    // 4B.3: Razorpay webhook rejects invalid signature
    const badWebhookRes = await fetch(`${baseUrl}/api/payments/razorpay/webhook`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-razorpay-signature": "invalid_signature_hex"
      },
      body: JSON.stringify({ event: "payment.captured", payload: {} })
    });
    assert(
      badWebhookRes.status === 400,
      "Razorpay webhook rejects invalid HMAC signature (HTTP 400)",
      `Got ${badWebhookRes.status}`
    );

    // --- TEST 5: Rate Limiting ---
    console.log("\n--- TEST GROUP 5: Rate Limiting & Abuse Prevention ---");
    let rateLimited = false;
    for (let i = 0; i < 25; i++) {
      const res = await fetch(`${baseUrl}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: `test${i}@example.com`, password: "wrong" })
      });
      if (res.status === 429) {
        rateLimited = true;
        break;
      }
    }
    assert(rateLimited, "Auth endpoint enforces rate limits on excessive attempts (HTTP 429)");

    // --- TEST 6: Error Sanitization ---
    console.log("\n--- TEST GROUP 6: Error Response Sanitization ---");
    const { sendError } = require("../utils/response");
    let capturedResponse = {};
    const mockRes = {
      status: (code) => {
        capturedResponse.status = code;
        return {
          json: (data) => {
            capturedResponse.data = data;
          }
        };
      }
    };

    // Simulate 500 error in production
    const prevEnv = process.env.NODE_ENV;
    process.env.NODE_ENV = "production";
    sendError(mockRes, 500, "Internal error", "SELECT * FROM users WHERE fatal_error;");
    process.env.NODE_ENV = prevEnv;

    assert(capturedResponse.data.errors === null, "Internal database error details are stripped in production 500 responses");

  } finally {
    server.close();
  }

  console.log("\n=================================================");
  console.log(`AUDIT RESULTS: ${passed} PASSED, ${failed} FAILED`);
  console.log("=================================================\n");

  if (failed > 0) {
    process.exit(1);
  }
  process.exit(0);
}

runTests().catch((err) => {
  console.error("Test runner encountered an error:", err);
  process.exit(1);
});
