import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { employeeAPI } from "../../api";
import {
  PageHeader,
  Button,
  Input,
  Select,
  LoadingSpinner,
} from "../../components";
import toast from "react-hot-toast";

const DEPARTMENTS = [
  "Management",
  "Sales",
  "Operations",
  "Accounts",
  "HR",
  "IT",
  "Production",
  "Delivery",
].map((d) => ({ value: d, label: d }));
const STATUS_OPTIONS = [
  { value: "active", label: "Active" },
  { value: "inactive", label: "Inactive" },
  { value: "terminated", label: "Terminated" },
];

const defaultForm = {
  name: "",
  email: "",
  phone: "",
  department: "",
  designation: "",
  salary: "",
  joiningDate: "",
  address: "",
  aadharNumber: "",
  panNumber: "",
  bankAccount: "",
  ifscCode: "",
  status: "active",
};

const EmployeeForm = () => {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [form, setForm] = useState(defaultForm);

  const { isLoading: fetching } = useQuery({
    queryKey: ["employee", id],
    queryFn: () => employeeAPI.getOne(id).then((r) => r.data.employee),
    enabled: isEdit,
    onSuccess: (emp) => {
      setForm({
        name: emp.name || "",
        email: emp.email || "",
        phone: emp.phone || "",
        department: emp.department || "",
        designation: emp.designation || "",
        salary: emp.salary || "",
        joiningDate: emp.joiningDate ? emp.joiningDate.split("T")[0] : "",
        address: emp.address || "",
        aadharNumber: emp.aadharNumber || "",
        panNumber: emp.panNumber || "",
        bankAccount: emp.bankAccount || "",
        ifscCode: emp.ifscCode || "",
        status: emp.status || "active",
      });
    },
  });

  const mutation = useMutation({
    mutationFn: (data) =>
      isEdit ? employeeAPI.update(id, data) : employeeAPI.create(data),
    onSuccess: () => {
      toast.success(isEdit ? "Employee updated" : "Employee created");
      qc.invalidateQueries(["employees"]);
      navigate("/employees");
    },
    onError: (err) =>
      toast.error(err.response?.data?.message || "Something went wrong"),
  });

  const set = (field) => (e) =>
    setForm((f) => ({ ...f, [field]: e.target.value }));

  const handleSubmit = (e) => {
    e.preventDefault();
    mutation.mutate({ ...form, salary: Number(form.salary) });
  };

  if (isEdit && fetching) return <LoadingSpinner />;

  const card = {
    background: "#fff",
    border: "1px solid #e2e8f0",
    borderRadius: 10,
    padding: 24,
    marginBottom: 20,
  };
  const grid2 = {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "0 20px",
  };

  return (
    <div>
      <PageHeader
        title={isEdit ? "Edit Employee" : "Add Employee"}
        sub={
          isEdit
            ? "Update employee details"
            : "Fill in the details to add a new employee"
        }
        action={
          <Button variant="secondary" onClick={() => navigate("/employees")}>
            ← Back
          </Button>
        }
      />

      <form onSubmit={handleSubmit}>
        <div style={card}>
          <h3
            style={{
              fontSize: 15,
              fontWeight: 600,
              marginBottom: 18,
              color: "#374151",
            }}
          >
            Personal Info
          </h3>
          <div style={grid2}>
            <Input
              label="Full Name *"
              value={form.name}
              onChange={set("name")}
              required
              placeholder="e.g. Ravi Kumar"
            />
            <Input
              label="Phone"
              value={form.phone}
              onChange={set("phone")}
              placeholder="10-digit mobile number"
            />
            <Input
              label="Email"
              type="email"
              value={form.email}
              onChange={set("email")}
              placeholder="employee@email.com"
            />
            <Input
              label="Address"
              value={form.address}
              onChange={set("address")}
              placeholder="Full address"
            />
          </div>
        </div>

        <div style={card}>
          <h3
            style={{
              fontSize: 15,
              fontWeight: 600,
              marginBottom: 18,
              color: "#374151",
            }}
          >
            Job Details
          </h3>
          <div style={grid2}>
            <Select
              label="Department"
              value={form.department}
              onChange={set("department")}
              options={[
                { value: "", label: "Select department" },
                ...DEPARTMENTS,
              ]}
            />
            <Input
              label="Designation"
              value={form.designation}
              onChange={set("designation")}
              placeholder="e.g. Sales Executive"
            />
            <Input
              label="Salary (₹/month)"
              type="number"
              value={form.salary}
              onChange={set("salary")}
              placeholder="e.g. 25000"
            />
            <Input
              label="Joining Date"
              type="date"
              value={form.joiningDate}
              onChange={set("joiningDate")}
            />
            {isEdit && (
              <Select
                label="Status"
                value={form.status}
                onChange={set("status")}
                options={STATUS_OPTIONS}
              />
            )}
          </div>
        </div>

        <div style={card}>
          <h3
            style={{
              fontSize: 15,
              fontWeight: 600,
              marginBottom: 18,
              color: "#374151",
            }}
          >
            Documents & Bank
          </h3>
          <div style={grid2}>
            <Input
              label="Aadhar Number"
              value={form.aadharNumber}
              onChange={set("aadharNumber")}
              placeholder="12-digit Aadhar"
            />
            <Input
              label="PAN Number"
              value={form.panNumber}
              onChange={set("panNumber")}
              placeholder="e.g. ABCDE1234F"
            />
            <Input
              label="Bank Account Number"
              value={form.bankAccount}
              onChange={set("bankAccount")}
              placeholder="Account number"
            />
            <Input
              label="IFSC Code"
              value={form.ifscCode}
              onChange={set("ifscCode")}
              placeholder="e.g. SBIN0001234"
            />
          </div>
        </div>

        <div style={{ display: "flex", gap: 12, justifyContent: "flex-end" }}>
          <Button
            variant="secondary"
            onClick={() => navigate("/employees")}
            type="button"
          >
            Cancel
          </Button>
          <Button type="submit" disabled={mutation.isPending}>
            {mutation.isPending
              ? "Saving..."
              : isEdit
                ? "Update Employee"
                : "Add Employee"}
          </Button>
        </div>
      </form>
    </div>
  );
};

export default EmployeeForm;
