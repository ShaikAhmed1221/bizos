import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { stockAPI } from "../../api";
import {
  PageHeader,
  DataTable,
  Button,
  SearchBar,
  LoadingSpinner,
  Modal,
} from "../../components";
import toast from "react-hot-toast";

const StockList = () => {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [search, setSearch] = useState("");
  const [lowOnly, setLowOnly] = useState(false);
  const [movementModal, setMovementModal] = useState(null);
  const [movForm, setMovForm] = useState({ quantity: "", reason: "" });

  const { data, isLoading } = useQuery({
    queryKey: ["products", search, lowOnly],
    queryFn: () =>
      stockAPI
        .getAll({ search, lowStock: lowOnly })
        .then((r) => r.data.products),
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => stockAPI.remove(id),
    onSuccess: () => {
      toast.success("Product deleted");
      qc.invalidateQueries(["products"]);
    },
  });

  const movMutation = useMutation({
    mutationFn: ({ type, productId, quantity, reason }) =>
      type === "in"
        ? stockAPI.stockIn({ productId, quantity: Number(quantity), reason })
        : stockAPI.stockOut({ productId, quantity: Number(quantity), reason }),
    onSuccess: () => {
      toast.success("Stock updated");
      setMovementModal(null);
      setMovForm({ quantity: "", reason: "" });
      qc.invalidateQueries(["products"]);
    },
    onError: (err) => toast.error(err.response?.data?.message || "Failed"),
  });

  const columns = [
    { key: "sku", label: "SKU" },
    {
      key: "name",
      label: "Product",
      render: (r) => <span style={{ fontWeight: 500 }}>{r.name}</span>,
    },
    { key: "category", label: "Category" },
    {
      key: "quantity",
      label: "Stock",
      render: (r) => (
        <span
          style={{
            fontWeight: 600,
            color: r.quantity <= r.reorderLevel ? "#dc2626" : "#16a34a",
          }}
        >
          {r.quantity} {r.unit}
        </span>
      ),
    },
    {
      key: "sellingPrice",
      label: "Price",
      render: (r) => `₹${r.sellingPrice.toLocaleString("en-IN")}`,
    },
    { key: "reorderLevel", label: "Reorder At" },
    {
      key: "actions",
      label: "Actions",
      render: (r) => (
        <div style={{ display: "flex", gap: 6 }}>
          <Button
            variant="success"
            onClick={() =>
              setMovementModal({ id: r._id, name: r.name, type: "in" })
            }
            style={{ padding: "4px 10px", fontSize: 12 }}
          >
            + In
          </Button>
          <Button
            variant="danger"
            onClick={() =>
              setMovementModal({ id: r._id, name: r.name, type: "out" })
            }
            style={{ padding: "4px 10px", fontSize: 12 }}
          >
            - Out
          </Button>
          <Button
            variant="secondary"
            onClick={() => navigate(`/stock/${r._id}/edit`)}
            style={{ padding: "4px 10px", fontSize: 12 }}
          >
            Edit
          </Button>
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

  return (
    <div>
      <PageHeader
        title="Stock & Inventory"
        sub="Manage your products and stock levels"
        action={
          <div style={{ display: "flex", gap: 10 }}>
            <Button
              variant="secondary"
              onClick={() => navigate("/stock/movements")}
            >
              Stock Log
            </Button>
            <Button onClick={() => navigate("/stock/new")}>
              + Add Product
            </Button>
          </div>
        }
      />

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
          placeholder="Search products..."
        />
        <label
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            fontSize: 14,
            cursor: "pointer",
            color: "#374151",
          }}
        >
          <input
            type="checkbox"
            checked={lowOnly}
            onChange={(e) => setLowOnly(e.target.checked)}
          />
          Show low stock only
        </label>
      </div>

      {isLoading ? (
        <LoadingSpinner />
      ) : (
        <DataTable
          columns={columns}
          data={data || []}
          emptyMsg="No products found"
        />
      )}

      <Modal
        open={!!movementModal}
        title={`Stock ${movementModal?.type === "in" ? "In" : "Out"} — ${movementModal?.name}`}
        onClose={() => setMovementModal(null)}
      >
        <div>
          <div style={{ marginBottom: 16 }}>
            <label
              style={{
                display: "block",
                fontSize: 13,
                fontWeight: 500,
                marginBottom: 6,
              }}
            >
              Quantity *
            </label>
            <input
              type="number"
              min="1"
              value={movForm.quantity}
              onChange={(e) =>
                setMovForm((f) => ({ ...f, quantity: e.target.value }))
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
              Reason
            </label>
            <input
              value={movForm.reason}
              onChange={(e) =>
                setMovForm((f) => ({ ...f, reason: e.target.value }))
              }
              placeholder="e.g. Purchase from supplier"
              style={{
                width: "100%",
                padding: "9px 12px",
                border: "1px solid #d1d5db",
                borderRadius: 7,
                fontSize: 14,
              }}
            />
          </div>
          <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
            <Button
              variant="secondary"
              onClick={() => setMovementModal(null)}
              type="button"
            >
              Cancel
            </Button>
            <Button
              variant={movementModal?.type === "in" ? "success" : "danger"}
              disabled={!movForm.quantity || movMutation.isPending}
              onClick={() =>
                movMutation.mutate({
                  type: movementModal.type,
                  productId: movementModal.id,
                  ...movForm,
                })
              }
            >
              {movMutation.isPending
                ? "Updating..."
                : `Confirm Stock ${movementModal?.type === "in" ? "In" : "Out"}`}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default StockList;
