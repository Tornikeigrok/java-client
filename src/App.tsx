import { Routes, Route } from "react-router-dom";
import { LandingPage } from "./pages/landing-page";
import React, { lazy } from "react";
import { RequireAuth } from "./components/auth/require-auth";


const Login = lazy(() => import('./components/auth/login').then((m) => ({ default: m.Login })));
const ForgotPassword = lazy(() => import('./components/auth/forgot-password').then((m) => ({ default: m.ForgotPassword })));
const Dashboard = lazy(() => import('./components/dashboard/dashboard').then((m) => ({ default: m.Dashboard })));
const Settings = lazy(() => import('./components/settings/settings').then((m) => ({ default: m.Settings })));
const DashboardHeader = lazy(() => import('./components/dashboard/components/dashboard-header').then((m) => ({ default: m.DashboardHeader })));

// Have a security component wrapped around endpoints that shouldnt be accessed
function App() {
  return (
    <Routes>
       <Route path="/" element={<LandingPage />} />
       <Route path="/signin" element={<Login />} />
       <Route path="/forgot-password" element={<ForgotPassword />} />
       {/** Require auth for the following children pages */}
       <Route element={<RequireAuth />}>
       {/** Header is shared between these children pages */}
        <Route element={<DashboardHeader />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/dashboard/settings" element={<Settings />} />
        </Route>

       </Route>
    </Routes>
  )
}

export default App;
