import { Navigate, Route, Routes, useLocation } from "react-router-dom";

import { ColorModeToggle } from "./components/ColorModeToggle";
import { getAdminToken } from "./api/adminClient";
import { getOwnerToken } from "./api/ownerClient";
import { useAuth } from "./context/AuthContext";
import { lastPageFor, useRememberLastPage } from "./hooks/useRememberLastPage";
import { AdminHomePage } from "./pages/AdminHomePage";
import { AdminLoginPage } from "./pages/AdminLoginPage";
import { AdminSignupPage } from "./pages/AdminSignupPage";
import { ForgotPasswordPage } from "./pages/ForgotPasswordPage";
import { LabDetailPage } from "./pages/LabDetailPage";
import { JumpTestPage } from "./pages/JumpTestPage";
import { LabListPage } from "./pages/LabListPage";
import { LoginPage } from "./pages/LoginPage";
import { OwnerHomePage } from "./pages/OwnerHomePage";
import { OwnerLoginPage } from "./pages/OwnerLoginPage";
import { ResetPasswordPage } from "./pages/ResetPasswordPage";
import { SignupPage } from "./pages/SignupPage";

function RequireAuth({ children }: { children: JSX.Element }) {
  const { token } = useAuth();
  if (!token) {
    return <Navigate to="/login" replace />;
  }
  return children;
}

function RequireOwner({ children }: { children: JSX.Element }) {
  if (!getOwnerToken()) {
    return <Navigate to="/owner/login" replace />;
  }
  return children;
}

function RequireAdmin({ children }: { children: JSX.Element }) {
  if (!getAdminToken()) {
    return <Navigate to="/admin/login" replace />;
  }
  return children;
}

export default function App() {
  const { pathname } = useLocation();
  const { userId } = useAuth();
  useRememberLastPage();
  // Pages with their own header carry the toggle inline; the rest get a floating one.
  const hasHeader = ["/labs", "/jump", "/owner", "/admin"].includes(pathname.replace(/\/$/, "")) || /^\/labs\/[^/]+/.test(pathname);
  return (
    <>
      {!hasHeader && <ColorModeToggle floating />}
      <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/signup" element={<SignupPage />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      <Route path="/reset-password" element={<ResetPasswordPage />} />
      <Route
        path="/labs"
        element={
          <RequireAuth>
            <LabListPage />
          </RequireAuth>
        }
      />
      <Route
        path="/jump"
        element={
          <RequireAuth>
            <JumpTestPage />
          </RequireAuth>
        }
      />
      <Route
        path="/labs/:labId"
        element={
          <RequireAuth>
            <LabDetailPage />
          </RequireAuth>
        }
      />
      <Route path="/owner/login" element={<OwnerLoginPage />} />
      <Route
        path="/owner"
        element={
          <RequireOwner>
            <OwnerHomePage />
          </RequireOwner>
        }
      />
      <Route path="/admin/login" element={<AdminLoginPage />} />
      <Route path="/admin/signup" element={<AdminSignupPage />} />
      <Route
        path="/admin"
        element={
          <RequireAdmin>
            <AdminHomePage />
          </RequireAdmin>
        }
      />
      <Route path="*" element={<Navigate to={lastPageFor(userId)} replace />} />
      </Routes>
    </>
  );
}
