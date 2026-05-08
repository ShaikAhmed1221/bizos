import { useQuery } from "@tanstack/react-query";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import { dashboardAPI } from "../../api";
import { LoadingSpinner, PageHeader } from "../../components";

const statusConfig = {
  paid: { bg: "#EAF3DE", color: "#27500A" },
  unpaid: { bg: "#FCEBEB", color: "#791F1F" },
  pending: { bg: "#FAEEDA", color: "#633806" },
  "partially paid": { bg: "#E6F1FB", color: "#0C447C" },
};

const statMeta = [
  {
    key: "totalEmployees",
    label: "Total employees",
    icon: "ti-users",
    iconBg: "#EEEDFE",
    iconColor: "#534AB7",
    sub: (s) => `${s.activeEmployees ?? 0} active`,
  },
  {
    key: "todayPresent",
    label: "Present today",
    icon: "ti-check",
    iconBg: "#EAF3DE",
    iconColor: "#3B6D11",
    sub: (s) => `of ${s.activeEmployees ?? 0} active`,
  },
  {
    key: "monthlyRevenue",
    label: "Monthly revenue",
    icon: "ti-currency-rupee",
    iconBg: "#E1F5EE",
    iconColor: "#0F6E56",
    fmt: (v) => `₹${v.toLocaleString("en-IN")}`,
  },
  {
    key: "outstandingBalance",
    label: "Outstanding",
    icon: "ti-clock",
    iconBg: "#FAEEDA",
    iconColor: "#854F0B",
    fmt: (v) => `₹${v.toLocaleString("en-IN")}`,
  },
  {
    key: "lowStockCount",
    label: "Low stock items",
    icon: "ti-package",
    iconBg: "#FCEBEB",
    iconColor: "#A32D2D",
  },
  {
    key: "unpaidInvoices",
    label: "Unpaid invoices",
    icon: "ti-file-invoice",
    iconBg: "#EEEDFE",
    iconColor: "#534AB7",
  },
];

