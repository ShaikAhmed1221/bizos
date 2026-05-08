const mongoose = require("mongoose");

const employeeSchema = new mongoose.Schema(
  {
    employeeId: { type: String, unique: true, trim: true },
    name: { type: String, required: [true, "Name is required"], trim: true },
    email: { type: String, lowercase: true, trim: true },
    phone: { type: String, trim: true },
    department: { type: String, trim: true },
    designation: { type: String, trim: true },
    salary: { type: Number, default: 0 },
    joiningDate: { type: Date, default: Date.now },
    address: { type: String, trim: true },
    aadharNumber: { type: String, trim: true },
    panNumber: { type: String, trim: true },
    bankAccount: { type: String, trim: true },
    ifscCode: { type: String, trim: true },
    documents: [{ name: String, url: String }],
    status: {
      type: String,
      enum: ["active", "inactive", "terminated"],
      default: "active",
    },
    photo: { type: String },
    emergencyContact: { name: String, phone: String, relation: String },
  },
  { timestamps: true },
);

employeeSchema.pre("save", async function () {
  if (!this.employeeId) {
    const count = await mongoose.model("Employee").countDocuments();
    this.employeeId = `EMP${String(count + 1).padStart(4, "0")}`;
  }
});

module.exports = mongoose.model("Employee", employeeSchema);
