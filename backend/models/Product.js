const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Product name is required"],
      trim: true,
    },
    sku: { type: String, unique: true, trim: true },
    category: { type: String, trim: true },
    unit: { type: String, default: "pcs", trim: true },
    quantity: { type: Number, default: 0 },
    reorderLevel: { type: Number, default: 10 },
    costPrice: { type: Number, default: 0 },
    sellingPrice: { type: Number, default: 0 },
    supplier: { name: String, phone: String, email: String },
    description: { type: String, trim: true },
    barcode: { type: String, trim: true },
  },
  { timestamps: true },
);

productSchema.virtual("isLowStock").get(function () {
  return this.quantity <= this.reorderLevel;
});

productSchema.pre("save", async function () {
  if (!this.sku) {
    const count = await mongoose.model("Product").countDocuments();
    this.sku = `SKU${String(count + 1).padStart(5, "0")}`;
  }
});

module.exports = mongoose.model("Product", productSchema);
