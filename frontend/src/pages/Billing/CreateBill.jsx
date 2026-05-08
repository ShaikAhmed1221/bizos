import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { billingAPI } from "../../api";
import { PageHeader, Button, Input } from "../../components";
import toast from "react-hot-toast";

const emptyItem = () => ({ name: "", quantity: 1, rate: "", amount: 0 });

const CreateBill = () => {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [form, setForm] = useState({
    customerName: "",
    customerPhone: "",
    taxRate: 0,
    discount: 0,
    notes: "",
    paymentMode: "cash",
    amountPaid: 0,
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
    mutationFn: (data) => billingAPI.create(data),
    onSuccess: () => {
      toast.success("Bill created successfully!");
      qc.invalidateQueries(["bills"]);
      qc.invalidateQueries(["billing-summary"]);
      navigate("/billing");
    },
    onError: (err) =>
      toast.error(err.response?.data?.message || "Failed to create bill"),
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (items.some((it) => !it.name || !it.rate)) {
      return toast.error("Fill in all item names and rates");
    }
    mutation.mutate({
      ...form,
      taxRate: Number(form.taxRate),
      discount: Number(form.discount),
      amountPaid: Number(form.amountPaid),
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
  const tdS = { padding: "8px 10px", verticalAlign: "middle" };
  const inpS = {
    width: "100%",
    padding: "8px 10px",
    border: "1px solid #d1d5db",
    borderRadius: 6,
    fontSize: 13,
  };

  return (
    <div>
      <PageHeader
        title="Create Bill"
        sub="Generate a new customer bill"
        action={
          <Button variant="secondary" onClick={() => navigate("/billing")}>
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
            Customer Details
          </h3>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: "0 20px",
            }}
          >
            <Input
              label="Customer Name *"
              value={form.customerName}
              onChange={setField("customerName")}
              required
              placeholder="e.g. Suresh Traders"
            />
            <Input
              label="Phone"
              value={form.customerPhone}
              onChange={setField("customerPhone")}
              placeholder="Customer phone"
            />
          </div>
        </div>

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
              Bill Items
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
                  <th style={{ ...thS, minWidth: 200 }}>Item Name</th>
                  <th style={{ ...thS, width: 90 }}>Qty</th>
                  <th style={{ ...thS, width: 120 }}>Rate (₹)</th>
                  <th style={{ ...thS, width: 120 }}>Amount (₹)</th>
                  <th style={{ ...thS, width: 50 }}></th>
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
                        value={item.name}
                        onChange={(e) => updateItem(i, "name", e.target.value)}
                        placeholder="Item or service name"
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
                        type="number"
                        min="0"
                        value={item.rate}
                        onChange={(e) => updateItem(i, "rate", e.target.value)}
                        placeholder="0"
                        style={inpS}
                        required
                      />
                    </td>
                    <td style={{ ...tdS, fontWeight: 600, color: "#1e293b" }}>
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
                            fontSize: 18,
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
              Payment Info
            </h3>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: "0 16px",
              }}
            >
              <div style={{ marginBottom: 16 }}>
                <label
                  style={{
                    display: "block",
                    fontSize: 13,
                    fontWeight: 500,
                    marginBottom: 6,
                  }}
                >
                  Tax Rate (%)
                </label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={form.taxRate}
                  onChange={setField("taxRate")}
                  style={{ ...inpS, fontSize: 14 }}
                />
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
                  Discount (₹)
                </label>
                <input
                  type="number"
                  min="0"
                  value={form.discount}
                  onChange={setField("discount")}
                  style={{ ...inpS, fontSize: 14 }}
                />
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
                  min="0"
                  value={form.amountPaid}
                  onChange={setField("amountPaid")}
                  style={{ ...inpS, fontSize: 14 }}
                />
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
                  Payment Mode
                </label>
                <select
                  value={form.paymentMode}
                  onChange={setField("paymentMode")}
                  style={{ ...inpS, fontSize: 14 }}
                >
                  {["cash", "upi", "card", "bank", "cheque", "other"].map(
                    (m) => (
                      <option key={m} value={m}>
                        {m.charAt(0).toUpperCase() + m.slice(1)}
                      </option>
                    ),
                  )}
                </select>
              </div>
            </div>
            <div style={{ marginTop: 4 }}>
              <label
                style={{
                  display: "block",
                  fontSize: 13,
                  fontWeight: 500,
                  marginBottom: 6,
                }}
              >
                Notes
              </label>
              <textarea
                value={form.notes}
                onChange={setField("notes")}
                rows={2}
                placeholder="Any additional notes..."
                style={{ ...inpS, resize: "vertical", fontSize: 14 }}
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
              Bill Summary
            </h3>
            {[
              ["Subtotal", `₹${subtotal.toLocaleString("en-IN")}`],
              [
                `Tax (${form.taxRate}%)`,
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
                  marginBottom: 12,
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
                paddingTop: 14,
                display: "flex",
                justifyContent: "space-between",
                fontSize: 20,
                fontWeight: 700,
                color: "#1e293b",
              }}
            >
              <span>Total</span>
              <span>₹{total.toLocaleString("en-IN")}</span>
            </div>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                marginTop: 12,
                fontSize: 14,
              }}
            >
              <span style={{ color: "#64748b" }}>Amount Paid</span>
              <span style={{ color: "#16a34a", fontWeight: 600 }}>
                ₹{Number(form.amountPaid).toLocaleString("en-IN")}
              </span>
            </div>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                marginTop: 8,
                fontSize: 14,
              }}
            >
              <span style={{ color: "#64748b" }}>Balance Due</span>
              <span style={{ color: "#dc2626", fontWeight: 700, fontSize: 16 }}>
                ₹
                {Math.max(0, total - Number(form.amountPaid)).toLocaleString(
                  "en-IN",
                )}
              </span>
            </div>
          </div>
        </div>

        <div style={{ display: "flex", gap: 12, justifyContent: "flex-end" }}>
          <Button
            variant="secondary"
            onClick={() => navigate("/billing")}
            type="button"
          >
            Cancel
          </Button>
          <Button type="submit" disabled={mutation.isPending}>
            {mutation.isPending ? "Creating..." : "Create Bill"}
          </Button>
        </div>
      </form>
    </div>
  );
};

export default CreateBill;
