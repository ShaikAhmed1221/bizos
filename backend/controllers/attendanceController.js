const Attendance = require("../models/Attendance");
const Employee = require("../models/Employee");

const markAttendance = async (req, res, next) => {
  try {
    const { employee, date, status, checkIn, checkOut, overtimeHours, notes } =
      req.body;
    const attendance = await Attendance.findOneAndUpdate(
      { employee, date: new Date(date) },
      { status, checkIn, checkOut, overtimeHours, notes },
      { upsert: true, new: true, runValidators: true },
    );
    res.json({ success: true, attendance });
  } catch (error) {
    next(error);
  }
};

const markBulkAttendance = async (req, res, next) => {
  try {
    const { records } = req.body;
    const ops = records.map(
      ({ employee, date, status, checkIn, checkOut }) => ({
        updateOne: {
          filter: { employee, date: new Date(date) },
          update: { status, checkIn, checkOut },
          upsert: true,
        },
      }),
    );
    await Attendance.bulkWrite(ops);
    res.json({ success: true, message: `${records.length} records updated.` });
  } catch (error) {
    next(error);
  }
};

const getTodayAttendance = async (req, res, next) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(today.getDate() + 1);

    const employees = await Employee.find({ status: "active" }).select(
      "name employeeId department",
    );
    const records = await Attendance.find({
      date: { $gte: today, $lt: tomorrow },
    });

    const recordMap = {};
    records.forEach((r) => {
      recordMap[r.employee.toString()] = r;
    });

    const result = employees.map((emp) => ({
      employee: emp,
      attendance: recordMap[emp._id.toString()] || null,
    }));

    res.json({ success: true, date: today, result });
  } catch (error) {
    next(error);
  }
};

const getMonthlyReport = async (req, res, next) => {
  try {
    const { month, year, employeeId } = req.query;
    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0, 23, 59, 59);

    const filter = { date: { $gte: startDate, $lte: endDate } };
    if (employeeId) filter.employee = employeeId;

    const records = await Attendance.find(filter).populate(
      "employee",
      "name employeeId department",
    );

    const summary = {};
    records.forEach((r) => {
      const id = r.employee._id.toString();
      if (!summary[id]) {
        summary[id] = {
          employee: r.employee,
          present: 0,
          absent: 0,
          halfDay: 0,
          late: 0,
          leave: 0,
          holiday: 0,
        };
      }
      if (r.status === "present") summary[id].present++;
      else if (r.status === "absent") summary[id].absent++;
      else if (r.status === "half-day") summary[id].halfDay++;
      else if (r.status === "late") summary[id].late++;
      else if (r.status === "leave") summary[id].leave++;
      else if (r.status === "holiday") summary[id].holiday++;
    });

    res.json({
      success: true,
      month,
      year,
      records,
      summary: Object.values(summary),
    });
  } catch (error) {
    next(error);
  }
};

const getEmployeeAttendance = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { month, year } = req.query;
    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0, 23, 59, 59);
    const records = await Attendance.find({
      employee: id,
      date: { $gte: startDate, $lte: endDate },
    }).sort({ date: 1 });
    res.json({ success: true, records });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  markAttendance,
  markBulkAttendance,
  getTodayAttendance,
  getMonthlyReport,
  getEmployeeAttendance,
};
