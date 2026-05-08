const Owner = require("../models/Owner");
const { signToken } = require("../utils/jwtHelper");

// POST /api/auth/register  (run once to create the owner)
const register = async (req, res, next) => {
  try {
    const existing = await Owner.findOne();
    if (existing) {
      return res.status(400).json({
        success: false,
        message: "Owner already registered. Only one owner allowed.",
      });
    }
    const owner = await Owner.create(req.body);
    const token = signToken({ id: owner._id, role: "owner" });
    res.status(201).json({ success: true, token, owner });
  } catch (error) {
    next(error);
  }
};

// POST /api/auth/login
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res
        .status(400)
        .json({ success: false, message: "Email and password are required." });
    }
    const owner = await Owner.findOne({ email }).select("+password");
    if (!owner || !(await owner.comparePassword(password))) {
      return res
        .status(401)
        .json({ success: false, message: "Invalid email or password." });
    }
    const token = signToken({ id: owner._id, role: "owner" });
    res.json({ success: true, token, owner });
  } catch (error) {
    next(error);
  }
};

// GET /api/auth/me
const getMe = async (req, res, next) => {
  try {
    const owner = await Owner.findById(req.owner.id);
    res.json({ success: true, owner });
  } catch (error) {
    next(error);
  }
};

// PUT /api/auth/profile
const updateProfile = async (req, res, next) => {
  try {
    const allowed = [
      "name",
      "businessName",
      "phone",
      "address",
      "gstNumber",
      "logo",
    ];
    const updates = {};
    allowed.forEach((field) => {
      if (req.body[field] !== undefined) updates[field] = req.body[field];
    });
    const owner = await Owner.findByIdAndUpdate(req.owner.id, updates, {
      new: true,
      runValidators: true,
    });
    res.json({ success: true, owner });
  } catch (error) {
    next(error);
  }
};

// PUT /api/auth/change-password
const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const owner = await Owner.findById(req.owner.id).select("+password");
    if (!(await owner.comparePassword(currentPassword))) {
      return res
        .status(401)
        .json({ success: false, message: "Current password is incorrect." });
    }
    owner.password = newPassword;
    await owner.save();
    res.json({ success: true, message: "Password updated successfully." });
  } catch (error) {
    next(error);
  }
};

module.exports = { register, login, getMe, updateProfile, changePassword };
