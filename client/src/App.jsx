import { Navigate, Route, Routes } from "react-router-dom";
import Layout from "./components/Layout";
import HomePage from "./pages/HomePage";
import EventsPage from "./pages/EventsPage";
import EventDetailPage from "./pages/EventDetailPage";
import RegisterPage from "./pages/RegisterPage";
import CoordinatorAuthPage from "./pages/CoordinatorAuthPage";
import AdminDashboardPage from "./pages/AdminDashboardPage";
import AdminCoordinatorDetailPage from "./pages/AdminCoordinatorDetailPage";
import AdminMessagesPage from "./pages/AdminMessagesPage";
import CoordinatorDashboardPage from "./pages/CoordinatorDashboardPage";
import CoordinatorProfileEditPage from "./pages/CoordinatorProfileEditPage";
import CoordinatorAddEventPage from "./pages/CoordinatorAddEventPage";

function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/events" element={<EventsPage />} />
        <Route path="/events/:eventId" element={<EventDetailPage />} />
        <Route path="/register/:eventId/:subEventId?" element={<RegisterPage />} />
        <Route path="/coordinator/auth" element={<CoordinatorAuthPage />} />
        <Route path="/admin/dashboard" element={<AdminDashboardPage />} />
        <Route path="/admin/messages" element={<AdminMessagesPage />} />
        <Route path="/admin/coordinators/:coordinatorId" element={<AdminCoordinatorDetailPage />} />
        <Route path="/coordinator/dashboard" element={<CoordinatorDashboardPage />} />
        <Route path="/coordinator/profile/edit" element={<CoordinatorProfileEditPage />} />
        <Route path="/coordinator/events/new" element={<CoordinatorAddEventPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}

export default App;
