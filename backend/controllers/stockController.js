const Product = require("../models/Product");
const StockMovement = require("../models/StockMovement");

const getAllProducts = async (req, res, next) => {
  try {
    const { category, search, lowStock } = req.query;
    const filter = {};
    if (category) filter.category = category;
    if (search) filter.name = new RegExp(search, "i");
    if (lowStock === "true")
      filter.$expr = { $lte: ["$quantity", "$reorderLevel"] };
    const products = await Product.find(filter).sort({ name: 1 });
    res.json({ success: true, count: products.length, products });
  } catch (error) {
    next(error);
  }
};

const getProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product)
      return res
        .status(404)
        .json({ success: false, message: "Product not found." });
    res.json({ success: true, product });
  } catch (error) {
    next(error);
  }
};

const createProduct = async (req, res, next) => {
  try {
    const product = await Product.create(req.body);
    res.status(201).json({ success: true, product });
  } catch (error) {
    next(error);
  }
};

const updateProduct = async (req, res, next) => {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!product)
      return res
        .status(404)
        .json({ success: false, message: "Product not found." });
    res.json({ success: true, product });
  } catch (error) {
    next(error);
  }
};

const deleteProduct = async (req, res, next) => {
  try {
    await Product.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: "Product deleted." });
  } catch (error) {
    next(error);
  }
};

const stockIn = async (req, res, next) => {
  try {
    const { productId, quantity, reason, reference } = req.body;
    const product = await Product.findById(productId);
    if (!product)
      return res
        .status(404)
        .json({ success: false, message: "Product not found." });
    const prev = product.quantity;
    product.quantity += quantity;
    await product.save();
    await StockMovement.create({
      product: productId,
      type: "in",
      quantity,
      reason,
      reference,
      previousQuantity: prev,
      newQuantity: product.quantity,
    });
    res.json({ success: true, product });
  } catch (error) {
    next(error);
  }
};

const stockOut = async (req, res, next) => {
  try {
    const { productId, quantity, reason, reference } = req.body;
    const product = await Product.findById(productId);
    if (!product)
      return res
        .status(404)
        .json({ success: false, message: "Product not found." });
    if (product.quantity < quantity)
      return res
        .status(400)
        .json({ success: false, message: "Insufficient stock." });
    const prev = product.quantity;
    product.quantity -= quantity;
    await product.save();
    await StockMovement.create({
      product: productId,
      type: "out",
      quantity,
      reason,
      reference,
      previousQuantity: prev,
      newQuantity: product.quantity,
    });
    res.json({ success: true, product });
  } catch (error) {
    next(error);
  }
};

const getLowStockAlerts = async (req, res, next) => {
  try {
    const products = await Product.find({
      $expr: { $lte: ["$quantity", "$reorderLevel"] },
    });
    res.json({ success: true, count: products.length, products });
  } catch (error) {
    next(error);
  }
};

const getStockMovements = async (req, res, next) => {
  try {
    const { productId, type } = req.query;
    const filter = {};
    if (productId) filter.product = productId;
    if (type) filter.type = type;
    const movements = await StockMovement.find(filter)
      .populate("product", "name sku")
      .sort({ createdAt: -1 })
      .limit(100);
    res.json({ success: true, movements });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
  stockIn,
  stockOut,
  getLowStockAlerts,
  getStockMovements,
};
