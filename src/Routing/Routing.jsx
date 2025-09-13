import React, { Suspense, lazy } from 'react';
import { Route, Routes } from 'react-router-dom';
import { Box } from '@mui/material';
import Navbar from '../Layouts/Navbar';
import Footer from '../Layouts/Footer';
import ScrollToTop from '../Components/ScrollUp';
import ProtectedRoute from './ProtectedRoute';
import LoadingSpinner from '../Components/LoadingSpinner.jsx';


// Lazy load all pages
const Home = lazy(() => import('../Pages/Home'));
const AboutSection = lazy(() => import('../Pages/AboutPage'));
const CoachingCards = lazy(() => import('../Pages/Coursecards'));
const VisaCardsSection = lazy(() => import('../Pages/Visacards'));
const ContactUs = lazy(() => import('../Pages/ContactUs'));
const CountryGrid = lazy(() => import('../Pages/Country'));
const AuthForm = lazy(() => import('../Auth/Signup.jsx')); 
const Cart = lazy(() => import('../Pages/Cart'));
const Dashboard = lazy(() => import('../Pages/Dashboard'));
const CheckoutPage = lazy(() => import('../Pages/Checkout'));
const VisaPolicies = lazy(() => import('../Pages/VisaDetails'));
const Apply = lazy(() => import('../Pages/Apply')); // Alias not required here
const AdminDashboard = lazy(() => import('../Pages/AdminDashboard'));
const VisaProcessSteps = lazy(() => import('../Pages/VisaProcess'));
const PaymentGateway = lazy(() => import('../Pages/Payment.jsx'));
const Booking = lazy(() => import('../Pages/Booking.jsx'));

// Layout wrapper component
const Layout = ({ children, showNavbar = true, showFooter = true }) => (
  <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
    <ScrollToTop />
    {showNavbar && <Navbar />}
    <Box
      component="main"
      sx={{
        flexGrow: 1,
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column'
      }}
    >
      <Suspense fallback={<LoadingSpinner />}>
        {children}
      </Suspense>
    </Box>
    {showFooter && <Footer />}
  </Box>
);

// Route configuration
const routeConfig = [
  { path: '/', component: Home, public: true },
  { path: '/about', component: AboutSection, public: true },
  { path: '/coachingcards', component: CoachingCards, public: true },
  { path: '/visacards', component: VisaCardsSection, public: true },
  { path: '/contact', component: ContactUs, public: true },
  { path: '/country', component: CountryGrid, public: true },
  { path: '/signup', component: AuthForm, public: true },
  
  { path: '/visapolicies', component: VisaPolicies, public: true },
  { path: '/visaprocess', component: VisaProcessSteps, public: true },
  { path: '/payment', component: PaymentGateway, public: true },
  { path: '/booking', component: Booking, public: true },

  // Protected routes
  { path: '/cart', component: Cart, protected: true },
  { path: '/dashboard', component: Dashboard, protected: true },
  { path: '/checkout', component: CheckoutPage, protected: true },
  { path: '/apply', component: Apply, protected: true },

  // Admin
  { path: '/admin', component: AdminDashboard, protected: true, adminOnly: true },
];

const Routing = () => {
  return (
    <Routes>
      {routeConfig.map(({ path, component: Component, public: isPublic, protected: isProtected, adminOnly, hideNavbar, hideFooter }) => (
        <Route
          key={path}
          path={path}
          element={
            isPublic ? (
              <Layout showNavbar={hideNavbar !== true} showFooter={hideFooter !== true}>
                <Component />
              </Layout>
            ) : (
              <ProtectedRoute adminRequired={adminOnly}>
                <Layout>
                  <Component />
                </Layout>
              </ProtectedRoute>
            )
          }
        />
      ))}

      {/* Fallback to Home */}
      <Route
        path="*"
        element={
          <Layout>
            <Home />
          </Layout>
        }
      />
    </Routes>
  );
};

export default Routing;
