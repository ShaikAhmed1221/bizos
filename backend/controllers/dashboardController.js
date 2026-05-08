const Employee = require("../models/Employee");
const Attendance = require("../models/Attendance");
const Bill = require("../models/Bill");
const Invoice = require("../models/Invoice");
const Product = require("../models/Product");

const getDashboardSummary = async (req, res, next) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(today.getDate() + 1);
    const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);

    const [
      totalEmployees,
      activeEmployees,
      todayAttendance,
      monthlyRevenue,
      outstandingBills,
      lowStockCount,
      unpaidInvoices,
      recentBills,
    ] = await Promise.all([
      Employee.countDocuments(),
      Employee.countDocuments({ status: "active" }),
      Attendance.countDocuments({
        date: { $gte: today, $lt: tomorrow },
        status: { $in: ["present", "late", "half-day"] },
      }),
      Bill.aggregate([
        { $match: { createdAt: { $gte: startOfMonth }, status: "paid" } },
        { $group: { _id: null, total: { $sum: "$total" } } },
      ]),
      Bill.aggregate([
        { $match: { status: { $in: ["unpaid", "partial"] } } },
        { $group: { _id: null, total: { $sum: "$balance" } } },
      ]),
      Product.countDocuments({
        $expr: { $lte: ["$quantity", "$reorderLevel"] },
      }),
      Invoice.countDocuments({ status: { $in: ["unpaid", "overdue"] } }),
      Bill.find().sort({ createdAt: -1 }).limit(5),
    ]);

    res.json({
      success: true,
      summary: {
        totalEmployees,
        activeEmployees,
        todayPresent: todayAttendance,
        monthlyRevenue: monthlyRevenue[0]?.total || 0,
        outstandingBalance: outstandingBills[0]?.total || 0,
        lowStockCount,
        unpaidInvoices,
        recentBills,
      },
    });
  } catch (error) {
    next(error);
  }
};

const getRevenueChart = async (req, res, next) => {
  try {
    const months = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date();
      d.setMonth(d.getMonth() - i);
      months.push({ year: d.getFullYear(), month: d.getMonth() + 1 });
    }

    const data = await Promise.all(
      months.map(async ({ year, month }) => {
        const start = new Date(year, month - 1, 1);
        const end = new Date(year, month, 0, 23, 59, 59);
        const [result] = await Bill.aggregate([
          { $match: { createdAt: { $gte: start, $lte: end } } },
          { $group: { _id: null, revenue: { $sum: "$total" } } },
        ]);
        return {
          month: `${year}-${String(month).padStart(2, "0")}`,
          revenue: result?.revenue || 0,
        };
      }),
    );

    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

module.exports = { getDashboardSummary, getRevenueChart };
