import { Navigate, Route, Routes } from 'react-router-dom';
import { useApp } from './context/AppContext.jsx';
import Layout from './components/Layout.jsx';
import Landing from './pages/Landing.jsx';
import Auth from './pages/Auth.jsx';
import Dashboard from './pages/Dashboard.jsx';
import ExploreStudents from './pages/ExploreStudents.jsx';
import Alumni from './pages/Alumni.jsx';
import { MyRequests, Inbox } from './pages/Mentorship.jsx';
import Jobs, { PostJob, MyPosts } from './pages/Jobs.jsx';
import Resume from './pages/Resume.jsx';
import { MyApplications, Applicants } from './pages/Applications.jsx';
import { StudentMock, MockRequests } from './pages/Mock.jsx';
import Room from './pages/Room.jsx';
import Notifications from './pages/Notifications.jsx';
import Profile from './pages/Profile.jsx';

// Role guard: redirects to the dashboard when the logged-in role may not open this page.
const Only = ({ role, children }) => {
  const { user } = useApp();
  return user.role === role ? children : <Navigate to="/app/dashboard" replace />;
};

export default function App() {
  const { user, authLoading } = useApp();
  if (authLoading) return <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center' }}>Loading NexBridge...</div>;
  return (
    <Routes>
      <Route path="/" element={user ? <Navigate to="/app/dashboard" replace /> : <Landing />} />
      <Route path="/login" element={user ? <Navigate to="/app/dashboard" replace /> : <Auth />} />
      <Route path="/app" element={user ? <Layout /> : <Navigate to="/login" replace />}>
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="explore-students" element={<Only role="alumni"><ExploreStudents /></Only>} />
        <Route path="jobs" element={<Jobs />} />
        <Route path="notifications" element={<Notifications />} />
        <Route path="profile" element={<Profile />} />
        <Route path="room/:id" element={<Room />} />
        <Route path="alumni" element={<Only role="student"><Alumni /></Only>} />
        <Route path="requests" element={<Only role="student"><MyRequests /></Only>} />
        <Route path="resume" element={<Only role="student"><Resume /></Only>} />
        <Route path="applications" element={<Only role="student"><MyApplications /></Only>} />
        <Route path="mock" element={<Only role="student"><StudentMock /></Only>} />
        <Route path="inbox" element={<Only role="alumni"><Inbox /></Only>} />
        <Route path="mock-requests" element={<Only role="alumni"><MockRequests /></Only>} />
        <Route path="post" element={<Only role="alumni"><PostJob /></Only>} />
        <Route path="my-posts" element={<Only role="alumni"><MyPosts /></Only>} />
        <Route path="applicants" element={<Only role="alumni"><Applicants /></Only>} />
      </Route>
      <Route path="*" element={<Navigate to={user ? '/app/dashboard' : '/'} replace />} />
    </Routes>
  );
}
