import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { invoiceAPI } from "../../api";
import { PageHeader, Button } from "../../components";
import toast from "react-hot-toast";

const emptyItem = () => ({
  productName: "",
  quantity: 1,
  unit: "pcs",
  rate: "",
  amount: 0,
});

const CreateInvoice = () => {
  const navigate = useNavigate();
  const qc = useQueryClient();

  const [form, setForm] = useState({
    type: "invoice",
    clientName: "",
    clientEmail: "",
    clientPhone: "",
    clientAddress: "",
    taxRate: 18,
    discount: 0,
    notes: "",
    issueDate: new Date().toISOString().split("T")[0],
    dueDate: "",
  });
  const [items, setItems] = useState([emptyItem()]);

  const setField = (field) => (e) =>
    setForm((f) => ({ ...f, [field]: e.target.value }));

  const updateItem = (i, field, value) => {
    setItems((prev) => {
      const updated = [...prev];
      updated[i] = { ...updated[i], [field]: value };
      const qty = Number(updated[i].quantity) || 0;
      const rate = Number(updated[i].rate) || 0;
      updated[i].amount = qty * rate;
      return updated;
    });
  };

  const addItem = () => setItems((prev) => [...prev, emptyItem()]);
  const removeItem = (i) =>
    setItems((prev) => prev.filter((_, idx) => idx !== i));

  const subtotal = items.reduce((sum, it) => sum + (Number(it.amount) || 0), 0);
  const taxAmount = (subtotal * Number(form.taxRate)) / 100;
  const total = subtotal + taxAmount - Number(form.discount);

  const mutation = useMutation({
    mutationFn: (data) => invoiceAPI.create(data),
    onSuccess: () => {
      toast.success("Invoice created successfully!");
      qc.invalidateQueries(["invoices"]);
      navigate("/invoices");
    },
    onError: (err) =>
      toast.error(err.response?.data?.message || "Failed to create invoice"),
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (items.some((it) => !it.productName || !it.rate)) {
      return toast.error("Fill in all item names and rates");
    }
    mutation.mutate({
      ...form,
      taxRate: Number(form.taxRate),
      discount: Number(form.discount),
      subtotal,
      items,
    });
  };

  const card = {
    background: "#fff",
    border: "1px solid #e2e8f0",
    borderRadius: 10,
    padding: 24,
    marginBottom: 20,
  };
  const inpS = {
    width: "100%",
    padding: "8px 10px",
    border: "1px solid #d1d5db",
    borderRadius: 6,
    fontSize: 13,
    fontFamily: "inherit",
  };
  const labelS = {
    display: "block",
    fontSize: 13,
    fontWeight: 500,
    color: "#374151",
    marginBottom: 6,
  };
  const fieldWrap = { marginBottom: 16 };
  const grid2 = {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "0 20px",
  };
  const thS = {
    padding: "10px 12px",
    textAlign: "left",
    fontSize: 12,
    fontWeight: 600,
    color: "#64748b",
    textTransform: "uppercase",
    background: "#f8fafc",
    borderBottom: "1px solid #e2e8f0",
  };
  const tdS = { padding: "8px 8px", verticalAlign: "middle" };

  return (
    <div>
      <PageHeader
        title="Create Invoice"
        sub="Generate a professional invoice or quotation"
        action={
          <Button variant="secondary" onClick={() => navigate("/invoices")}>
            ← Back
          </Button>
        }
      />

      <form onSubmit={handleSubmit}>
        {/* Type & Client */}
        <div style={card}>
          <h3
            style={{
              fontSize: 15,
              fontWeight: 600,
              marginBottom: 18,
              color: "#374151",
            }}
          >
            Invoice Details
          </h3>
          <div style={grid2}>
            <div style={fieldWrap}>
              <label style={labelS}>Document Type</label>
              <select
                value={form.type}
                onChange={setField("type")}
                style={{ ...inpS, fontSize: 14 }}
              >
                <option value="invoice">Invoice</option>
                <option value="quotation">Quotation</option>
              </select>
            </div>
            <div style={fieldWrap}>
              <label style={labelS}>Issue Date</label>
              <input
                type="date"
                value={form.issueDate}
                onChange={setField("issueDate")}
                style={{ ...inpS, fontSize: 14 }}
              />
            </div>
            <div style={fieldWrap}>
              <label style={labelS}>Due Date</label>
              <input
                type="date"
                value={form.dueDate}
                onChange={setField("dueDate")}
                style={{ ...inpS, fontSize: 14 }}
              />
            </div>
          </div>
        </div>

        {/* Client Info */}
        <div style={card}>
          <h3
            style={{
              fontSize: 15,
              fontWeight: 600,
              marginBottom: 18,
              color: "#374151",
            }}
          >
            Client Details
          </h3>
          <div style={grid2}>
            <div style={fieldWrap}>
              <label style={labelS}>Client Name *</label>
              <input
                value={form.clientName}
                onChange={setField("clientName")}
                required
                placeholder="e.g. Ravi Enterprises"
                style={{ ...inpS, fontSize: 14 }}
              />
            </div>
            <div style={fieldWrap}>
              <label style={labelS}>Client Email</label>
              <input
                type="email"
                value={form.clientEmail}
                onChange={setField("clientEmail")}
                placeholder="client@email.com"
                style={{ ...inpS, fontSize: 14 }}
              />
            </div>
            <div style={fieldWrap}>
              <label style={labelS}>Client Phone</label>
              <input
                value={form.clientPhone}
                onChange={setField("clientPhone")}
                placeholder="Phone number"
                style={{ ...inpS, fontSize: 14 }}
              />
            </div>
            <div style={fieldWrap}>
              <label style={labelS}>Client Address</label>
              <input
                value={form.clientAddress}
                onChange={setField("clientAddress")}
                placeholder="Full address"
                style={{ ...inpS, fontSize: 14 }}
              />
            </div>
          </div>
        </div>

        {/* Line Items */}
        <div style={card}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: 16,
            }}
          >
            <h3 style={{ fontSize: 15, fontWeight: 600, color: "#374151" }}>
              Line Items
            </h3>
            <Button
              type="button"
              variant="secondary"
              onClick={addItem}
              style={{ fontSize: 13, padding: "6px 14px" }}
            >
              + Add Item
            </Button>
          </div>

          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr>
                  <th style={thS}>#</th>
                  <th style={{ ...thS, minWidth: 200 }}>Description</th>
                  <th style={{ ...thS, width: 80 }}>Qty</th>
                  <th style={{ ...thS, width: 80 }}>Unit</th>
                  <th style={{ ...thS, width: 120 }}>Rate (₹)</th>
                  <th style={{ ...thS, width: 130 }}>Amount (₹)</th>
                  <th style={{ ...thS, width: 40 }}></th>
                </tr>
              </thead>
              <tbody>
                {items.map((item, i) => (
                  <tr key={i} style={{ borderBottom: "1px solid #f1f5f9" }}>
                    <td style={{ ...tdS, color: "#94a3b8", fontSize: 13 }}>
                      {i + 1}
                    </td>
                    <td style={tdS}>
                      <input
                        value={item.productName}
                        onChange={(e) =>
                          updateItem(i, "productName", e.target.value)
                        }
                        placeholder="Product or service name"
                        style={inpS}
                        required
                      />
                    </td>
                    <td style={tdS}>
                      <input
                        type="number"
                        min="1"
                        value={item.quantity}
                        onChange={(e) =>
                          updateItem(i, "quantity", e.target.value)
                        }
                        style={inpS}
                      />
                    </td>
                    <td style={tdS}>
                      <input
                        value={item.unit}
                        onChange={(e) => updateItem(i, "unit", e.target.value)}
                        placeholder="pcs"
                        style={inpS}
                      />
                    </td>
                    <td style={tdS}>
                      <input
                        type="number"
                        min="0"
                        value={item.rate}
                        onChange={(e) => updateItem(i, "rate", e.target.value)}
                        placeholder="0"
                        style={inpS}
                        required
                      />
                    </td>
                    <td
                      style={{
                        ...tdS,
                        fontWeight: 600,
                        color: "#1e293b",
                        fontSize: 14,
                      }}
                    >
                      ₹{(Number(item.amount) || 0).toLocaleString("en-IN")}
                    </td>
                    <td style={tdS}>
                      {items.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeItem(i)}
                          style={{
                            background: "none",
                            border: "none",
                            color: "#dc2626",
                            cursor: "pointer",
                            fontSize: 20,
                            lineHeight: 1,
                          }}
                        >
                          ×
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Tax, Discount, Summary */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: 20,
            marginBottom: 20,
          }}
        >
          <div style={card}>
            <h3
              style={{
                fontSize: 15,
                fontWeight: 600,
                marginBottom: 18,
                color: "#374151",
              }}
            >
              Tax & Notes
            </h3>
            <div style={grid2}>
              <div style={fieldWrap}>
                <label style={labelS}>GST / Tax Rate (%)</label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={form.taxRate}
                  onChange={setField("taxRate")}
                  style={{ ...inpS, fontSize: 14 }}
                />
              </div>
              <div style={fieldWrap}>
                <label style={labelS}>Discount (₹)</label>
                <input
                  type="number"
                  min="0"
                  value={form.discount}
                  onChange={setField("discount")}
                  style={{ ...inpS, fontSize: 14 }}
                />
              </div>
            </div>
            <div style={fieldWrap}>
              <label style={labelS}>Notes / Terms</label>
              <textarea
                value={form.notes}
                onChange={setField("notes")}
                rows={3}
                placeholder="Payment terms, thank you note, etc."
                style={{ ...inpS, fontSize: 14, resize: "vertical" }}
              />
            </div>
          </div>

          <div style={card}>
            <h3
              style={{
                fontSize: 15,
                fontWeight: 600,
                marginBottom: 20,
                color: "#374151",
              }}
            >
              Summary
            </h3>
            {[
              ["Subtotal", `₹${subtotal.toLocaleString("en-IN")}`],
              [
                `GST (${form.taxRate}%)`,
                `₹${taxAmount.toLocaleString("en-IN")}`,
              ],
              [
                "Discount",
                `-₹${Number(form.discount).toLocaleString("en-IN")}`,
              ],
            ].map(([label, value]) => (
              <div
                key={label}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  marginBottom: 14,
                  fontSize: 14,
                  color: "#64748b",
                }}
              >
                <span>{label}</span>
                <span>{value}</span>
              </div>
            ))}
            <div
              style={{
                borderTop: "2px solid #1e293b",
                paddingTop: 16,
                display: "flex",
                justifyContent: "space-between",
                fontSize: 22,
                fontWeight: 700,
                color: "#1e293b",
              }}
            >
              <span>Total</span>
              <span>₹{total.toLocaleString("en-IN")}</span>
            </div>
          </div>
        </div>

        <div style={{ display: "flex", gap: 12, justifyContent: "flex-end" }}>
          <Button
            variant="secondary"
            onClick={() => navigate("/invoices")}
            type="button"
          >
            Cancel
          </Button>
          <Button type="submit" disabled={mutation.isPending}>
            {mutation.isPending
              ? "Creating..."
              : `Create ${form.type === "quotation" ? "Quotation" : "Invoice"}`}
          </Button>
        </div>
      </form>
    </div>
  );
};

export default CreateInvoice;
