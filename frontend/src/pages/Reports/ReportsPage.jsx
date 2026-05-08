import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import { dashboardAPI, attendanceAPI, stockAPI } from "../../api";
import { PageHeader, LoadingSpinner, StatCard } from "../../components";

const COLORS = [
  "#6366f1",
  "#16a34a",
  "#d97706",
  "#dc2626",
  "#0891b2",
  "#7c3aed",
];

const SectionTitle = ({ children }) => (
  <h2
    style={{
      fontSize: 16,
      fontWeight: 600,
      color: "#1e293b",
      marginBottom: 16,
    }}
  >
    {children}
  </h2>
);

const Card = ({ children, style }) => (
  <div
    style={{
      background: "#fff",
      border: "1px solid #e2e8f0",
      borderRadius: 10,
      padding: 24,
      ...style,
    }}
  >
    {children}
  </div>
);

const ReportsPage = () => {
  const now = new Date();
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [year, setYear] = useState(now.getFullYear());

  const { data: revenueData, isLoading: loadingRevenue } = useQuery({
    queryKey: ["revenue-chart"],
    queryFn: () => dashboardAPI.getRevenueChart().then((r) => r.data.data),
  });

  const { data: summary, isLoading: loadingSum } = useQuery({
    queryKey: ["dashboard-summary"],
    queryFn: () => dashboardAPI.getSummary().then((r) => r.data.summary),
  });

  const { data: attendanceSummary, isLoading: loadingAtt } = useQuery({
    queryKey: ["attendance-report", month, year],
    queryFn: () =>
      attendanceAPI
        .getMonthlyReport({ month, year })
        .then((r) => r.data.summary),
  });

  const { data: products, isLoading: loadingStock } = useQuery({
    queryKey: ["products-report"],
    queryFn: () => stockAPI.getAll({}).then((r) => r.data.products),
  });

  const stockChartData = (products || [])
    .sort((a, b) => b.quantity - a.quantity)
    .slice(0, 10)
    .map((p) => ({
      name: p.name.length > 14 ? p.name.slice(0, 14) + "…" : p.name,
      quantity: p.quantity,
      reorderLevel: p.reorderLevel,
    }));

  const attendancePieData = attendanceSummary
    ? ["present", "absent", "halfDay", "late", "leave"]
        .map((key) => ({
          name:
            key === "halfDay"
              ? "Half Day"
              : key.charAt(0).toUpperCase() + key.slice(1),
          value: attendanceSummary.reduce((sum, r) => sum + (r[key] || 0), 0),
        }))
        .filter((d) => d.value > 0)
    : [];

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

  return (
    <div>
      <PageHeader
        title="Reports & Analytics"
        sub="Business insights across all modules"
      />

      {/* KPI Row */}
      {loadingSum ? (
        <LoadingSpinner />
      ) : (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
            gap: 16,
            marginBottom: 28,
          }}
        >
          <StatCard
            title="Monthly Revenue"
            value={`₹${(summary?.monthlyRevenue || 0).toLocaleString("en-IN")}`}
            icon="💰"
            color="#16a34a"
          />
          <StatCard
            title="Outstanding"
            value={`₹${(summary?.outstandingBalance || 0).toLocaleString("en-IN")}`}
            icon="⏳"
            color="#d97706"
          />
          <StatCard
            title="Active Employees"
            value={summary?.activeEmployees || 0}
            icon="👥"
            color="#6366f1"
          />
          <StatCard
            title="Low Stock Items"
            value={summary?.lowStockCount || 0}
            icon="📦"
            color="#dc2626"
          />
        </div>
      )}

      {/* Revenue Chart */}
      <Card style={{ marginBottom: 24 }}>
        <SectionTitle>Revenue — Last 6 Months</SectionTitle>
        {loadingRevenue ? (
          <LoadingSpinner />
        ) : (
          <ResponsiveContainer width="100%" height={260}>
            <BarChart
              data={revenueData || []}
              margin={{ top: 4, right: 20, left: 0, bottom: 4 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="month" tick={{ fontSize: 12, fill: "#64748b" }} />
              <YAxis
                tick={{ fontSize: 12, fill: "#64748b" }}
                tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}k`}
              />
              <Tooltip
                formatter={(v) => [`₹${v.toLocaleString("en-IN")}`, "Revenue"]}
              />
              <Bar dataKey="revenue" fill="#6366f1" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </Card>

      {/* Attendance + Stock Row */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: 24,
          marginBottom: 24,
        }}
      >
        {/* Attendance Pie */}
        <Card>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: 16,
            }}
          >
            <SectionTitle>Attendance Distribution</SectionTitle>
            <div style={{ display: "flex", gap: 8 }}>
              <select
                value={month}
                onChange={(e) => setMonth(Number(e.target.value))}
                style={{
                  padding: "6px 10px",
                  border: "1px solid #d1d5db",
                  borderRadius: 6,
                  fontSize: 13,
                }}
              >
                {months.map((m, i) => (
                  <option key={m} value={i + 1}>
                    {m}
                  </option>
                ))}
              </select>
              <select
                value={year}
                onChange={(e) => setYear(Number(e.target.value))}
                style={{
                  padding: "6px 10px",
                  border: "1px solid #d1d5db",
                  borderRadius: 6,
                  fontSize: 13,
                }}
              >
                {[2023, 2024, 2025, 2026].map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
            </div>
          </div>
          {loadingAtt ? (
            <LoadingSpinner />
          ) : attendancePieData.length === 0 ? (
            <div
              style={{
                height: 220,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#94a3b8",
                fontSize: 14,
              }}
            >
              No attendance data for selected period
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie
                  data={attendancePieData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  label={({ name, percent }) =>
                    `${name} ${(percent * 100).toFixed(0)}%`
                  }
                >
                  {attendancePieData.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Legend />
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          )}
        </Card>

        {/* Stock Levels Bar */}
        <Card>
          <SectionTitle>Stock Levels — Top 10 Products</SectionTitle>
          {loadingStock ? (
            <LoadingSpinner />
          ) : stockChartData.length === 0 ? (
            <div
              style={{
                height: 220,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#94a3b8",
                fontSize: 14,
              }}
            >
              No products found
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart
                data={stockChartData}
                layout="vertical"
                margin={{ left: 10, right: 20, top: 4, bottom: 4 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis type="number" tick={{ fontSize: 11, fill: "#64748b" }} />
                <YAxis
                  type="category"
                  dataKey="name"
                  tick={{ fontSize: 11, fill: "#64748b" }}
                  width={90}
                />
                <Tooltip />
                <Bar
                  dataKey="quantity"
                  name="Current Stock"
                  fill="#6366f1"
                  radius={[0, 4, 4, 0]}
                />
                <Bar
                  dataKey="reorderLevel"
                  name="Reorder Level"
                  fill="#fbbf24"
                  radius={[0, 4, 4, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          )}
        </Card>
      </div>

      {/* Attendance Table */}
      {!loadingAtt && attendanceSummary && attendanceSummary.length > 0 && (
        <Card>
          <SectionTitle>
            Employee Attendance Detail — {months[month - 1]} {year}
          </SectionTitle>
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ background: "#f8fafc" }}>
                  {[
                    "Employee",
                    "Present",
                    "Absent",
                    "Half Day",
                    "Late",
                    "Leave",
                    "Working Days",
                  ].map((h) => (
                    <th
                      key={h}
                      style={{
                        padding: "10px 14px",
                        textAlign: h === "Employee" ? "left" : "center",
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
                {attendanceSummary.map((row) => {
                  const working =
                    (row.present || 0) +
                    (row.halfDay || 0) * 0.5 +
                    (row.late || 0);
                  return (
                    <tr
                      key={row.employee._id}
                      style={{ borderBottom: "1px solid #f1f5f9" }}
                    >
                      <td style={{ padding: "11px 14px", fontWeight: 500 }}>
                        {row.employee.name}
                        <div style={{ fontSize: 11, color: "#94a3b8" }}>
                          {row.employee.employeeId}
                        </div>
                      </td>
                      <td
                        style={{
                          padding: "11px 14px",
                          textAlign: "center",
                          color: "#16a34a",
                          fontWeight: 600,
                        }}
                      >
                        {row.present || 0}
                      </td>
                      <td
                        style={{
                          padding: "11px 14px",
                          textAlign: "center",
                          color: "#dc2626",
                          fontWeight: 600,
                        }}
                      >
                        {row.absent || 0}
                      </td>
                      <td
                        style={{
                          padding: "11px 14px",
                          textAlign: "center",
                          color: "#d97706",
                        }}
                      >
                        {row.halfDay || 0}
                      </td>
                      <td
                        style={{
                          padding: "11px 14px",
                          textAlign: "center",
                          color: "#ea580c",
                        }}
                      >
                        {row.late || 0}
                      </td>
                      <td
                        style={{
                          padding: "11px 14px",
                          textAlign: "center",
                          color: "#7c3aed",
                        }}
                      >
                        {row.leave || 0}
                      </td>
                      <td
                        style={{
                          padding: "11px 14px",
                          textAlign: "center",
                          fontWeight: 700,
                        }}
                      >
                        {working.toFixed(1)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
};

export default ReportsPage;
