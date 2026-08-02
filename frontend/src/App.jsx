import { Navigate, Route, Routes } from "react-router-dom";
import { ProfileProvider, useProfile } from "./context/ProfileContext";
import Onboarding from "./pages/Onboarding";
import Dashboard from "./pages/Dashboard";
import Capture from "./pages/Capture";
import ConfirmFood from "./pages/ConfirmFood";
import MealDetail from "./pages/MealDetail";
import History from "./pages/History";
import Settings from "./pages/Settings";

export default function App() {
  return (
    <ProfileProvider>
      <AppRoutes />
    </ProfileProvider>
  );
}

function AppRoutes() {
  const { profile } = useProfile();

  if (!profile) {
    return (
      <Routes>
        <Route path="/onboarding" element={<Onboarding />} />
        <Route path="*" element={<Navigate to="/onboarding" replace />} />
      </Routes>
    );
  }

  return (
    <Routes>
      <Route path="/" element={<Dashboard />} />
      <Route path="/capture" element={<Capture />} />
      <Route path="/confirm" element={<ConfirmFood />} />
      <Route path="/meal/:id" element={<MealDetail />} />
      <Route path="/history" element={<History />} />
      <Route path="/settings" element={<Settings />} />
      <Route path="/onboarding" element={<Onboarding />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
