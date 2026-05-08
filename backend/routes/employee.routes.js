const router = require("express").Router();
const auth = require("../middleware/authMiddleware");
const {
  getAllEmployees,
  getEmployee,
  createEmployee,
  updateEmployee,
  deleteEmployee,
  getDepartments,
} = require("../controllers/employeeController");

router.use(auth);
router.get("/departments", getDepartments);
router.get("/", getAllEmployees);
router.post("/", createEmployee);
router.get("/:id", getEmployee);
router.put("/:id", updateEmployee);
router.delete("/:id", deleteEmployee);

module.exports = router;
