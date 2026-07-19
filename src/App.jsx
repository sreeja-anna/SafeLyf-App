import { Toaster } from "@/components/ui/toaster"
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClientInstance } from '@/lib/query-client'
import { BrowserRouter as Router, Route, Routes, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from '@/lib/AuthContext';
import UserNotRegisteredError from '@/components/UserNotRegisteredError';
import ScrollToTop from './components/ScrollToTop';

// Demo auth + theme providers
import { AuthProvider as DemoAuthProvider } from '@/lib/auth';
import { ThemeProvider } from '@/lib/theme';
import Layout from '@/components/Layout';

// Page imports
import Login from '@/pages/Login';
import Signup from '@/pages/Signup';
import AccountSuccess from '@/pages/AccountSuccess';
import Welcome from '@/pages/Welcome';
import Setup from '@/pages/Setup';
import Subscription from '@/pages/Subscription';
import Devices from '@/pages/Devices';
import AddDevice from '@/pages/AddDevice';
import Profile from '@/pages/Profile';
import AboutMe from '@/pages/AboutMe';
import Themes from '@/pages/Themes';
import DeviceDetail from '@/pages/DeviceDetail';
import Family from '@/pages/Family';
import PageNotFound from './lib/PageNotFound';

const AuthenticatedApp = () => {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/account-success" element={<AccountSuccess />} />
      <Route path="/welcome" element={<Welcome />} />
      <Route path="/setup" element={<Setup />} />
      <Route path="/subscription" element={<Subscription />} />
      <Route element={<Layout />}>
        <Route path="/" element={<Navigate to="/devices" replace />} />
        <Route path="/devices" element={<Devices />} />
        <Route path="/add-device" element={<AddDevice />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/about" element={<AboutMe />} />
        <Route path="/themes" element={<Themes />} />
        <Route path="/device/:id" element={<DeviceDetail />} />
        <Route path="/family" element={<Family />} />
      </Route>
      <Route path="*" element={<PageNotFound />} />
    </Routes>
  );
};

function App() {
  const routerBasename = import.meta.env.BASE_URL?.replace(/\/$/, '') || '/';

  return (
    <AuthProvider>
      <DemoAuthProvider>
        <ThemeProvider>
          <QueryClientProvider client={queryClientInstance}>
            <Router basename={routerBasename}>
              <ScrollToTop />
              <AuthenticatedApp />
            </Router>
            <Toaster />
          </QueryClientProvider>
        </ThemeProvider>
      </DemoAuthProvider>
    </AuthProvider>
  )
}

export default App