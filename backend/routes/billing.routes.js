const router = require("express").Router();
const auth = require("../middleware/authMiddleware");
const {
  getAllBills,
  getBill,
  createBill,
  updatePayment,
  deleteBill,
  getSummary,
} = require("../controllers/billingController");

router.use(auth);
router.get("/summary", getSummary);
router.get("/", getAllBills);
router.post("/", createBill);
router.get("/:id", getBill);
router.patch("/:id/payment", updatePayment);
router.delete("/:id", deleteBill);

module.exports = router;
