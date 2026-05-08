const mongoose = require("mongoose");

const billItemSchema = new mongoose.Schema({
  name: { type: String, required: true },
  quantity: { type: Number, required: true },
  rate: { type: Number, required: true },
  amount: { type: Number, required: true },
});

const billSchema = new mongoose.Schema(
  {
    billNumber: { type: String, unique: true },
    customerName: { type: String, required: true, trim: true },
    customerPhone: { type: String, trim: true },
    items: [billItemSchema],
    subtotal: { type: Number, required: true },
    taxRate: { type: Number, default: 0 },
    taxAmount: { type: Number, default: 0 },
    discount: { type: Number, default: 0 },
    total: { type: Number, required: true },
    amountPaid: { type: Number, default: 0 },
    balance: { type: Number, default: 0 },
    paymentMode: {
      type: String,
      enum: ["cash", "upi", "card", "bank", "cheque", "other"],
      default: "cash",
    },
    status: {
      type: String,
      enum: ["paid", "unpaid", "partial"],
      default: "unpaid",
    },
    paidAt: { type: Date },
    notes: { type: String, trim: true },
  },
  { timestamps: true },
);

billSchema.pre("save", async function () {
  if (!this.billNumber) {
    const count = await mongoose.model("Bill").countDocuments();
    this.billNumber = `BILL-${String(count + 1).padStart(5, "0")}`;
  }
  this.balance = this.total - this.amountPaid;
  if (this.amountPaid >= this.total) this.status = "paid";
  else if (this.amountPaid > 0) this.status = "partial";
  else this.status = "unpaid";
});

module.exports = mongoose.model("Bill", billSchema);
