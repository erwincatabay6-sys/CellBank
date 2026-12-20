import { Outlet } from "react-router-dom";

import StaffLayout from "../layouts/StaffLayout.jsx";

import PublicLayout from "../layouts/PublicLayout.jsx";

import AccessGuard from "../components/AccessGuard.jsx";

// =====================================================
// PUBLIC / AUTH PAGES
// =====================================================

import LandingPage from "../features/tracking/pages/LandingPage.jsx";

import TrackingPage from "../features/tracking/pages/TrackingPage.jsx";

import LoginPage from "../features/auth/pages/LoginPage.jsx";

import ForgotPasswordPage from "../features/auth/pages/ForgotPasswordPage.jsx";

import ResetPasswordPage from "../features/auth/pages/ResetPasswordPage.jsx";

import VerifyEmailPage from "../features/auth/pages/VerifyEmailPage.jsx";

import AccessDeniedPage from "../features/auth/pages/AccessDeniedPage.jsx";

// =====================================================
// STAFF PAGES
// =====================================================

import DashboardPage from "../features/dashboard/pages/DashboardPage.jsx";

import RepairListPage from "../features/repairs/pages/RepairListPage.jsx";

import NewRepairPage from "../features/repairs/pages/NewRepairPage.jsx";

import RepairWorkspacePage from "../features/repairs/pages/RepairWorkspacePage.jsx";

import { CustomersProvider } from "../features/customers/context/CustomersContext.jsx";
import CustomerListPage from "../features/customers/pages/CustomerListPage.jsx";

import CustomerDetailsPage from "../features/customers/pages/CustomerDetailsPage.jsx";

import DeviceDetailsPage from "../features/customers/pages/DeviceDetailsPage.jsx";

import TechnicianPage from "../features/technicians/pages/TechnicianPage.jsx";

import TechnicianDetailsPage from "../features/technicians/pages/TechnicianDetailsPage.jsx";

import ReportsPage from "../features/reports/pages/ReportsPage.jsx";

import AdministrationPage from "../features/administration/pages/AdministrationPage.jsx";

import AccountSettingsPage from "../features/account/pages/AccountSettingsPage.jsx";

import NotFoundPage from "../features/errors/pages/NotFoundPage.jsx";

import { useAuth } from "../features/auth/context/AuthContext.jsx";

function App() {
  return <div className="cellbank-ui"><Outlet /></div>;
}

function StaffPage({ permission, withCustomers, children }) {
  const { user } = useAuth();
  const currentRoles = user?.roles ?? [];
  return (
    <AccessGuard permission={permission}>
      <StaffLayout currentRoles={currentRoles} currentUserName={user?.name ?? ""}>
        {withCustomers ? <CustomersProvider>{children}</CustomersProvider> : children}
      </StaffLayout>
    </AccessGuard>
  );
}

function AccessDenied() {
  const { user } = useAuth();
  return <AccessDeniedPage currentRoles={user?.roles ?? []} />;
}

export const appRoutes = [
  { index: true, element: <PublicLayout landing><LandingPage /></PublicLayout> },
  { path: "track", element: <PublicLayout><TrackingPage /></PublicLayout> },
  { path: "login", element: <PublicLayout login><LoginPage /></PublicLayout> },
  { path: "forgot-password", element: <PublicLayout><ForgotPasswordPage /></PublicLayout> },
  { path: "reset-password", element: <PublicLayout><ResetPasswordPage /></PublicLayout> },
  { path: "verify-email", element: <PublicLayout><VerifyEmailPage /></PublicLayout> },
  { path: "access-denied", element: <PublicLayout><AccessDenied /></PublicLayout> },
  { path: "dashboard", element: <StaffPage permission="dashboard"><DashboardPage /></StaffPage> },
  { path: "repairs", element: <StaffPage permission="repairs"><RepairListPage /></StaffPage> },
  { path: "repairs/new", element: <StaffPage permission="createRepair" withCustomers><NewRepairPage /></StaffPage> },
  { path: "repairs/:repairId", element: <StaffPage permission="repairs"><RepairWorkspacePage /></StaffPage> },
  { path: "customers", element: <StaffPage permission="customers" withCustomers><CustomerListPage /></StaffPage> },
  { path: "customers/:customerId", element: <StaffPage permission="customers" withCustomers><CustomerDetailsPage /></StaffPage> },
  { path: "customers/:customerId/devices/:deviceId", element: <StaffPage permission="customers" withCustomers><DeviceDetailsPage /></StaffPage> },
  { path: "technicians", element: <StaffPage permission="technicians"><TechnicianPage /></StaffPage> },
  { path: "technicians/:technicianId", element: <StaffPage permission="technicians"><TechnicianDetailsPage /></StaffPage> },
  { path: "reports", element: <StaffPage permission="reports"><ReportsPage /></StaffPage> },
  { path: "administration", element: <StaffPage permission="administration"><AdministrationPage /></StaffPage> },
  { path: "account", element: <StaffPage permission="accountSettings"><AccountSettingsPage /></StaffPage> },
  { path: "*", element: <PublicLayout><NotFoundPage /></PublicLayout> },
];

export default App;
