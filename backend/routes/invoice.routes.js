const router = require("express").Router();
const auth = require("../middleware/authMiddleware");
const {
  getAllInvoices,
  getInvoice,
  createInvoice,
  updateInvoice,
  deleteInvoice,
  downloadPDF,
  sendInvoice,
  markPaid,
} = require("../controllers/invoiceController");

router.use(auth);
router.get("/", getAllInvoices);
router.post("/", createInvoice);
router.get("/:id", getInvoice);
router.put("/:id", updateInvoice);
router.delete("/:id", deleteInvoice);
router.get("/:id/pdf", downloadPDF);
router.post("/:id/send", sendInvoice);
router.patch("/:id/mark-paid", markPaid);

module.exports = router;
