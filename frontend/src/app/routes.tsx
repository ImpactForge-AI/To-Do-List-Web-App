import {Navigate, Route, Routes} from 'react-router-dom';
import {GuestOnly, RequireAuth} from '../components/auth/Guards';
import AuthCallback from '../pages/AuthCallback';
import Dashboard from '../pages/Dashboard';
import ForgotPassword from '../pages/ForgotPassword';
import ListDetails from '../pages/ListDetails';
import Login from '../pages/Login';
import Profile from '../pages/Profile';
import RegistrationSuccess from '../pages/RegistrationSuccess';
import Settings from '../pages/Settings';
import ResetPassword from '../pages/ResetPassword';
import Signup from '../pages/Signup';
import {Today, Upcoming} from '../pages/TasksView';
import Welcome from '../pages/Welcome';

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<RequireAuth><Dashboard /></RequireAuth>} />
      <Route path="/today" element={<RequireAuth><Today /></RequireAuth>} />
      <Route path="/upcoming" element={<RequireAuth><Upcoming /></RequireAuth>} />
      <Route path="/lists/:listId" element={<RequireAuth><ListDetails /></RequireAuth>} />
      <Route path="/profile" element={<RequireAuth><Profile /></RequireAuth>} />
      <Route path="/settings" element={<RequireAuth><Settings /></RequireAuth>} />
      <Route path="/welcome" element={<RequireAuth><Welcome /></RequireAuth>} />
      <Route path="/login" element={<GuestOnly><Login /></GuestOnly>} />
      <Route path="/signup" element={<GuestOnly><Signup /></GuestOnly>} />
      <Route path="/signup/success" element={<RegistrationSuccess />} />
      <Route path="/forgot-password" element={<GuestOnly><ForgotPassword /></GuestOnly>} />
      <Route path="/auth/callback" element={<AuthCallback />} />
      <Route path="/auth/reset-password" element={<ResetPassword />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
