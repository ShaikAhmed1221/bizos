import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { employeeAPI } from "../../api";
import {
  PageHeader,
  DataTable,
  Button,
  SearchBar,
  Badge,
  LoadingSpinner,
} from "../../components";
import toast from "react-hot-toast";

const EmployeeList = () => {
  const [search, setSearch] = useState("");
  const navigate = useNavigate();
  const qc = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["employees", search],
    queryFn: () => employeeAPI.getAll({ search }).then((r) => r.data.employees),
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => employeeAPI.remove(id),
    onSuccess: () => {
      toast.success("Employee terminated");
      qc.invalidateQueries(["employees"]);
    },
    onError: () => toast.error("Failed to delete"),
  });

  const columns = [
    { key: "employeeId", label: "ID" },
    {
      key: "name",
      label: "Name",
      render: (r) => <span style={{ fontWeight: 500 }}>{r.name}</span>,
    },
    { key: "department", label: "Department" },
    { key: "designation", label: "Designation" },
    {
      key: "salary",
      label: "Salary",
      render: (r) => `₹${r.salary.toLocaleString("en-IN")}`,
    },
    {
      key: "status",
      label: "Status",
      render: (r) => <Badge status={r.status} />,
    },
    {
      key: "actions",
      label: "Actions",
      render: (r) => (
        <div style={{ display: "flex", gap: 8 }}>
          <Button
            variant="secondary"
            onClick={() => navigate(`/employees/${r._id}`)}
            style={{ padding: "5px 12px", fontSize: 12 }}
          >
            View
          </Button>
          <Button
            variant="secondary"
            onClick={() => navigate(`/employees/${r._id}/edit`)}
            style={{ padding: "5px 12px", fontSize: 12 }}
          >
            Edit
          </Button>
          <Button
            variant="danger"
            onClick={() => deleteMutation.mutate(r._id)}
            style={{ padding: "5px 12px", fontSize: 12 }}
          >
            Remove
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Employees"
        sub="Manage your team members"
        action={
          <Button onClick={() => navigate("/employees/new")}>
            + Add Employee
          </Button>
        }
      />
      <div style={{ marginBottom: 16 }}>
        <SearchBar
          value={search}
          onChange={setSearch}
          placeholder="Search by name or ID..."
        />
      </div>
      {isLoading ? (
        <LoadingSpinner />
      ) : (
        <DataTable
          columns={columns}
          data={data || []}
          emptyMsg="No employees found"
        />
      )}
    </div>
  );
};

export default EmployeeList;
