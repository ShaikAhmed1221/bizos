const router = require("express").Router();
const auth = require("../middleware/authMiddleware");
const {
  markAttendance,
  markBulkAttendance,
  getTodayAttendance,
  getMonthlyReport,
  getEmployeeAttendance,
} = require("../controllers/attendanceController");

router.use(auth);
router.post("/mark", markAttendance);
router.post("/bulk", markBulkAttendance);
router.get("/today", getTodayAttendance);
router.get("/report", getMonthlyReport);
router.get("/employee/:id", getEmployeeAttendance);

module.exports = router;
