const router = require("express").Router();
const auth = require("../middleware/authMiddleware");
const {
  getDashboardSummary,
  getRevenueChart,
} = require("../controllers/dashboardController");

router.use(auth);
router.get("/summary", getDashboardSummary);
router.get("/revenue-chart", getRevenueChart);

module.exports = router;
