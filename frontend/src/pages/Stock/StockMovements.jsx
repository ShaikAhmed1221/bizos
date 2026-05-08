import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { stockAPI } from "../../api";
import {
  PageHeader,
  Button,
  DataTable,
  LoadingSpinner,
} from "../../components";

const StockMovements = () => {
  const navigate = useNavigate();

  const { data, isLoading } = useQuery({
    queryKey: ["stock-movements"],
    queryFn: () => stockAPI.getMovements().then((r) => r.data.movements),
  });

  const columns = [
    {
      key: "product",
      label: "Product",
      render: (r) => <span style={{ fontWeight: 500 }}>{r.product?.name}</span>,
    },
    {
      key: "type",
      label: "Type",
      render: (r) => (
        <span
          style={{
            padding: "3px 10px",
            borderRadius: 12,
            fontSize: 12,
            fontWeight: 600,
            background: r.type === "in" ? "#d1fae5" : "#fee2e2",
            color: r.type === "in" ? "#065f46" : "#991b1b",
          }}
        >
          {r.type === "in" ? "↑ Stock In" : "↓ Stock Out"}
        </span>
      ),
    },
    {
      key: "quantity",
      label: "Qty",
      render: (r) => (
        <span
          style={{
            fontWeight: 600,
            color: r.type === "in" ? "#16a34a" : "#dc2626",
          }}
        >
          {r.type === "in" ? "+" : "-"}
          {r.quantity}
        </span>
      ),
    },
    { key: "previousQuantity", label: "Before" },
    { key: "newQuantity", label: "After" },
    { key: "reason", label: "Reason", render: (r) => r.reason || "—" },
    {
      key: "createdAt",
      label: "Date",
      render: (r) =>
        new Date(r.createdAt).toLocaleString("en-IN", {
          dateStyle: "medium",
          timeStyle: "short",
        }),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Stock Movement Log"
        sub="Full history of all stock in and out transactions"
        action={
          <Button variant="secondary" onClick={() => navigate("/stock")}>
            ← Back to Stock
          </Button>
        }
      />
      {isLoading ? (
        <LoadingSpinner />
      ) : (
        <DataTable
          columns={columns}
          data={data || []}
          emptyMsg="No movements recorded yet"
        />
      )}
    </div>
  );
};

export default StockMovements;
