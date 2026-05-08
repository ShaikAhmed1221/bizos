const mongoose = require("mongoose");

const lineItemSchema = new mongoose.Schema({
  productName: { type: String, required: true },
  quantity: { type: Number, required: true },
  unit: { type: String, default: "pcs" },
  rate: { type: Number, required: true },
  amount: { type: Number, required: true },
});

const invoiceSchema = new mongoose.Schema(
  {
    invoiceNumber: { type: String, unique: true },
    type: { type: String, enum: ["invoice", "quotation"], default: "invoice" },
    clientName: { type: String, required: true, trim: true },
    clientEmail: { type: String, trim: true },
    clientPhone: { type: String, trim: true },
    clientAddress: { type: String, trim: true },
    items: [lineItemSchema],
    subtotal: { type: Number, required: true },
    taxRate: { type: Number, default: 18 },
    taxAmount: { type: Number, default: 0 },
    discount: { type: Number, default: 0 },
    total: { type: Number, required: true },
    status: {
      type: String,
      enum: ["draft", "sent", "paid", "unpaid", "overdue"],
      default: "draft",
    },
    issueDate: { type: Date, default: Date.now },
    dueDate: { type: Date },
    notes: { type: String, trim: true },
    paidAt: { type: Date },
    paymentMode: { type: String, trim: true },
  },
  { timestamps: true },
);

invoiceSchema.pre("save", async function () {
  if (!this.invoiceNumber) {
    const count = await mongoose.model("Invoice").countDocuments();
    const year = new Date().getFullYear();
    this.invoiceNumber = `INV-${year}-${String(count + 1).padStart(4, "0")}`;
  }
});

module.exports = mongoose.model("Invoice", invoiceSchema);
