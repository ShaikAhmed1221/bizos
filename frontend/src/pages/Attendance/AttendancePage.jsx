import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { attendanceAPI } from "../../api";
import { PageHeader, Button, LoadingSpinner } from "../../components";
import toast from "react-hot-toast";

const STATUS_OPTIONS = [
  "present",
  "absent",
  "half-day",
  "late",
  "leave",
  "holiday",
];

const STATUS_COLORS = {
  present: "#16a34a",
  absent: "#dc2626",
  "half-day": "#d97706",
  late: "#ea580c",
  leave: "#7c3aed",
  holiday: "#0891b2",
};

const AttendancePage = () => {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const today = new Date().toISOString().split("T")[0];
  const [records, setRecords] = useState({});
  const [saved, setSaved] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ["attendance-today"],
    queryFn: () => attendanceAPI.getToday().then((r) => r.data.result),
    onSuccess: (result) => {
      const init = {};
      result.forEach(({ employee, attendance }) => {
        init[employee._id] = attendance?.status || "present";
      });
      setRecords(init);
    },
  });

  const bulkMutation = useMutation({
    mutationFn: (recs) => attendanceAPI.bulkMark(recs),
    onSuccess: () => {
      toast.success("Attendance saved successfully!");
      setSaved(true);
      qc.invalidateQueries(["attendance-today"]);
    },
    onError: () => toast.error("Failed to save attendance"),
  });

  const handleSave = () => {
    if (!data) return;
    const recs = data.map(({ employee }) => ({
      employee: employee._id,
      date: today,
      status: records[employee._id] || "present",
    }));
    bulkMutation.mutate(recs);
  };

  const setStatus = (empId, status) => {
    setRecords((prev) => ({ ...prev, [empId]: status }));
    setSaved(false);
  };

  if (isLoading) return <LoadingSpinner text="Loading today's attendance..." />;

  const employees = data || [];

  const counts = STATUS_OPTIONS.reduce((acc, s) => {
    acc[s] = Object.values(records).filter((v) => v === s).length;
    return acc;
  }, {});

  return (
    <div>
      <PageHeader
        title="Attendance"
        sub={`Mark attendance for ${new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}`}
        action={
          <div style={{ display: "flex", gap: 10 }}>
            <Button
              variant="secondary"
              onClick={() => navigate("/attendance/report")}
            >
              Monthly Report
            </Button>
            <Button
              onClick={handleSave}
              disabled={bulkMutation.isPending || saved}
            >
              {bulkMutation.isPending
                ? "Saving..."
                : saved
                  ? "✓ Saved"
                  : "Save Attendance"}
            </Button>
          </div>
        }
      />

      <div style={{ display: "flex", gap: 12, marginBottom: 24 }}>
        {STATUS_OPTIONS.map((s) => (
          <div
            key={s}
            style={{
              background: "#fff",
              border: "1px solid #e2e8f0",
              borderRadius: 8,
              padding: "10px 16px",
              textAlign: "center",
              minWidth: 90,
            }}
          >
            <div
              style={{ fontSize: 20, fontWeight: 700, color: STATUS_COLORS[s] }}
            >
              {counts[s] || 0}
            </div>
            <div
              style={{
                fontSize: 11,
                color: "#64748b",
                textTransform: "capitalize",
                marginTop: 2,
              }}
            >
              {s}
            </div>
          </div>
        ))}
      </div>

      <div
        style={{
          background: "#fff",
          border: "1px solid #e2e8f0",
          borderRadius: 10,
          overflow: "hidden",
        }}
      >
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ background: "#f8fafc" }}>
              {["Employee", "Dept", "Status", "Mark Attendance"].map((h) => (
                <th
                  key={h}
                  style={{
                    padding: "12px 16px",
                    textAlign: "left",
                    fontSize: 12,
                    fontWeight: 600,
                    color: "#64748b",
                    textTransform: "uppercase",
                    borderBottom: "1px solid #e2e8f0",
                  }}
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {employees.length === 0 ? (
              <tr>
                <td
                  colSpan={4}
                  style={{ padding: 40, textAlign: "center", color: "#94a3b8" }}
                >
                  No active employees found. Add employees first.
                </td>
              </tr>
            ) : (
              employees.map(({ employee }) => {
                const status = records[employee._id] || "present";
                return (
                  <tr
                    key={employee._id}
                    style={{ borderBottom: "1px solid #f1f5f9" }}
                  >
                    <td style={{ padding: "12px 16px" }}>
                      <div style={{ fontWeight: 500, color: "#1e293b" }}>
                        {employee.name}
                      </div>
                      <div style={{ fontSize: 12, color: "#94a3b8" }}>
                        {employee.employeeId}
                      </div>
                    </td>
                    <td
                      style={{
                        padding: "12px 16px",
                        color: "#64748b",
                        fontSize: 13,
                      }}
                    >
                      {employee.department || "—"}
                    </td>
                    <td style={{ padding: "12px 16px" }}>
                      <span
                        style={{
                          background: STATUS_COLORS[status] + "18",
                          color: STATUS_COLORS[status],
                          padding: "3px 10px",
                          borderRadius: 12,
                          fontSize: 12,
                          fontWeight: 500,
                          textTransform: "capitalize",
                        }}
                      >
                        {status}
                      </span>
                    </td>
                    <td style={{ padding: "12px 16px" }}>
                      <div
                        style={{ display: "flex", gap: 6, flexWrap: "wrap" }}
                      >
                        {STATUS_OPTIONS.map((s) => (
                          <button
                            key={s}
                            onClick={() => setStatus(employee._id, s)}
                            style={{
                              padding: "4px 10px",
                              borderRadius: 6,
                              fontSize: 12,
                              cursor: "pointer",
                              fontWeight: 500,
                              textTransform: "capitalize",
                              border:
                                status === s
                                  ? `2px solid ${STATUS_COLORS[s]}`
                                  : "1px solid #e2e8f0",
                              background:
                                status === s ? STATUS_COLORS[s] + "18" : "#fff",
                              color:
                                status === s ? STATUS_COLORS[s] : "#64748b",
                            }}
                          >
                            {s}
                          </button>
                        ))}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AttendancePage;
