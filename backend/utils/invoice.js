/**
 * Invoice/PDF Generation Utility
 * Generate GST invoices and receipts
 */

const PDFDocument = require("pdfkit");
const fs = require("fs");
const os = require("os");
const path = require("path");

/**
 * Format INR amount in ASCII-safe form for standard PDFKit Helvetica font
 */
const formatCurrency = (val) => {
  const num = Number(val || 0);
  return `Rs. ${num.toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;
};

/**
 * Build PDF invoice directly into an in-memory Buffer (serverless safe)
 */
const generateInvoiceBuffer = async (order, user) => {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({ margin: 50 });
      const chunks = [];
      doc.on("data", (chunk) => chunks.push(chunk));
      doc.on("end", () => resolve(Buffer.concat(chunks)));
      doc.on("error", reject);

      const addr = order.shippingAddress || {};
      const orderDate = order.created_at || order.createdAt || new Date().toISOString();

      // Header with company logo
      doc.fontSize(24).font("Helvetica-Bold").fillColor("#0C3A2E").text("PAVIRA", 50, 50);
      doc.fontSize(10).font("Helvetica").fillColor("#888888").text("SIGNATURE | PREMIUM HOME DECOR", 50, 80);

      // Invoice title
      doc.fontSize(20).font("Helvetica-Bold").fillColor("#D4AF37").text("ORDER INVOICE", 390, 50);

      // Invoice details
      doc.fontSize(9).font("Helvetica").fillColor("#333333");
      doc.text(`Invoice No: INV-${order.orderNumber || String(order.id || order._id || "").slice(0, 8).toUpperCase()}`, 390, 90);
      doc.text(`Date: ${new Date(orderDate).toLocaleDateString("en-IN")}`, 390, 105);
      doc.text(`Payment: ${String(order.paymentMethod || "COD").toUpperCase()} (${order.paymentInfo?.paymentStatus || "pending"})`, 390, 120);
      doc.text(`Order Status: ${String(order.orderStatus || "pending").toUpperCase()}`, 390, 135);

      // Billing & Shipping information
      doc.fontSize(12).font("Helvetica-Bold").fillColor("#0C3A2E").text("BILL & SHIP TO:", 50, 160);
      doc.fontSize(10).font("Helvetica").fillColor("#333333");
      doc.text(`${addr.fullName || user?.name || "Customer"}`, 50, 180);
      doc.text(`Phone: ${addr.phone || user?.phone || "N/A"}`, 50, 195);
      if (user && user.email) {
        doc.text(`Email: ${user.email}`, 50, 210);
      }
      doc.text(`${addr.addressLine1 || addr.address || ""}`, 50, 225);
      if (addr.addressLine2) {
        doc.text(`${addr.addressLine2}`, 50, 240);
      }
      doc.text(
        `${addr.city || ""}, ${addr.state || ""} - ${addr.postalCode || ""}`,
        50,
        addr.addressLine2 ? 255 : 240,
      );
      doc.text(`${addr.country || "India"}`, 50, addr.addressLine2 ? 270 : 255);

      // Items table header
      const tableTop = 310;
      doc.fontSize(11).font("Helvetica-Bold").fillColor("#0C3A2E");
      doc.text("Item Details", 50, tableTop);
      doc.text("Qty", 270, tableTop);
      doc.text("Unit Price", 330, tableTop);
      doc.text("Total (INR)", 440, tableTop);

      // Draw a line under header
      doc.moveTo(50, tableTop + 15).lineTo(550, tableTop + 15).strokeColor("#D4AF37").stroke();

      // Items
      doc.fontSize(10).font("Helvetica").fillColor("#333333");
      let yPosition = tableTop + 25;

      (order.items || []).forEach((item) => {
        const unitPrice = Number(item.price || 0);
        const qty = Number(item.quantity || 1);
        const itemTotal = unitPrice * qty;

        doc.text(String(item.name || "Product").substring(0, 34), 50, yPosition);
        doc.text(String(qty), 270, yPosition);
        doc.text(formatCurrency(unitPrice), 330, yPosition);
        doc.text(formatCurrency(itemTotal), 440, yPosition);

        yPosition += 24;
      });

      // Draw another line
      doc.moveTo(50, yPosition).lineTo(550, yPosition).strokeColor("#D4AF37").stroke();

      // Totals section
      yPosition += 15;
      doc.fontSize(11).font("Helvetica-Bold").fillColor("#0C3A2E");
      doc.text("Subtotal:", 310, yPosition);
      doc.font("Helvetica").fillColor("#333333").text(formatCurrency(order.itemsPrice), 440, yPosition);

      if (Number(order.taxPrice || 0) > 0) {
        yPosition += 20;
        doc.font("Helvetica-Bold").fillColor("#0C3A2E").text("Tax:", 310, yPosition);
        doc.font("Helvetica").fillColor("#333333").text(formatCurrency(order.taxPrice), 440, yPosition);
      }

      yPosition += 20;
      doc.font("Helvetica-Bold").fillColor("#0C3A2E").text("Shipping:", 310, yPosition);
      doc.font("Helvetica").fillColor("#333333").text(Number(order.shippingPrice || 0) === 0 ? "FREE" : formatCurrency(order.shippingPrice), 440, yPosition);

      if (Number(order.discountPrice || 0) > 0) {
        yPosition += 20;
        doc.font("Helvetica-Bold").fillColor("#2A7D6B").text("Discount:", 310, yPosition);
        doc.text(`-${formatCurrency(order.discountPrice)}`, 440, yPosition);
      }

      yPosition += 25;
      doc.fontSize(12).font("Helvetica-Bold").fillColor("#0C3A2E");
      doc.text("TOTAL AMOUNT:", 310, yPosition);
      doc.text(formatCurrency(order.totalPrice), 440, yPosition);

      // Footer
      doc.fontSize(8).font("Helvetica").fillColor("#888888");
      doc.text("This is an electronically generated invoice. No signature required.", 50, 740);
      doc.text("Thank you for your purchase from Pavira Signature!", 50, 755);
      doc.text("(c) 2026 Pavira Signature. All rights reserved.", 50, 770);

      doc.end();
    } catch (error) {
      reject(error);
    }
  });
};

/**
 * Legacy helper writing PDF into OS tmp directory if a file path is explicitly requested
 */
const generateInvoice = async (order, user) => {
  const buffer = await generateInvoiceBuffer(order, user);
  const invoicesDir = path.join(os.tmpdir(), "pavira-invoices");
  if (!fs.existsSync(invoicesDir)) {
    fs.mkdirSync(invoicesDir, { recursive: true });
  }
  const filename = `invoice-${order._id || order.id}.pdf`;
  const filepath = path.join(invoicesDir, filename);
  await fs.promises.writeFile(filepath, buffer);
  return filepath;
};

module.exports = {
  generateInvoice,
  generateInvoiceBuffer,
};
