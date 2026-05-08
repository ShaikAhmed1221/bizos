import api from "./axiosInstance";

// ── Auth ──────────────────────────────────────────────
export const authAPI = {
  login: (data) => api.post("/auth/login", data),
  register: (data) => api.post("/auth/register", data),
  getMe: () => api.get("/auth/me"),
  updateProfile: (data) => api.put("/auth/profile", data),
  changePassword: (data) => api.put("/auth/change-password", data),
};

// ── Employees ─────────────────────────────────────────
export const employeeAPI = {
  getAll: (params) => api.get("/employees", { params }),
  getOne: (id) => api.get(`/employees/${id}`),
  create: (data) => api.post("/employees", data),
  update: (id, data) => api.put(`/employees/${id}`, data),
  remove: (id) => api.delete(`/employees/${id}`),
  getDepartments: () => api.get("/employees/departments"),
};

// ── Attendance ────────────────────────────────────────
export const attendanceAPI = {
  mark: (data) => api.post("/attendance/mark", data),
  bulkMark: (records) => api.post("/attendance/bulk", { records }),
  getToday: () => api.get("/attendance/today"),
  getMonthlyReport: (params) => api.get("/attendance/report", { params }),
  getEmployeeAttendance: (id, params) =>
    api.get(`/attendance/employee/${id}`, { params }),
};

// ── Stock ─────────────────────────────────────────────
export const stockAPI = {
  getAll: (params) => api.get("/stock", { params }),
  getOne: (id) => api.get(`/stock/${id}`),
  create: (data) => api.post("/stock", data),
  update: (id, data) => api.put(`/stock/${id}`, data),
  remove: (id) => api.delete(`/stock/${id}`),
  stockIn: (data) => api.post("/stock/in", data),
  stockOut: (data) => api.post("/stock/out", data),
  getLowAlert: () => api.get("/stock/low-alert"),
  getMovements: (params) => api.get("/stock/movements", { params }),
};

// ── Invoices ──────────────────────────────────────────
export const invoiceAPI = {
  getAll: (params) => api.get("/invoices", { params }),
  getOne: (id) => api.get(`/invoices/${id}`),
  create: (data) => api.post("/invoices", data),
  update: (id, data) => api.put(`/invoices/${id}`, data),
  remove: (id) => api.delete(`/invoices/${id}`),
  downloadPDF: (id) => api.get(`/invoices/${id}/pdf`, { responseType: "blob" }),
  send: (id) => api.post(`/invoices/${id}/send`),
  markPaid: (id, data) => api.patch(`/invoices/${id}/mark-paid`, data),
};

// ── Billing ───────────────────────────────────────────
export const billingAPI = {
  getAll: (params) => api.get("/billing", { params }),
  getOne: (id) => api.get(`/billing/${id}`),
  create: (data) => api.post("/billing", data),
  updatePayment: (id, data) => api.patch(`/billing/${id}/payment`, data),
  remove: (id) => api.delete(`/billing/${id}`),
  getSummary: (params) => api.get("/billing/summary", { params }),
};

// ── Dashboard ─────────────────────────────────────────
export const dashboardAPI = {
  getSummary: () => api.get("/dashboard/summary"),
  getRevenueChart: () => api.get("/dashboard/revenue-chart"),
};

// ── AI Chatbot ────────────────────────────────────────
export const aiAPI = {
  chat: (message, history = []) => api.post("/ai/chat", { message, history }),
};
