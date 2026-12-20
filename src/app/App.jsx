import { lazy, Suspense } from "react";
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

import { LoadingStatus } from "../components/PendingAction.jsx";
import { CustomersProvider } from "../features/customers/context/CustomersContext.jsx";
import "../styles/staff.css";

import NotFoundPage from "../features/errors/pages/NotFoundPage.jsx";

import { useAuth } from "../features/auth/context/AuthContext.jsx";

// A tab left open across deployments may still refer to an old hashed bundle.
function staffPage(load) {
  return lazy(() => load().catch(() => ({ default: PageLoadError })));
}

function PageLoadError() {
  return (
    <section className="page-content" role="alert">
      <h2>Unable to load this page</h2>
      <button type="button" className="secondary-repair-button" onClick={() => window.location.reload()}>
        Reload page
      </button>
    </section>
  );
}

const DashboardPage = staffPage(() => import("../features/dashboard/pages/DashboardPage.jsx"));
const RepairListPage = staffPage(() => import("../features/repairs/pages/RepairListPage.jsx"));
const NewRepairPage = staffPage(() => import("../features/repairs/pages/NewRepairPage.jsx"));
const RepairWorkspacePage = staffPage(() => import("../features/repairs/pages/RepairWorkspacePage.jsx"));
const CustomerListPage = staffPage(() => import("../features/customers/pages/CustomerListPage.jsx"));
const CustomerDetailsPage = staffPage(() => import("../features/customers/pages/CustomerDetailsPage.jsx"));
const DeviceDetailsPage = staffPage(() => import("../features/customers/pages/DeviceDetailsPage.jsx"));
const TechnicianPage = staffPage(() => import("../features/technicians/pages/TechnicianPage.jsx"));
const TechnicianDetailsPage = staffPage(() => import("../features/technicians/pages/TechnicianDetailsPage.jsx"));
const ReportsPage = staffPage(() => import("../features/reports/pages/ReportsPage.jsx"));
const AdministrationPage = staffPage(() => import("../features/administration/pages/AdministrationPage.jsx"));
const AccountSettingsPage = staffPage(() => import("../features/account/pages/AccountSettingsPage.jsx"));

function App() {
  return <div className="cellbank-ui"><Outlet /></div>;
}

function StaffPage({ permission, withCustomers, children }) {
  const { user } = useAuth();
  const currentRoles = user?.roles ?? [];
  return (
    <AccessGuard permission={permission}>
      <StaffLayout currentRoles={currentRoles} currentUserName={user?.name ?? ""}>
        <Suspense fallback={<LoadingStatus>Loading page</LoadingStatus>}>
          {withCustomers ? <CustomersProvider>{children}</CustomersProvider> : children}
        </Suspense>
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
