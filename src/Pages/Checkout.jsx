import React, { useEffect, useState } from 'react';
import {
  Box,
  Typography,
  Grid,
  Paper,
  Avatar,
  Divider,
  Button,
  Container,
  Breadcrumbs,
  Link,
  Stack,
  CircularProgress,
  Card,
  CardContent,
  useTheme,
  useMediaQuery,
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../Supabase/supabaseClient';
import { v4 as uuidv4 } from 'uuid';
import toast from 'react-hot-toast';
import { ShoppingCart, Receipt } from '@mui/icons-material';

const CheckoutPage = () => {
  const [visaCart, setVisaCart] = useState([]);
  const [courseCart, setCourseCart] = useState([]);
  const [loading, setLoading] = useState(true);
  const [userData, setUserData] = useState(null);
  
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  // Charges and rates
  const visaCharges = {
    immigrationHealthSurcharge: 85000,
    tbTest: 3000,
    biometricVfsCharges: 1000
  };

  const gstRates = { cgst: 0.09, sgst: 0.09 };

  // Fetch cart data
  const fetchCartData = async () => {
    try {
      const { data: userData } = await supabase.auth.getUser();
      const userId = userData?.user?.id;
      
      if (!userId) {
        toast.error('Please login to view checkout');
        navigate('/login');
        return;
      }

      const { data: profileData } = await supabase
        .from('users')
        .select('*')
        .eq('id', userId)
        .single();

      setUserData({ ...userData.user, profile: profileData });

      const { data: visaItems } = await supabase
        .from('Visa Cart')
        .select('*')
        .eq('user_id', userId);
      
      const { data: courseItems } = await supabase
        .from('Course Cart')
        .select('*')
        .eq('user_id', userId);

      setVisaCart(visaItems?.map((v) => ({ ...v, quantity: v.quantity ?? 1 })) || []);
      setCourseCart(courseItems?.map((c) => ({ ...c, quantity: c.quantity ?? 1 })) || []);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching cart data:', error);
      toast.error('Error loading cart data');
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCartData();
  }, []);

  // Calculate totals
  const allCartItems = [
    ...visaCart.map((i) => ({ ...i, type: 'visa', displayName: i.name })),
    ...courseCart.map((i) => ({ ...i, type: 'course', displayName: i.course_name })),
  ];

  const subtotal = allCartItems.reduce((acc, item) => {
    const price = item.type === 'visa' ? item.price : parseInt(item.price || '0');
    return acc + price * (item.quantity || 1);
  }, 0);

  const hasVisa = visaCart.length > 0;
  const hasCourse = courseCart.length > 0;

  // Calculate visa-specific charges
  const visaSubtotal = visaCart.reduce((acc, item) => {
    return acc + item.price * (item.quantity || 1);
  }, 0);

  // Calculate course-specific charges
  const courseSubtotal = courseCart.reduce((acc, item) => {
    const price = parseInt(item.price || '0');
    return acc + price * (item.quantity || 1);
  }, 0);

  let additionalCharges = 0;
  let chargeBreakdown = [];

  if (hasVisa) {
    additionalCharges += visaCharges.immigrationHealthSurcharge + visaCharges.tbTest + visaCharges.biometricVfsCharges;
    chargeBreakdown.push(
      { label: 'Immigration Health Surcharge', amount: visaCharges.immigrationHealthSurcharge },
      { label: 'TB Test', amount: visaCharges.tbTest },
      { label: 'Biometric + VFS Charges', amount: visaCharges.biometricVfsCharges }
    );
  }

  if (hasCourse) {
    const cgstAmount = courseSubtotal * gstRates.cgst;
    const sgstAmount = courseSubtotal * gstRates.sgst;
    
    additionalCharges += cgstAmount + sgstAmount;
    chargeBreakdown.push(
      { label: 'CGST (Central GST) 9%', amount: cgstAmount },
      { label: 'SGST (State GST) 9%', amount: sgstAmount }
    );
  }

  const orderTotal = subtotal + additionalCharges;
  const totalItems = allCartItems.reduce((sum, item) => sum + item.quantity, 0);

  // Proceed to payment
  const handleProceedToPayment = () => {
    if (allCartItems.length === 0) {
      toast.error('Your cart is empty!');
      return;
    }

    if (!userData) {
      toast.error('Please login to continue');
      navigate('/login');
      return;
    }

    // Pass all necessary data to payment gateway
    const paymentData = {
      userData,
      cartItems: allCartItems,
      visaCart,
      courseCart,
      subtotal,
      visaSubtotal,
      courseSubtotal,
      additionalCharges,
      chargeBreakdown,
      orderTotal,
      totalItems,
      hasVisa,
      hasCourse,
      bookingId: uuidv4(),
    };

    navigate('/payment', { state: paymentData });
  };

  if (loading) {
    return (
      <Box sx={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        minHeight: '60vh', 
        flexDirection: 'column', 
        gap: 2,
        px: { xs: 2, sm: 3, md: 4 }
      }}>
        <CircularProgress size={60} sx={{ color: '#ff5252' }} />
        <Typography variant="h6" color="text.secondary" textAlign="center">
          Loading checkout...
        </Typography>
      </Box>
    );
  }

  return (
    <>
      {/* Banner */}
      <Box sx={{ 
        height: { xs: 200, sm: 250, md: 300 }, 
        backgroundImage: 'url(/PageBanner.jpg)', 
        backgroundSize: 'cover', 
        backgroundPosition: 'center', 
        display: 'flex', 
        alignItems: 'center', 
        color: '#fff', 
        position: 'relative' 
      }}>
        <Box sx={{ 
          position: 'absolute', 
          width: '100%', 
          height: '100%', 
          bgcolor: 'rgba(0,0,0,0.6)' 
        }} />
        <Box sx={{ 
          position: 'relative', 
          zIndex: 1, 
          px: { xs: 2, sm: 4, md: 6, lg: 10 }, 
          width: '100%' 
        }}>
          <Typography 
            variant={isMobile ? "h3" : "h2"} 
            fontWeight="bold" 
            sx={{ mb: 2 }}
          >
            Checkout
          </Typography>
          <Breadcrumbs 
            sx={{ color: '#FF5252' }} 
            separator="›"
            fontSize={isMobile ? "small" : "medium"}
          >
            <Link 
              underline="hover" 
              href="/" 
              sx={{ color: '#FF5252', '&:hover': { color: '#fff' } }}
            >
              Home
            </Link>
            <Link 
              underline="hover" 
              href="/cart" 
              sx={{ color: '#FF5252', '&:hover': { color: '#fff' } }}
            >
              Cart
            </Link>
            <Typography sx={{ color: '#FF5252' }}>Checkout</Typography>
          </Breadcrumbs>
        </Box>
      </Box>

      {/* Main Content */}
      <Container 
        maxWidth="xl" 
        sx={{ 
          py: { xs: 3, sm: 4, md: 5 },
          px: { xs: 2, sm: 3, md: 4 }
        }}
      >
        {allCartItems.length === 0 ? (
          <Box sx={{ 
            display: 'flex', 
            justifyContent: 'center', 
            mx: 'auto',
            maxWidth: '600px'
          }}>
            <Paper elevation={3} sx={{ 
              p: { xs: 4, sm: 6 }, 
              textAlign: 'center', 
              borderRadius: 2,
              width: '100%'
            }}>
              <ShoppingCart sx={{ 
                fontSize: { xs: 48, sm: 64 }, 
                color: 'text.secondary', 
                mb: 2 
              }} />
              <Typography 
                variant={isMobile ? "h5" : "h4"} 
                fontWeight="bold" 
                mb={2}
              >
                Your Cart is Empty
              </Typography>
              <Typography 
                variant="body1" 
                color="text.secondary" 
                mb={3}
                sx={{ px: { xs: 1, sm: 2 } }}
              >
                Add some items to your cart before proceeding to checkout.
              </Typography>
              <Button 
                variant="contained" 
                onClick={() => navigate('/')} 
                sx={{ 
                  backgroundColor: '#ff5252', 
                  px: 4,
                  width: { xs: '100%', sm: 'auto' }
                }}
              >
                Continue 
              </Button>
            </Paper>
          </Box>
        ) : (
          <Grid container spacing={{ xs: 2, sm: 3, md: 4 }} justifyContent="center">
            {/* Order Summary */}
            <Grid item xs={12} lg={8}>
              <Paper elevation={3} sx={{ 
                p: { xs: 2, sm: 3 }, 
                borderRadius: 2 ,
                width:'400px'
              }}>
                <Typography 
                  variant={isMobile ? "h6" : "h5"} 
                  fontWeight="bold" 
                  mb={3} 
                  sx={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    gap: 1,
                    flexWrap: 'wrap'
                  }}
                >
                  <Receipt /> 
                  <Box component="span">
                    Order Summary ({totalItems} item{totalItems > 1 ? 's' : ''})
                  </Box>
                </Typography>
                
                <Stack spacing={2}>
                  {allCartItems.map((item) => {
                    const price = item.type === 'visa' ? item.price : parseInt(item.price || '0');
                    const itemTotal = price * item.quantity;
                    
                    return (
                      <Card key={item.id} variant="outlined" sx={{ borderRadius: 2 }}>
                        <CardContent sx={{ p: { xs: 2, sm: 3 } }}>
                          <Box sx={{ 
                            display: 'flex', 
                            alignItems: { xs: 'flex-start', sm: 'center' },
                            flexDirection: { xs: 'column', sm: 'row' },
                            gap: 2 
                          }}>
                            <Avatar 
                              src={item.image_url || item.img_url} 
                              variant="rounded" 
                              sx={{ 
                                width: { xs: 60, sm: 80 }, 
                                height: { xs: 60, sm: 80 },
                                alignSelf: { xs: 'center', sm: 'flex-start' }
                              }} 
                            />
                            <Box sx={{ flex: 1, width: '100%' }}>
                              <Typography 
                                variant="subtitle1" 
                                fontWeight="bold" 
                                sx={{ mb: 1 }}
                                textAlign={{ xs: 'center', sm: 'left' }}
                              >
                                {item.type === 'visa' ? 'Visa Service' : 'Course'}
                              </Typography>
                              <Typography 
                                variant="body2" 
                                color="text.secondary" 
                                sx={{ mb: 1 }}
                                textAlign={{ xs: 'center', sm: 'left' }}
                              >
                                {item.displayName}
                              </Typography>
                              <Box sx={{ 
                                display: 'flex', 
                                justifyContent: 'space-between', 
                                alignItems: 'center',
                                flexDirection: { xs: 'column', sm: 'row' },
                                gap: { xs: 1, sm: 0 }
                              }}>
                                <Typography variant="body2" color="text.secondary">
                                  Quantity: {item.quantity}
                                </Typography>
                                <Typography 
                                  variant="body2" 
                                  fontWeight="medium"
                                  textAlign={{ xs: 'center', sm: 'right' }}
                                >
                                  ₹{price.toLocaleString()} × {item.quantity} = ₹{itemTotal.toLocaleString()}
                                </Typography>
                              </Box>
                            </Box>
                          </Box>
                        </CardContent>
                      </Card>
                    );
                  })}
                </Stack>
              </Paper>
            </Grid>

            {/* Payment Summary */}
            <Grid item xs={12} lg={4}>
              <Paper elevation={3} sx={{ 
                p: { xs: 2, sm: 3 }, 
                borderRadius: 2, 
                position: { lg: 'sticky' }, 
                top: 20,
                height: 'fit-content',
                width: "600px"
              }}>
                <Typography 
                  variant={isMobile ? "h6" : "h5"} 
                  fontWeight="bold" 
                  mb={3}
                >
                  Payment Summary
                </Typography>
                
                <Stack spacing={1} mb={2}>
                  <Box display="flex" justifyContent="space-between" alignItems="center">
                    <Typography variant="body1">Subtotal</Typography>
                    <Typography variant="body1" fontWeight="medium">
                      ₹{subtotal.toLocaleString()}
                    </Typography>
                  </Box>
                  
                  {chargeBreakdown.map((charge, index) => (
                    <Box key={index} display="flex" justifyContent="space-between" alignItems="center">
                      <Typography 
                        variant="body2" 
                        color="text.secondary"
                        sx={{ 
                          fontSize: { xs: '0.75rem', sm: '0.875rem' },
                          lineHeight: 1.2
                        }}
                      >
                        {charge.label}
                      </Typography>
                      <Typography variant="body2" fontWeight="medium">
                        ₹{Math.round(charge.amount).toLocaleString()}
                      </Typography>
                    </Box>
                  ))}
                </Stack>
                
                <Divider sx={{ my: 2 }} />
                
                <Box display="flex" justifyContent="space-between" mb={3} alignItems="center">
                  <Typography 
                    variant={isMobile ? "subtitle1" : "h6"} 
                    fontWeight="bold"
                  >
                    Total Amount
                  </Typography>
                  <Typography 
                    variant={isMobile ? "h6" : "h6"} 
                    fontWeight="bold" 
                    color="success.main"
                  >
                    ₹{orderTotal.toLocaleString()}
                  </Typography>
                </Box>
                
                <Button 
                  variant="contained" 
                  fullWidth 
                  size="large" 
                  onClick={handleProceedToPayment} 
                  sx={{ 
                    backgroundColor: '#ff5252', 
                    py: { xs: 1.2, sm: 1.5 }, 
                    fontWeight: 'bold',
                    fontSize: { xs: '0.9rem', sm: '1rem' },
                    '&:hover': {
                      backgroundColor: '#e53935'
                    }
                  }}
                >
                  Proceed to Payment
                </Button>
                
                <Typography 
                  variant="caption" 
                  color="text.secondary" 
                  sx={{ 
                    mt: 2, 
                    display: 'block', 
                    textAlign: 'center',
                    fontSize: { xs: '0.7rem', sm: '0.75rem' }
                  }}
                >
                  Secure payment processing
                </Typography>
              </Paper>
            </Grid>
          </Grid>
        )}
      </Container>
    </>
  );
};

export default CheckoutPage;