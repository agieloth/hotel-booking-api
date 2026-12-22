import { Navigate, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import DashboardPage from './pages/DashboardPage';
import RoomsPage from './pages/RoomsPage';
import ClientsPage from './pages/ClientsPage';
import AvailabilityPage from './pages/AvailabilityPage';
import ReservationsPage from './pages/ReservationsPage';
import PlanningPage from './pages/PlanningPage';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="dashboard" element={<DashboardPage />} />
        <Route path="rooms" element={<RoomsPage />} />
        <Route path="clients" element={<ClientsPage />} />
        <Route path="availability" element={<AvailabilityPage />} />
        <Route path="reservations" element={<ReservationsPage />} />
        <Route path="planning" element={<PlanningPage />} />
        <Route path="*" element={<h1>404 - Page non trouvée</h1>} />
      </Route>
    </Routes>
  );
}