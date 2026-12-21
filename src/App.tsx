import { Routes, Route } from "react-router-dom";
import { LandingPage } from "./pages/landing-page";
import React, { lazy } from "react";
import { RequireAuth } from "./components/auth/require-auth";


const Login = lazy(() => import('./components/auth/login').then((m) => ({ default: m.Login })));
const Dashboard = lazy(() => import('./components/dashboard/dashboard').then((m) => ({ default: m.Dashboard })));

// Have a security component wrapped around endpoints that shouldnt be accessed
function App() {
  return (
    <Routes>
       <Route path="/" element={<LandingPage />} />
       <Route path="/signin" element={<Login />} />
       <Route element={<RequireAuth />}>
          <Route path="/dashboard" element={<Dashboard />} />
       </Route>
    </Routes>
  )
}

export default App;
