import { Routes, Route, useLocation } from "react-router";
import { LandingPage } from "./pages/landing-page";
import React, { lazy, Suspense } from "react";
import { RequireAuth } from "./components/auth/require-auth";
import { RequireBookingReady } from "./components/dashboard/components/require-booking-ready";
import { useLayoutEffect } from "react";
import { useNavigationType } from "react-router";
import { Toaster } from "./ui/toaster";
import { Spinner } from "./components/auth/spinner";
import { HOME_SERVICE_SLUGS, homeServiceRoute } from "./constants/services";


const Login = lazy(() => import('./components/auth/login').then((m) => ({ default: m.Login })));
const ForgotPassword = lazy(() => import('./components/auth/forgot-password').then((m) => ({ default: m.ForgotPassword })));
const Dashboard = lazy(() => import('./components/dashboard/dashboard').then((m) => ({ default: m.Dashboard })));
const Settings = lazy(() => import('./components/settings/settings').then((m) => ({ default: m.Settings })));
const DashboardHeader = lazy(() => import('./components/dashboard/components/dashboard-header').then((m) => ({ default: m.DashboardHeader })));
const Quotes = lazy(() => import('./components/quotes/quotes').then((m) => ({ default: m.Quotes })));
const DashboardRoomSelection = 
  lazy(() => import('./components/dashboard/components/dashboard-room-selection')
  .then((m) => ({ default: m.DashboardRoomSelection })));
const DashboardPhotosUpload = 
  lazy(() => import('./components/dashboard/components/dashboard-photos-upload')
  .then((m) => ({ default: m.DashboardPhotosUpload })));
const Visits = lazy(() => import('./components/visits/visits').then((m) => ({ default: m.Visits })));
const TermsPage = lazy(() => import('./pages/terms-page').then((m) => ({ default: m.TermsPage })));
const PrivacyPage = lazy(() => import('./pages/privacy-page').then((m) => ({ default: m.PrivacyPage })));
const QuoteReview = lazy(() => import('./admin/quote-review').then((m) => ({ default: m.QuoteReview })));
const WorkplacePage = lazy(() => import('./components/workplace/workplace-page').then((m) => ({ default: m.WorkplacePage })));
const HomeServicePage = lazy(() => import('./components/services/home-service-page').then((m) => ({ default: m.HomeServicePage })));
const NotFoundPage = lazy(() => import('./pages/not-found-page').then((m) => ({ default: m.NotFoundPage })));
const Contact = lazy(() => import('./components/contact/contact').then((m) => ({ default: m.Contact })));
const DashboardContact = lazy(() => import('./components/contact/dashboard-contact').then((m) => ({ default: m.DashboardContact })));



function ScrollToTop() {
  const { pathname, hash } = useLocation();
  const navigationType = useNavigationType();

  useLayoutEffect(() => { // Runs before the browser paints
    if (navigationType === 'POP' || hash) return;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [pathname]);

  return null
}

// Have a security component wrapped around endpoints that shouldnt be accessed
function App() {
  return (
    <>
    <ScrollToTop />
    <Toaster />
    <Suspense fallback={<Spinner />}>
    <Routes>
      {/* ?next= at signin will decide where the user goes. it will be used when they clikc on the email */}
       <Route path="/" element={<LandingPage />} />
       <Route path="/signin" element={<Login />} />
       <Route path="/forgot-password" element={<ForgotPassword />} />
       <Route path="/terms" element={<TermsPage />} />
       <Route path="/privacy" element={<PrivacyPage />} />
       <Route path="/workplace-organizing" element={<WorkplacePage />} />
       {HOME_SERVICE_SLUGS.map((slug) => (
         <Route key={slug} path={homeServiceRoute(slug)} element={<HomeServicePage slug={slug} />} />
       ))}
       <Route path="/contact" element={<Contact />} />
       {/** Require auth for the following children pages */}
       <Route element={<RequireAuth />}>

       <Route path="/quote-review/:bookingId" element={<QuoteReview />} />

       {/** Header is shared between these children pages */}
        <Route element={<DashboardHeader />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/dashboard/settings" element={<Settings />} />
          <Route path="/dashboard/quotes/:quoteId" element={<Quotes />}/>
          <Route path="/dashboard/quotes/booking/:bookingId" element={<Quotes />} />
          <Route element={<RequireBookingReady />}>
            <Route path="/dashboard/room-selection" element={<DashboardRoomSelection />} />
            <Route path="/dashboard/upload-pictures" element={<DashboardPhotosUpload />} />
          </Route>
          <Route path="/dashboard/visits" element={<Visits />} />
          <Route path="/dashboard/contact" element={<DashboardContact />} />
        </Route>
       </Route>
       <Route path="*" element={<NotFoundPage />} />
    </Routes>
    </Suspense>
    </>
  )
}

export default App;
