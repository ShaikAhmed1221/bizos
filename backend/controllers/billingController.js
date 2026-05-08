const Bill = require("../models/Bill");

const getAllBills = async (req, res, next) => {
  try {
    const { status, search, startDate, endDate } = req.query;
    const filter = {};
    if (status) filter.status = status;
    if (search)
      filter.$or = [
        { billNumber: new RegExp(search, "i") },
        { customerName: new RegExp(search, "i") },
      ];
    if (startDate || endDate) {
      filter.createdAt = {};
      if (startDate) filter.createdAt.$gte = new Date(startDate);
      if (endDate) filter.createdAt.$lte = new Date(endDate);
    }
    const bills = await Bill.find(filter).sort({ createdAt: -1 });
    res.json({ success: true, count: bills.length, bills });
  } catch (error) {
    next(error);
  }
};

const getBill = async (req, res, next) => {
  try {
    const bill = await Bill.findById(req.params.id);
    if (!bill)
      return res
        .status(404)
        .json({ success: false, message: "Bill not found." });
    res.json({ success: true, bill });
  } catch (error) {
    next(error);
  }
};

const createBill = async (req, res, next) => {
  try {
    const { subtotal, taxRate, discount } = req.body;
    const taxAmount = ((subtotal || 0) * (taxRate || 0)) / 100;
    const total = (subtotal || 0) + taxAmount - (discount || 0);
    const bill = await Bill.create({ ...req.body, taxAmount, total });
    res.status(201).json({ success: true, bill });
  } catch (error) {
    next(error);
  }
};

const updatePayment = async (req, res, next) => {
  try {
    const { amountPaid, paymentMode } = req.body;
    const bill = await Bill.findById(req.params.id);
    if (!bill)
      return res
        .status(404)
        .json({ success: false, message: "Bill not found." });
    bill.amountPaid = amountPaid;
    bill.paymentMode = paymentMode;
    if (amountPaid >= bill.total) {
      bill.status = "paid";
      bill.paidAt = new Date();
    } else if (amountPaid > 0) bill.status = "partial";
    await bill.save();
    res.json({ success: true, bill });
  } catch (error) {
    next(error);
  }
};

const deleteBill = async (req, res, next) => {
  try {
    await Bill.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: "Bill deleted." });
  } catch (error) {
    next(error);
  }
};

const getSummary = async (req, res, next) => {
  try {
    const { startDate, endDate } = req.query;
    const dateFilter = {};
    if (startDate) dateFilter.$gte = new Date(startDate);
    if (endDate) dateFilter.$lte = new Date(endDate);
    const filter = Object.keys(dateFilter).length
      ? { createdAt: dateFilter }
      : {};

    const [totals] = await Bill.aggregate([
      { $match: filter },
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: "$total" },
          totalPaid: { $sum: "$amountPaid" },
          totalOutstanding: { $sum: "$balance" },
          count: { $sum: 1 },
        },
      },
    ]);
    res.json({
      success: true,
      summary: totals || {
        totalRevenue: 0,
        totalPaid: 0,
        totalOutstanding: 0,
        count: 0,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllBills,
  getBill,
  createBill,
  updatePayment,
  deleteBill,
  getSummary,
};