const DashboardPage = () => {
  const { data: summaryData, isLoading: loadingSum } = useQuery({
    queryKey: ["dashboard-summary"],
    queryFn: () => dashboardAPI.getSummary().then((r) => r.data.summary),
  });
  const { data: chartData, isLoading: loadingChart } = useQuery({
    queryKey: ["revenue-chart"],
    queryFn: () => dashboardAPI.getRevenueChart().then((r) => r.data.data),
  });

  if (loadingSum) return <LoadingSpinner text="Loading dashboard..." />;
  const s = summaryData || {};

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600&display=swap');

        .db { font-family: 'DM Sans', sans-serif; }

        /* Stat cards */
        .stat-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
          gap: 12px;
          margin-bottom: 20px;
        }
        .stat-card {
          background: #ffffff;
          border: 0.5px solid #e2e8f0;
          border-radius: 12px;
          padding: 14px 16px;
          display: flex;
          flex-direction: column;
          gap: 10px;
        }
        .stat-top {
          display: flex;
          align-items: center;
          justify-content: space-between;
        }
        .stat-label {
          font-size: 12px;
          color: #64748b;
          font-weight: 500;
        }
        .stat-icon-wrap {
          width: 32px; height: 32px;
          border-radius: 8px;
          display: flex; align-items: center; justify-content: center;
        }
        .stat-val {
          font-size: 22px;
          font-weight: 600;
          color: #0f172a;
          line-height: 1;
          letter-spacing: -0.5px;
        }
        .stat-sub { font-size: 11px; color: #94a3b8; }

        /* Shared card */
        .db-card {
          background: #ffffff;
          border: 0.5px solid #e2e8f0;
          border-radius: 12px;
          padding: 18px 20px;
          margin-bottom: 16px;
        }
        .db-card-head {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 16px;
        }
        .db-card-title {
          font-size: 14px;
          font-weight: 600;
          color: #1e293b;
        }
        .db-legend {
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 12px;
          color: #64748b;
        }
        .db-legend-dot {
          width: 10px; height: 10px;
          border-radius: 2px;
          background: #7F77DD;
        }

        /* Bills table */
        .bills-table {
          width: 100%;
          border-collapse: collapse;
          font-size: 13px;
          table-layout: fixed;
        }
        .bills-table th {
          font-size: 11px;
          font-weight: 500;
          color: #64748b;
          text-align: left;
          padding: 10px 12px;
          border-bottom: 0.5px solid #e2e8f0;
          letter-spacing: 0.03em;
        }
        .bills-table td {
          padding: 11px 12px;
          color: #334155;
          border-bottom: 0.5px solid #f1f5f9;
        }
        .bills-table tr:last-child td { border-bottom: none; }
        .bills-table tbody tr:hover td { background: #f8fafc; }
        .bill-num { font-weight: 600; color: #534AB7; }
        .status-pill {
          display: inline-block;
          padding: 3px 9px;
          border-radius: 20px;
          font-size: 11px;
          font-weight: 500;
          text-transform: capitalize;
        }
        .bill-date { color: #94a3b8; font-size: 12px; }
        .db-badge {
          font-size: 11px;
          font-weight: 500;
          padding: 3px 9px;
          border-radius: 20px;
          background: #EEEDFE;
          color: #534AB7;
        }
      `}</style>

      <div className="db">
        <PageHeader
          title="Dashboard"
          sub={`Today's overview — ${new Date().toLocaleDateString("en-IN", {
            weekday: "long",
            year: "numeric",
            month: "long",
            day: "numeric",
          })}`}
        />

        <div className="stat-grid" style={{ marginTop: 20 }}>
          {statMeta.map(({ key, label, icon, iconBg, iconColor, fmt, sub }) => (
            <div key={key} className="stat-card">
              <div className="stat-top">
                <span className="stat-label">{label}</span>
                <div className="stat-icon-wrap" style={{ background: iconBg }}>
                  <i
                    className={`ti ${icon}`}
                    style={{ fontSize: 15, color: iconColor }}
                    aria-hidden="true"
                  />
                </div>
              </div>
              <div className="stat-val">
                {fmt ? fmt(s[key] ?? 0) : (s[key] ?? 0)}
              </div>
              {sub && <div className="stat-sub">{sub(s)}</div>}
            </div>
          ))}
        </div>

        <div className="db-card">
          <div className="db-card-head">
            <span className="db-card-title">Revenue — last 6 months</span>
            <div className="db-legend">
              <span className="db-legend-dot" />
              Revenue
            </div>
          </div>
          {loadingChart ? (
            <LoadingSpinner />
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart
                data={chartData || []}
                margin={{ top: 4, right: 8, left: 0, bottom: 4 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#f1f5f9"
                  vertical={false}
                />
                <XAxis
                  dataKey="month"
                  tick={{ fontSize: 12, fill: "#64748b" }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 12, fill: "#64748b" }}
                  tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}k`}
                  axisLine={false}
                  tickLine={false}
                  width={52}
                />
                <Tooltip
                  formatter={(v) => [
                    `₹${v.toLocaleString("en-IN")}`,
                    "Revenue",
                  ]}
                  contentStyle={{
                    background: "#fff",
                    border: "0.5px solid #e2e8f0",
                    borderRadius: 8,
                    padding: "8px 12px",
                    fontSize: 12,
                  }}
                  cursor={{ fill: "#f8fafc" }}
                />
                <Bar
                  dataKey="revenue"
                  fill="#7F77DD"
                  radius={[6, 6, 0, 0]}
                  animationDuration={700}
                />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        {s.recentBills?.length > 0 && (
          <div className="db-card" style={{ marginBottom: 0 }}>
            <div className="db-card-head">
              <span className="db-card-title">Recent bills</span>
              <span className="db-badge">{s.recentBills.length} records</span>
            </div>
            <table className="bills-table">
              <thead>
                <tr>
                  <th style={{ width: "18%" }}>Bill #</th>
                  <th style={{ width: "28%" }}>Customer</th>
                  <th style={{ width: "18%" }}>Total</th>
                  <th style={{ width: "18%" }}>Status</th>
                  <th style={{ width: "18%" }}>Date</th>
                </tr>
              </thead>
              <tbody>
                {s.recentBills.map((b, i) => {
                  const sc = statusConfig[b.status?.toLowerCase()] || {
                    bg: "#f1f5f9",
                    color: "#475569",
                  };
                  return (
                    <tr key={b._id}>
                      <td className="bill-num">{b.billNumber}</td>
                      <td style={{ fontWeight: 500, color: "#1e293b" }}>
                        {b.customerName}
                      </td>
                      <td style={{ fontWeight: 600 }}>
                        ₹{b.total.toLocaleString("en-IN")}
                      </td>
                      <td>
                        <span
                          className="status-pill"
                          style={{ background: sc.bg, color: sc.color }}
                        >
                          {b.status}
                        </span>
                      </td>
                      <td className="bill-date">
                        {new Date(b.createdAt).toLocaleDateString("en-IN")}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
};

export default DashboardPage;
