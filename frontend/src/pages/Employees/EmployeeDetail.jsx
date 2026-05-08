import { useParams, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { employeeAPI } from "../../api";
import { PageHeader, Button, Badge, LoadingSpinner } from "../../components";

const Field = ({ label, value }) => (
  <div style={{ marginBottom: 14 }}>
    <div
      style={{
        fontSize: 12,
        color: "#94a3b8",
        marginBottom: 3,
        textTransform: "uppercase",
        letterSpacing: ".05em",
      }}
    >
      {label}
    </div>
    <div style={{ fontSize: 14, color: "#1e293b", fontWeight: 500 }}>
      {value || "—"}
    </div>
  </div>
);

const Section = ({ title, children }) => (
  <div
    style={{
      background: "#fff",
      border: "1px solid #e2e8f0",
      borderRadius: 10,
      padding: 24,
      marginBottom: 20,
    }}
  >
    <h3
      style={{
        fontSize: 15,
        fontWeight: 600,
        color: "#374151",
        marginBottom: 18,
        paddingBottom: 12,
        borderBottom: "1px solid #f1f5f9",
      }}
    >
      {title}
    </h3>
    <div
      style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 32px" }}
    >
      {children}
    </div>
  </div>
);

const EmployeeDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const { data: emp, isLoading } = useQuery({
    queryKey: ["employee", id],
    queryFn: () => employeeAPI.getOne(id).then((r) => r.data.employee),
  });

  if (isLoading) return <LoadingSpinner />;
  if (!emp)
    return (
      <div style={{ padding: 40, color: "#64748b" }}>Employee not found.</div>
    );

  return (
    <div>
      <PageHeader
        title={emp.name}
        sub={`${emp.employeeId} · ${emp.designation || "Employee"}`}
        action={
          <div style={{ display: "flex", gap: 10 }}>
            <Button variant="secondary" onClick={() => navigate("/employees")}>
              ← Back
            </Button>
            <Button onClick={() => navigate(`/employees/${id}/edit`)}>
              Edit
            </Button>
          </div>
        }
      />

      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 16,
          background: "#fff",
          border: "1px solid #e2e8f0",
          borderRadius: 10,
          padding: 24,
          marginBottom: 20,
        }}
      >
        <div
          style={{
            width: 64,
            height: 64,
            borderRadius: "50%",
            background: "#e0e7ff",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 24,
            fontWeight: 700,
            color: "#4f46e5",
          }}
        >
          {emp.name.charAt(0).toUpperCase()}
        </div>
        <div>
          <div style={{ fontSize: 20, fontWeight: 700, color: "#1e293b" }}>
            {emp.name}
          </div>
          <div style={{ color: "#64748b", marginTop: 4 }}>
            {emp.department} · {emp.designation}
          </div>
          <div style={{ marginTop: 8 }}>
            <Badge status={emp.status} />
          </div>
        </div>
        <div style={{ marginLeft: "auto", textAlign: "right" }}>
          <div style={{ fontSize: 22, fontWeight: 700, color: "#4f46e5" }}>
            ₹{emp.salary?.toLocaleString("en-IN")}
          </div>
          <div style={{ color: "#94a3b8", fontSize: 13 }}>per month</div>
        </div>
      </div>

      <Section title="Personal Info">
        <Field label="Email" value={emp.email} />
        <Field label="Phone" value={emp.phone} />
        <Field label="Address" value={emp.address} />
        <Field
          label="Joining Date"
          value={
            emp.joiningDate
              ? new Date(emp.joiningDate).toLocaleDateString("en-IN")
              : null
          }
        />
      </Section>

      <Section title="Documents & Bank">
        <Field label="Aadhar Number" value={emp.aadharNumber} />
        <Field label="PAN Number" value={emp.panNumber} />
        <Field label="Bank Account" value={emp.bankAccount} />
        <Field label="IFSC Code" value={emp.ifscCode} />
      </Section>
    </div>
  );
};

export default EmployeeDetail;
