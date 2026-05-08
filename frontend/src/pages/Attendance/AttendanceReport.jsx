import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { attendanceAPI } from "../../api";
import { PageHeader, Button, LoadingSpinner } from "../../components";

const AttendanceReport = () => {
  const now = new Date();
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [year, setYear] = useState(now.getFullYear());

  const { data, isLoading, refetch } = useQuery({
    queryKey: ["attendance-report", month, year],
    queryFn: () =>
      attendanceAPI.getMonthlyReport({ month, year }).then((r) => r.data),
  });

  const months = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];
  const summary = data?.summary || [];

  const thStyle = {
    padding: "10px 14px",
    textAlign: "center",
    fontSize: 12,
    fontWeight: 600,
    color: "#64748b",
    textTransform: "uppercase",
    borderBottom: "1px solid #e2e8f0",
    background: "#f8fafc",
  };
  const tdStyle = {
    padding: "11px 14px",
    textAlign: "center",
    fontSize: 13,
    color: "#374151",
    borderBottom: "1px solid #f1f5f9",
  };

  return (
    <div>
      <PageHeader
        title="Monthly Attendance Report"
        sub="View and export attendance summaries"
      />

      <div
        style={{
          background: "#fff",
          border: "1px solid #e2e8f0",
          borderRadius: 10,
          padding: 20,
          marginBottom: 24,
          display: "flex",
          alignItems: "center",
          gap: 16,
        }}
      >
        <div>
          <label
            style={{
              fontSize: 13,
              fontWeight: 500,
              color: "#374151",
              marginRight: 8,
            }}
          >
            Month
          </label>
          <select
            value={month}
            onChange={(e) => setMonth(Number(e.target.value))}
            style={{
              padding: "8px 12px",
              border: "1px solid #d1d5db",
              borderRadius: 7,
              fontSize: 14,
            }}
          >
            {months.map((m, i) => (
              <option key={m} value={i + 1}>
                {m}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label
            style={{
              fontSize: 13,
              fontWeight: 500,
              color: "#374151",
              marginRight: 8,
            }}
          >
            Year
          </label>
          <select
            value={year}
            onChange={(e) => setYear(Number(e.target.value))}
            style={{
              padding: "8px 12px",
              border: "1px solid #d1d5db",
              borderRadius: 7,
              fontSize: 14,
            }}
          >
            {[2023, 2024, 2025, 2026].map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
        </div>
        <Button onClick={refetch}>Generate</Button>
      </div>

      {isLoading ? (
        <LoadingSpinner />
      ) : (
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
              <tr>
                <th style={{ ...thStyle, textAlign: "left" }}>Employee</th>
                <th style={thStyle}>Present</th>
                <th style={thStyle}>Absent</th>
                <th style={thStyle}>Half Day</th>
                <th style={thStyle}>Late</th>
                <th style={thStyle}>Leave</th>
                <th style={thStyle}>Working Days</th>
              </tr>
            </thead>
            <tbody>
              {summary.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    style={{
                      padding: 40,
                      textAlign: "center",
                      color: "#94a3b8",
                    }}
                  >
                    No data for selected month/year.
                  </td>
                </tr>
              ) : (
                summary.map((row) => {
                  const working = row.present + row.halfDay * 0.5 + row.late;
                  return (
                    <tr key={row.employee._id}>
                      <td
                        style={{
                          ...tdStyle,
                          textAlign: "left",
                          fontWeight: 500,
                        }}
                      >
                        {row.employee.name}
                        <div style={{ fontSize: 11, color: "#94a3b8" }}>
                          {row.employee.employeeId}
                        </div>
                      </td>
                      <td
                        style={{
                          ...tdStyle,
                          color: "#16a34a",
                          fontWeight: 600,
                        }}
                      >
                        {row.present}
                      </td>
                      <td
                        style={{
                          ...tdStyle,
                          color: "#dc2626",
                          fontWeight: 600,
                        }}
                      >
                        {row.absent}
                      </td>
                      <td style={{ ...tdStyle, color: "#d97706" }}>
                        {row.halfDay}
                      </td>
                      <td style={{ ...tdStyle, color: "#ea580c" }}>
                        {row.late}
                      </td>
                      <td style={{ ...tdStyle, color: "#7c3aed" }}>
                        {row.leave}
                      </td>
                      <td style={{ ...tdStyle, fontWeight: 600 }}>
                        {working.toFixed(1)}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default AttendanceReport;
