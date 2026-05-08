const router = require("express").Router();
const auth = require("../middleware/authMiddleware");
const {
  getAllProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
  stockIn,
  stockOut,
  getLowStockAlerts,
  getStockMovements,
} = require("../controllers/stockController");

router.use(auth);
router.get("/low-alert", getLowStockAlerts);
router.get("/movements", getStockMovements);
router.post("/in", stockIn);
router.post("/out", stockOut);
router.get("/", getAllProducts);
router.post("/", createProduct);
router.get("/:id", getProduct);
router.put("/:id", updateProduct);
router.delete("/:id", deleteProduct);

module.exports = router;
