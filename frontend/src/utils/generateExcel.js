/**
 * Convert an array of objects to CSV and trigger a download
 * @param {Array<Object>} data - Array of row objects
 * @param {Array<{key: string, label: string}>} columns - Column definitions
 * @param {string} filename - File name without extension
 */
export const exportToCSV = (data, columns, filename = "export") => {
  if (!data || data.length === 0) {
    alert("No data to export");
    return;
  }

  const headers = columns.map((c) => c.label).join(",");

  const rows = data.map((row) =>
    columns
      .map((col) => {
        const value = row[col.key];
        // Wrap in quotes if the value contains comma or newline
        if (
          typeof value === "string" &&
          (value.includes(",") || value.includes("\n"))
        ) {
          return `"${value.replace(/"/g, '""')}"`;
        }
        return value ?? "";
      })
      .join(","),
  );

  const csvContent = [headers, ...rows].join("\n");
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");
  link.href = url;
  link.setAttribute("download", `${filename}.csv`);
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
};

/**
 * Export attendance summary to CSV
 * @param {Array} summary
 * @param {string} month
 * @param {number} year
 */
export const exportAttendanceCSV = (summary, month, year) => {
  const columns = [
    { key: "employeeId", label: "Employee ID" },
    { key: "name", label: "Name" },
    { key: "department", label: "Department" },
    { key: "present", label: "Present" },
    { key: "absent", label: "Absent" },
    { key: "halfDay", label: "Half Day" },
    { key: "late", label: "Late" },
    { key: "leave", label: "Leave" },
    { key: "workingDays", label: "Working Days" },
  ];

  const flat = summary.map((row) => ({
    employeeId: row.employee.employeeId,
    name: row.employee.name,
    department: row.employee.department || "",
    present: row.present,
    absent: row.absent,
    halfDay: row.halfDay,
    late: row.late,
    leave: row.leave,
    workingDays: (row.present + row.halfDay * 0.5 + row.late).toFixed(1),
  }));

  exportToCSV(flat, columns, `attendance_${month}_${year}`);
};

/**
 * Export bills to CSV
 * @param {Array} bills
 */
export const exportBillsCSV = (bills) => {
  const columns = [
    { key: "billNumber", label: "Bill #" },
    { key: "customerName", label: "Customer" },
    { key: "total", label: "Total (₹)" },
    { key: "amountPaid", label: "Paid (₹)" },
    { key: "balance", label: "Balance (₹)" },
    { key: "paymentMode", label: "Payment Mode" },
    { key: "status", label: "Status" },
    { key: "createdAt", label: "Date" },
  ];
  const flat = bills.map((b) => ({
    ...b,
    createdAt: new Date(b.createdAt).toLocaleDateString("en-IN"),
  }));
  exportToCSV(flat, columns, "bills_export");
};
