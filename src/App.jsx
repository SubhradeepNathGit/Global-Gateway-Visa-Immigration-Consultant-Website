import './App.css';
import LoadingAnimation from './Components/Loading';
import { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { hideLoading } from './Redux/Slice/loadingSlice';
import Routing from './Routing/Routing';
import { CartProvider } from './Components/CartProvider';
import CartDrawer from './Components/CartDrawer';

// For react-hot-toast (used in cart or other UI messages)
import { Toaster } from 'react-hot-toast';

// For react-toastify (used for auth, protected routes, etc.)
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

// ✅ notistack for MUI-style snackbars (used for general app messages)
import { SnackbarProvider } from 'notistack';

function App() {
  const dispatch = useDispatch();
  const isLoading = useSelector((state) => state.loading.isLoading);

  // Hide loading screen after 2.5 seconds
  useEffect(() => {
    const timer = setTimeout(() => {
      dispatch(hideLoading());
    }, 2500);
    return () => clearTimeout(timer);
  }, [dispatch]);

  return isLoading ? (
    <LoadingAnimation />
  ) : (
    <SnackbarProvider
      maxSnack={3}
      anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      autoHideDuration={3000}
    >
      <CartProvider> 
        <Routing />

        {/* Global Cart Drawer */}
        <CartDrawer />

        {/* Toast for react-hot-toast (cart/actions) */}
        <Toaster 
          position="top-right"
          toastOptions={{
            duration: 3000,
            style: {
              background: '#363636',
              color: '#fff',
            },
          }}
        />

        {/* Toast for react-toastify (auth, protected routes, etc.) */}
        <ToastContainer position="top-right" autoClose={3000} />
      </CartProvider>
    </SnackbarProvider>
  );
}

export default App;