import { Routes, Route } from "react-router-dom";
import { LandingPage } from "./pages/landing-page";
import React, { lazy } from "react";

const Login = lazy(() => import('./components/auth/login/login').then((m) => ({ default: m.Login })));

function App() {
  return (
    <Routes>
       <Route path="/" element={<LandingPage />} />
       <Route path="/signin" element={<Login />} />
    </Routes>
  )
}

export default App
