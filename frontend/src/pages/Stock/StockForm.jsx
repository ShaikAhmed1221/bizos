import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { stockAPI } from "../../api";
import { PageHeader, Button, Input, LoadingSpinner } from "../../components";
import toast from "react-hot-toast";

const defaultForm = {
  name: "",
  sku: "",
  category: "",
  unit: "pcs",
  quantity: "",
  reorderLevel: "10",
  costPrice: "",
  sellingPrice: "",
  description: "",
  barcode: "",
  supplierName: "",
  supplierPhone: "",
  supplierEmail: "",
};

const StockForm = () => {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [form, setForm] = useState(defaultForm);

  const { isLoading: fetching } = useQuery({
    queryKey: ["product", id],
    queryFn: () => stockAPI.getOne(id).then((r) => r.data.product),
    enabled: isEdit,
    onSuccess: (p) =>
      setForm({
        name: p.name || "",
        sku: p.sku || "",
        category: p.category || "",
        unit: p.unit || "pcs",
        quantity: p.quantity || "",
        reorderLevel: p.reorderLevel || "10",
        costPrice: p.costPrice || "",
        sellingPrice: p.sellingPrice || "",
        description: p.description || "",
        barcode: p.barcode || "",
        supplierName: p.supplier?.name || "",
        supplierPhone: p.supplier?.phone || "",
        supplierEmail: p.supplier?.email || "",
      }),
  });

  const mutation = useMutation({
    mutationFn: (data) =>
      isEdit ? stockAPI.update(id, data) : stockAPI.create(data),
    onSuccess: () => {
      toast.success(isEdit ? "Product updated" : "Product added");
      qc.invalidateQueries(["products"]);
      navigate("/stock");
    },
    onError: (err) => toast.error(err.response?.data?.message || "Failed"),
  });

  const set = (field) => (e) =>
    setForm((f) => ({ ...f, [field]: e.target.value }));

  const handleSubmit = (e) => {
    e.preventDefault();
    const payload = {
      ...form,
      quantity: Number(form.quantity),
      reorderLevel: Number(form.reorderLevel),
      costPrice: Number(form.costPrice),
      sellingPrice: Number(form.sellingPrice),
      supplier: {
        name: form.supplierName,
        phone: form.supplierPhone,
        email: form.supplierEmail,
      },
    };
    mutation.mutate(payload);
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
        title={isEdit ? "Edit Product" : "Add Product"}
        sub="Manage stock item details"
        action={
          <Button variant="secondary" onClick={() => navigate("/stock")}>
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
            Product Details
          </h3>
          <div style={grid2}>
            <Input
              label="Product Name *"
              value={form.name}
              onChange={set("name")}
              required
              placeholder="e.g. Cement Bag 50kg"
            />
            <Input
              label="Category"
              value={form.category}
              onChange={set("category")}
              placeholder="e.g. Raw Material"
            />
            <Input
              label="Unit"
              value={form.unit}
              onChange={set("unit")}
              placeholder="pcs / kg / litre / box"
            />
            <Input
              label="SKU (auto if empty)"
              value={form.sku}
              onChange={set("sku")}
              placeholder="Leave blank to auto-generate"
            />
            <Input
              label="Barcode"
              value={form.barcode}
              onChange={set("barcode")}
              placeholder="Optional"
            />
            <div style={{ gridColumn: "1 / -1" }}>
              <label
                style={{
                  display: "block",
                  fontSize: 13,
                  fontWeight: 500,
                  color: "#374151",
                  marginBottom: 6,
                }}
              >
                Description
              </label>
              <textarea
                value={form.description}
                onChange={set("description")}
                rows={2}
                placeholder="Optional product description"
                style={{
                  width: "100%",
                  padding: "9px 12px",
                  border: "1px solid #d1d5db",
                  borderRadius: 7,
                  fontSize: 14,
                  resize: "vertical",
                }}
              />
            </div>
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
            Pricing & Stock
          </h3>
          <div style={grid2}>
            <Input
              label="Current Quantity"
              type="number"
              value={form.quantity}
              onChange={set("quantity")}
              placeholder="0"
            />
            <Input
              label="Reorder Level"
              type="number"
              value={form.reorderLevel}
              onChange={set("reorderLevel")}
              placeholder="10"
            />
            <Input
              label="Cost Price (₹)"
              type="number"
              value={form.costPrice}
              onChange={set("costPrice")}
              placeholder="Purchase price"
            />
            <Input
              label="Selling Price (₹)"
              type="number"
              value={form.sellingPrice}
              onChange={set("sellingPrice")}
              placeholder="Sale price"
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
            Supplier Info
          </h3>
          <div style={grid2}>
            <Input
              label="Supplier Name"
              value={form.supplierName}
              onChange={set("supplierName")}
              placeholder="Supplier company name"
            />
            <Input
              label="Supplier Phone"
              value={form.supplierPhone}
              onChange={set("supplierPhone")}
              placeholder="Contact number"
            />
            <Input
              label="Supplier Email"
              value={form.supplierEmail}
              onChange={set("supplierEmail")}
              placeholder="supplier@email.com"
            />
          </div>
        </div>

        <div style={{ display: "flex", gap: 12, justifyContent: "flex-end" }}>
          <Button
            variant="secondary"
            onClick={() => navigate("/stock")}
            type="button"
          >
            Cancel
          </Button>
          <Button type="submit" disabled={mutation.isPending}>
            {mutation.isPending
              ? "Saving..."
              : isEdit
                ? "Update Product"
                : "Add Product"}
          </Button>
        </div>
      </form>
    </div>
  );
};

export default StockForm;
