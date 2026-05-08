import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { billingAPI } from "../../api";
import {
  PageHeader,
  DataTable,
  Button,
  SearchBar,
  LoadingSpinner,
  StatCard,
  Modal,
} from "../../components";
import toast from "react-hot-toast";

const BillingPage = () => {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [payModal, setPayModal] = useState(null);
  const [payForm, setPayForm] = useState({
    amountPaid: "",
    paymentMode: "cash",
  });

  const { data: bills, isLoading } = useQuery({
    queryKey: ["bills", search, statusFilter],
    queryFn: () =>
      billingAPI
        .getAll({ search, status: statusFilter })
        .then((r) => r.data.bills),
  });

  const { data: summary } = useQuery({
    queryKey: ["billing-summary"],
    queryFn: () => billingAPI.getSummary().then((r) => r.data.summary),
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => billingAPI.remove(id),
    onSuccess: () => {
      toast.success("Bill deleted");
      qc.invalidateQueries(["bills"]);
      qc.invalidateQueries(["billing-summary"]);
    },
    onError: () => toast.error("Delete failed"),
  });

  const payMutation = useMutation({
    mutationFn: ({ id, ...data }) => billingAPI.updatePayment(id, data),
    onSuccess: () => {
      toast.success("Payment updated");
      setPayModal(null);
      setPayForm({ amountPaid: "", paymentMode: "cash" });
      qc.invalidateQueries(["bills"]);
      qc.invalidateQueries(["billing-summary"]);
    },
    onError: () => toast.error("Payment update failed"),
  });

  const columns = [
    {
      key: "billNumber",
      label: "Bill #",
      render: (r) => (
        <span style={{ fontWeight: 600, color: "#4f46e5" }}>
          {r.billNumber}
        </span>
      ),
    },
    {
      key: "customerName",
      label: "Customer",
      render: (r) => <span style={{ fontWeight: 500 }}>{r.customerName}</span>,
    },
    {
      key: "total",
      label: "Total",
      render: (r) => `₹${r.total.toLocaleString("en-IN")}`,
    },
    {
      key: "amountPaid",
      label: "Paid",
      render: (r) => (
        <span style={{ color: "#16a34a", fontWeight: 500 }}>
          ₹{r.amountPaid.toLocaleString("en-IN")}
        </span>
      ),
    },
    {
      key: "balance",
      label: "Balance",
      render: (r) => (
        <span
          style={{
            color: r.balance > 0 ? "#dc2626" : "#16a34a",
            fontWeight: 500,
          }}
        >
          ₹{r.balance.toLocaleString("en-IN")}
        </span>
      ),
    },
    { key: "paymentMode", label: "Mode", render: (r) => r.paymentMode || "—" },
    {
      key: "status",
      label: "Status",
      render: (r) => <span className={`badge-${r.status}`}>{r.status}</span>,
    },
    {
      key: "createdAt",
      label: "Date",
      render: (r) => new Date(r.createdAt).toLocaleDateString("en-IN"),
    },
    {
      key: "actions",
      label: "Actions",
      render: (r) => (
        <div style={{ display: "flex", gap: 6 }}>
          {r.status !== "paid" && (
            <Button
              variant="success"
              onClick={() => {
                setPayModal(r);
                setPayForm({
                  amountPaid: r.total,
                  paymentMode: r.paymentMode || "cash",
                });
              }}
              style={{ padding: "4px 10px", fontSize: 12 }}
            >
              Pay
            </Button>
          )}
          <Button
            variant="danger"
            onClick={() => deleteMutation.mutate(r._id)}
            style={{ padding: "4px 10px", fontSize: 12 }}
          >
            Del
          </Button>
        </div>
      ),
    },
  ];

  const s = summary || {};

  return (
    <div>
      <PageHeader
        title="Billing"
        sub="Track customer payments and bills"
        action={
          <Button onClick={() => navigate("/billing/new")}>
            + Create Bill
          </Button>
        }
      />

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
          gap: 16,
          marginBottom: 24,
        }}
      >
        <StatCard
          title="Total Revenue"
          value={`₹${(s.totalRevenue || 0).toLocaleString("en-IN")}`}
          icon="💰"
          color="#16a34a"
        />
        <StatCard
          title="Total Paid"
          value={`₹${(s.totalPaid || 0).toLocaleString("en-IN")}`}
          icon="✅"
          color="#0891b2"
        />
        <StatCard
          title="Outstanding"
          value={`₹${(s.totalOutstanding || 0).toLocaleString("en-IN")}`}
          icon="⏳"
          color="#d97706"
        />
        <StatCard
          title="Total Bills"
          value={s.count || 0}
          icon="🧾"
          color="#6366f1"
        />
      </div>

      <div
        style={{
          display: "flex",
          gap: 12,
          marginBottom: 16,
          alignItems: "center",
        }}
      >
        <SearchBar
          value={search}
          onChange={setSearch}
          placeholder="Search by customer or bill #..."
        />
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          style={{
            padding: "9px 12px",
            border: "1px solid #d1d5db",
            borderRadius: 7,
            fontSize: 14,
          }}
        >
          <option value="">All Status</option>
          <option value="paid">Paid</option>
          <option value="unpaid">Unpaid</option>
          <option value="partial">Partial</option>
        </select>
      </div>

      {isLoading ? (
        <LoadingSpinner />
      ) : (
        <DataTable
          columns={columns}
          data={bills || []}
          emptyMsg="No bills found"
        />
      )}

      <Modal
        open={!!payModal}
        title={`Record Payment — ${payModal?.billNumber}`}
        onClose={() => setPayModal(null)}
      >
        <div>
          <div
            style={{
              background: "#f8fafc",
              borderRadius: 8,
              padding: 16,
              marginBottom: 20,
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                fontSize: 14,
                marginBottom: 8,
              }}
            >
              <span style={{ color: "#64748b" }}>Customer</span>
              <span style={{ fontWeight: 500 }}>{payModal?.customerName}</span>
            </div>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                fontSize: 14,
                marginBottom: 8,
              }}
            >
              <span style={{ color: "#64748b" }}>Bill Total</span>
              <span style={{ fontWeight: 600 }}>
                ₹{payModal?.total?.toLocaleString("en-IN")}
              </span>
            </div>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                fontSize: 14,
              }}
            >
              <span style={{ color: "#64748b" }}>Balance Due</span>
              <span style={{ fontWeight: 600, color: "#dc2626" }}>
                ₹{payModal?.balance?.toLocaleString("en-IN")}
              </span>
            </div>
          </div>

          <div style={{ marginBottom: 16 }}>
            <label
              style={{
                display: "block",
                fontSize: 13,
                fontWeight: 500,
                marginBottom: 6,
              }}
            >
              Amount Paid (₹)
            </label>
            <input
              type="number"
              value={payForm.amountPaid}
              onChange={(e) =>
                setPayForm((f) => ({ ...f, amountPaid: e.target.value }))
              }
              style={{
                width: "100%",
                padding: "9px 12px",
                border: "1px solid #d1d5db",
                borderRadius: 7,
                fontSize: 14,
              }}
            />
          </div>
          <div style={{ marginBottom: 20 }}>
            <label
              style={{
                display: "block",
                fontSize: 13,
                fontWeight: 500,
                marginBottom: 6,
              }}
            >
              Payment Mode
            </label>
            <select
              value={payForm.paymentMode}
              onChange={(e) =>
                setPayForm((f) => ({ ...f, paymentMode: e.target.value }))
              }
              style={{
                width: "100%",
                padding: "9px 12px",
                border: "1px solid #d1d5db",
                borderRadius: 7,
                fontSize: 14,
              }}
            >
              {["cash", "upi", "card", "bank", "cheque", "other"].map((m) => (
                <option key={m} value={m}>
                  {m.charAt(0).toUpperCase() + m.slice(1)}
                </option>
              ))}
            </select>
          </div>

          <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
            <Button
              variant="secondary"
              onClick={() => setPayModal(null)}
              type="button"
            >
              Cancel
            </Button>
            <Button
              variant="success"
              disabled={!payForm.amountPaid || payMutation.isPending}
              onClick={() =>
                payMutation.mutate({
                  id: payModal._id,
                  amountPaid: Number(payForm.amountPaid),
                  paymentMode: payForm.paymentMode,
                })
              }
            >
              {payMutation.isPending ? "Saving..." : "Record Payment"}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default BillingPage;
