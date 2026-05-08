import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { invoiceAPI } from "../../api";
import {
  PageHeader,
  DataTable,
  Button,
  SearchBar,
  LoadingSpinner,
  Modal,
} from "../../components";
import toast from "react-hot-toast";

const InvoiceList = () => {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [paidModal, setPaidModal] = useState(null);
  const [paymentMode, setPaymentMode] = useState("cash");

  const { data: invoices, isLoading } = useQuery({
    queryKey: ["invoices", search, statusFilter],
    queryFn: () =>
      invoiceAPI
        .getAll({ search, status: statusFilter })
        .then((r) => r.data.invoices),
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => invoiceAPI.remove(id),
    onSuccess: () => {
      toast.success("Invoice deleted");
      qc.invalidateQueries(["invoices"]);
    },
  });

  const markPaidMutation = useMutation({
    mutationFn: ({ id, paymentMode }) =>
      invoiceAPI.markPaid(id, { paymentMode }),
    onSuccess: () => {
      toast.success("Invoice marked as paid");
      setPaidModal(null);
      qc.invalidateQueries(["invoices"]);
    },
    onError: () => toast.error("Failed to update"),
  });

  const sendMutation = useMutation({
    mutationFn: (id) => invoiceAPI.send(id),
    onSuccess: () => {
      toast.success("Invoice sent via email");
      qc.invalidateQueries(["invoices"]);
    },
    onError: () => toast.error("Failed to send. Check client email."),
  });

  const handleDownload = async (id, invoiceNumber) => {
    try {
      const res = await invoiceAPI.downloadPDF(id);
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const a = document.createElement("a");
      a.href = url;
      a.download = `${invoiceNumber}.pdf`;
      a.click();
      window.URL.revokeObjectURL(url);
    } catch {
      toast.error("Failed to download PDF");
    }
  };

  const STATUS_COLORS = {
    draft: "#94a3b8",
    sent: "#0891b2",
    paid: "#16a34a",
    unpaid: "#d97706",
    overdue: "#dc2626",
  };

  const columns = [
    {
      key: "invoiceNumber",
      label: "Invoice #",
      render: (r) => (
        <span style={{ fontWeight: 600, color: "#4f46e5" }}>
          {r.invoiceNumber}
        </span>
      ),
    },
    {
      key: "type",
      label: "Type",
      render: (r) => (
        <span style={{ textTransform: "capitalize" }}>{r.type}</span>
      ),
    },
    {
      key: "clientName",
      label: "Client",
      render: (r) => <span style={{ fontWeight: 500 }}>{r.clientName}</span>,
    },
    {
      key: "total",
      label: "Amount",
      render: (r) => (
        <span style={{ fontWeight: 600 }}>
          ₹{r.total.toLocaleString("en-IN")}
        </span>
      ),
    },
    {
      key: "status",
      label: "Status",
      render: (r) => (
        <span
          style={{
            padding: "3px 10px",
            borderRadius: 12,
            fontSize: 12,
            fontWeight: 500,
            background: STATUS_COLORS[r.status] + "20",
            color: STATUS_COLORS[r.status],
          }}
        >
          {r.status}
        </span>
      ),
    },
    {
      key: "issueDate",
      label: "Issue Date",
      render: (r) => new Date(r.issueDate).toLocaleDateString("en-IN"),
    },
    {
      key: "dueDate",
      label: "Due Date",
      render: (r) =>
        r.dueDate ? new Date(r.dueDate).toLocaleDateString("en-IN") : "—",
    },
    {
      key: "actions",
      label: "Actions",
      render: (r) => (
        <div style={{ display: "flex", gap: 5, flexWrap: "wrap" }}>
          <Button
            variant="secondary"
            onClick={() => handleDownload(r._id, r.invoiceNumber)}
            style={{ padding: "4px 8px", fontSize: 11 }}
          >
            PDF
          </Button>
          {r.clientEmail && (
            <Button
              variant="secondary"
              onClick={() => sendMutation.mutate(r._id)}
              style={{ padding: "4px 8px", fontSize: 11 }}
            >
              Send
            </Button>
          )}
          {r.status !== "paid" && (
            <Button
              variant="success"
              onClick={() => setPaidModal(r)}
              style={{ padding: "4px 8px", fontSize: 11 }}
            >
              Mark Paid
            </Button>
          )}
          <Button
            variant="danger"
            onClick={() => deleteMutation.mutate(r._id)}
            style={{ padding: "4px 8px", fontSize: 11 }}
          >
            Del
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Invoices & Quotations"
        sub="Manage all your invoices and quotations"
        action={
          <Button onClick={() => navigate("/invoices/new")}>
            + Create Invoice
          </Button>
        }
      />

      <div style={{ display: "flex", gap: 12, marginBottom: 16 }}>
        <SearchBar
          value={search}
          onChange={setSearch}
          placeholder="Search by client or invoice #..."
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
          {["draft", "sent", "paid", "unpaid", "overdue"].map((s) => (
            <option key={s} value={s}>
              {s.charAt(0).toUpperCase() + s.slice(1)}
            </option>
          ))}
        </select>
      </div>

      {isLoading ? (
        <LoadingSpinner />
      ) : (
        <DataTable
          columns={columns}
          data={invoices || []}
          emptyMsg="No invoices found"
        />
      )}

      <Modal
        open={!!paidModal}
        title={`Mark as Paid — ${paidModal?.invoiceNumber}`}
        onClose={() => setPaidModal(null)}
      >
        <div>
          <p style={{ color: "#64748b", fontSize: 14, marginBottom: 20 }}>
            Total Amount:{" "}
            <strong>₹{paidModal?.total?.toLocaleString("en-IN")}</strong>
          </p>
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
              value={paymentMode}
              onChange={(e) => setPaymentMode(e.target.value)}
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
              onClick={() => setPaidModal(null)}
              type="button"
            >
              Cancel
            </Button>
            <Button
              variant="success"
              disabled={markPaidMutation.isPending}
              onClick={() =>
                markPaidMutation.mutate({ id: paidModal._id, paymentMode })
              }
            >
              {markPaidMutation.isPending ? "Updating..." : "Confirm Payment"}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default InvoiceList;
