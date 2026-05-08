import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import ProtectedRoute from "./auth/ProtectedRoute";
import MainLayout from "./components/MainLayout";
import LoginPage from "./pages/Login/LoginPage";
import DashboardPage from "./pages/Dashboard/DashboardPage";
import EmployeeList from "./pages/Employees/EmployeeList";
import EmployeeForm from "./pages/Employees/EmployeeForm";
import EmployeeDetail from "./pages/Employees/EmployeeDetail";
import AttendancePage from "./pages/Attendance/AttendancePage";
import AttendanceReport from "./pages/Attendance/AttendanceReport";
import StockList from "./pages/Stock/StockList";
import StockForm from "./pages/Stock/StockForm";
import StockMovements from "./pages/Stock/StockMovements";
import BillingPage from "./pages/Billing/BillingPage";
import CreateBill from "./pages/Billing/CreateBill";
import InvoiceList from "./pages/Invoice/InvoiceList";
import CreateInvoice from "./pages/Invoice/CreateInvoice";
import ReportsPage from "./pages/Reports/ReportsPage";

const App = () => (
  <BrowserRouter>
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <MainLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="dashboard" element={<DashboardPage />} />
        <Route path="employees" element={<EmployeeList />} />
        <Route path="employees/new" element={<EmployeeForm />} />
        <Route path="employees/:id" element={<EmployeeDetail />} />
        <Route path="employees/:id/edit" element={<EmployeeForm />} />
        <Route path="attendance" element={<AttendancePage />} />
        <Route path="attendance/report" element={<AttendanceReport />} />
        <Route path="stock" element={<StockList />} />
        <Route path="stock/new" element={<StockForm />} />
        <Route path="stock/:id/edit" element={<StockForm />} />
        <Route path="stock/movements" element={<StockMovements />} />
        <Route path="billing" element={<BillingPage />} />
        <Route path="billing/new" element={<CreateBill />} />
        <Route path="invoices" element={<InvoiceList />} />
        <Route path="invoices/new" element={<CreateInvoice />} />
        <Route path="reports" element={<ReportsPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  </BrowserRouter>
);

export default App;
