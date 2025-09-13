import React, { useState, useEffect } from "react";
import {
  Accordion, AccordionSummary, AccordionDetails,
  Box, Typography, TextField, Button, FormControl,
  RadioGroup, Radio, FormControlLabel, Paper, Divider, Grid,
  Container, Breadcrumbs, Link, CircularProgress, Stack,
  Card, CardContent, Alert, Avatar
} from "@mui/material";
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { Payment, Lock, CreditCard, ShoppingCart, AccountBalance } from '@mui/icons-material';
import { useLocation, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

const PaymentGateway = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const paymentData = location.state;

  const [coupon, setCoupon] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("card");
  const [isCouponApplied, setIsCouponApplied] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  const [billingDetails, setBillingDetails] = useState({
    firstName: '',
    lastName: '',
    age: '',
    contact: '',
    address: '',
    pinCode: '',
    email: '',
    phone: ''
  });

  const [cardDetails, setCardDetails] = useState({
    cardHolder: '',
    cardNumber: '',
    cvv: '',
    expiryDate: ''
  });

  const [upiDetails, setUpiDetails] = useState({
    upiId: '',
    upiProvider: 'gpay'
  });

  // Redirect if no payment data
  useEffect(() => {
    if (!paymentData) {
      toast.error('No payment data found. Please go through checkout.');
      navigate('/cart');
    }
  }, [paymentData, navigate]);

  // Pre-fill billing details from user data if available
  useEffect(() => {
    if (paymentData?.userData?.profile) {
      const profile = paymentData.userData.profile;
      setBillingDetails(prev => ({
        ...prev,
        firstName: profile.first_name || '',
        lastName: profile.last_name || '',
        email: paymentData.userData.email || '',
        contact: profile.phone_number || '',
        phone: profile.phone_number || '',
        address: profile.address || '',
        pinCode: profile.pin_code || ''
      }));
    }
  }, [paymentData]);

  if (!paymentData) {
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
          Redirecting...
        </Typography>
      </Box>
    );
  }

  // Calculate totals with GST
  const discountAmount = isCouponApplied ? paymentData.subtotal * 0.1 : 0;
  const gstAmount = Math.round(paymentData.subtotal * 0.18);
  const totalWithCharges = paymentData.subtotal + gstAmount + (paymentData.additionalCharges || 0);
  const finalTotal = totalWithCharges - discountAmount;

  const handleInputChange = (field, value) => {
    setBillingDetails(prev => ({
      ...prev,
      [field]: value,
      // Keep phone and contact in sync
      ...(field === 'contact' && { phone: value }),
      ...(field === 'phone' && { contact: value })
    }));
  };

  const handleCardInputChange = (field, value) => {
    let formattedValue = value;
    
    // Format card number with spaces
    if (field === 'cardNumber') {
      formattedValue = value.replace(/\s/g, '').replace(/(.{4})/g, '$1 ').trim();
      if (formattedValue.length > 19) formattedValue = formattedValue.substring(0, 19);
    }
    
    // Format CVV - numbers only
    if (field === 'cvv') {
      formattedValue = value.replace(/\D/g, '');
      if (formattedValue.length > 4) formattedValue = formattedValue.substring(0, 4);
    }

    setCardDetails(prev => ({
      ...prev,
      [field]: formattedValue
    }));
  };

  const handleUpiInputChange = (field, value) => {
    setUpiDetails(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const showMessage = (type, text) => {
    setMessage({ type, text });
    setTimeout(() => setMessage({ type: '', text: '' }), 5000);
  };

  const handleApplyCoupon = () => {
    const entered = coupon.trim().toUpperCase();
    if (entered === "GLOBAL108") {
      if (!isCouponApplied) {
        setIsCouponApplied(true);
        showMessage('success', "Coupon applied! 10% discount added.");
      } else {
        showMessage('info', "Coupon already applied!");
      }
    } else if (entered === "") {
      showMessage('error', "Please enter a coupon code.");
    } else {
      setIsCouponApplied(false);
      showMessage('error', "Invalid coupon code. Try: GLOBAL108");
    }
  };

  const validateBillingDetails = () => {
    const required = [
      { field: 'firstName', label: 'First Name' },
      { field: 'lastName', label: 'Last Name' },
      { field: 'email', label: 'Email Address' }
    ];
    
    for (let { field, label } of required) {
      const value = billingDetails[field];
      if (!value || (typeof value === 'string' && !value.trim())) {
        showMessage('error', `Please fill in ${label}`);
        return false;
      }
    }
    
    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(billingDetails.email.trim())) {
      showMessage('error', 'Please enter a valid email address');
      return false;
    }

    // Phone validation (if provided)
    if (billingDetails.contact && billingDetails.contact.trim()) {
      const phoneRegex = /^[6-9][0-9]{9}$/;
      const cleanPhone = String(billingDetails.contact).replace(/\D/g, '');
      if (!phoneRegex.test(cleanPhone)) {
        showMessage('error', 'Please enter a valid 10-digit Indian phone number');
        return false;
      }
    }

    return true;
  };

  const validateCardDetails = () => {
    if (paymentMethod !== 'card') return true;

    const requiredFields = [
      { field: 'cardHolder', label: 'Card Holder Name' },
      { field: 'cardNumber', label: 'Card Number' },
      { field: 'cvv', label: 'CVV' },
      { field: 'expiryDate', label: 'Expiry Date' }
    ];
    
    for (let { field, label } of requiredFields) {
      if (!cardDetails[field] || !String(cardDetails[field]).trim()) {
        showMessage('error', `Please enter ${label}`);
        return false;
      }
    }

    // Validate card number (remove spaces and check length)
    const cleanCardNumber = cardDetails.cardNumber.replace(/\s/g, '');
    if (cleanCardNumber.length < 13 || cleanCardNumber.length > 19) {
      showMessage('error', 'Please enter a valid card number');
      return false;
    }

    // Validate CVV
    if (cardDetails.cvv.length < 3 || cardDetails.cvv.length > 4) {
      showMessage('error', 'Please enter a valid CVV (3-4 digits)');
      return false;
    }

    // Validate expiry date is in future
    const today = new Date();
    const expiry = new Date(cardDetails.expiryDate);
    if (expiry <= today) {
      showMessage('error', 'Card expiry date must be in the future');
      return false;
    }

    return true;
  };

  const validateUpiDetails = () => {
    if (paymentMethod !== 'upi') return true;

    if (!upiDetails.upiId || !upiDetails.upiId.trim()) {
      showMessage('error', 'Please enter UPI ID');
      return false;
    }

    // UPI ID validation
    const upiRegex = /^[a-zA-Z0-9.\-_]{2,256}@[a-zA-Z]{2,64}$/;
    if (!upiRegex.test(upiDetails.upiId.trim())) {
      showMessage('error', 'Please enter a valid UPI ID (e.g., user@paytm)');
      return false;
    }

    return true;
  };

  const handleCheckout = async () => {
    if (!validateBillingDetails() || !validateCardDetails() || !validateUpiDetails()) {
      return;
    }

    setProcessing(true);

    try {
      // Simulate payment processing
      await new Promise(resolve => setTimeout(resolve, 2000));

      const orderSummary = {
        orderId: `ORD-${Date.now()}`,
        bookingId: paymentData.bookingId || `BKG-${Date.now()}`,
        items: paymentData.cartItems.map(item => ({
          ...item,
          displayName: item.displayName || item.name || item.course_name || 'Service',
          type: item.type || (item.course_name ? 'course' : 'visa'),
          quantity: item.quantity || 1,
          price: item.type === 'visa' ? item.price : parseInt(item.price || '0')
        })),
        subtotal: paymentData.subtotal,
        additionalCharges: paymentData.additionalCharges || 0,
        gstAmount: gstAmount,
        discount: discountAmount,
        total: finalTotal,
        paymentMethod,
        billingDetails: {
          ...billingDetails,
          phone: billingDetails.contact || billingDetails.phone // Ensure phone is available
        },
        paymentDetails: paymentMethod === 'card' ? cardDetails : paymentMethod === 'upi' ? upiDetails : {},
        userData: paymentData.userData || {},
        timestamp: new Date().toISOString(),
        couponApplied: isCouponApplied ? 'GLOBAL108' : null,
        chargeBreakdown: paymentData.chargeBreakdown || [],
        paymentStatus: paymentMethod === 'cod' ? 'PENDING' : 'PAID'
      };

      console.log('Order processed:', orderSummary);
      
      const successMessage = paymentMethod === 'upi' 
        ? "UPI Payment successful! Transaction confirmed. Redirecting to booking confirmation..." 
        : paymentMethod === 'card'
        ? "Card Payment successful! Redirecting to booking confirmation..."
        : "Payment details saved! Redirecting to booking confirmation...";
      
      showMessage('success', successMessage);
      
      // Clear cart from localStorage
      try {
        localStorage.removeItem('cart');
        localStorage.removeItem('cartItems');
        localStorage.removeItem('cartCount');
        localStorage.removeItem('selectedItems');
      } catch (error) {
        console.warn('Could not clear cart from localStorage:', error);
      }
      
      // Navigate to booking page with order data
      setTimeout(() => {
        navigate('/booking', { 
          state: orderSummary
        });
      }, 2000);

    } catch (error) {
      console.error('Payment error:', error);
      showMessage('error', 'Payment failed. Please try again.');
    } finally {
      setProcessing(false);
    }
  };

  const paymentLogos = [
    { src: "https://upload.wikimedia.org/wikipedia/commons/0/04/Visa.svg", alt: "Visa" },
    { src: "https://upload.wikimedia.org/wikipedia/commons/2/2a/Mastercard-logo.svg", alt: "MasterCard" },
    { src: "https://upload.wikimedia.org/wikipedia/commons/b/b5/PayPal.svg", alt: "PayPal" },
  ];

  const upiLogos = [
    { src: "https://upload.wikimedia.org/wikipedia/commons/c/cb/Google_Pay_Logo_%282020%29.svg", alt: "Google Pay", provider: "gpay" },
    { src: "https://upload.wikimedia.org/wikipedia/commons/0/09/PhonePe_Logo.svg", alt: "PhonePe", provider: "phonepe" },
    { src: "https://upload.wikimedia.org/wikipedia/commons/2/24/Paytm_Logo_%28standalone%29.svg", alt: "Paytm", provider: "paytm" },
    { src: "https://upload.wikimedia.org/wikipedia/commons/f/fa/Amazon_Pay_logo.svg", alt: "Amazon Pay", provider: "amazonpay" },
    { src: "https://upload.wikimedia.org/wikipedia/commons/8/89/Razorpay_logo.svg", alt: "Razorpay", provider: "razorpay" },
    { src: "https://upload.wikimedia.org/wikipedia/commons/e/e1/UPI-Logo-vector.svg", alt: "UPI", provider: "upi" }
  ];

  return (
    <>
      {/* Top Banner */}
            <Box
              sx={{
                height: '300px',
                backgroundImage: 'url(/PageBanner.jpg)',
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                display: 'flex',
                alignItems: 'center',
                color: '#fff',
                position: 'relative',
              }}
            >
              <Box
                sx={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  width: '100%',
                  height: '100%',
                  bgcolor: 'rgba(0, 0, 0, 0.7)',
                }}
              />
              <Box
                sx={{
                  position: 'relative',
                  zIndex: 1,
                  width: '100%',
                  px: { xs: 2, md: 10 },
                }}
              >
                <Typography variant="h3" fontWeight="bold">
                  Payment Gateway
                </Typography>
                <Breadcrumbs sx={{ color: '#FF5252', mt: 1 }} separator="›">
                  <Link underline="hover" href="/" sx={{ color: '#FF5252', '&:hover': { color: '#fff' } }}>
                    Home
                  </Link>
                  <Typography sx={{ color: '#FF5252' }}>Payment</Typography>
                </Breadcrumbs>
              </Box>
            </Box>

      <Container maxWidth="xl" sx={{ py: { xs: 3, sm: 4 }, px: { xs: 2, sm: 3, md: 4 } }}>
        {/* Message Display */}
        {message.text && (
          <Alert 
            severity={message.type} 
            sx={{ mb: 3 }}
            onClose={() => setMessage({ type: '', text: '' })}
          >
            {message.text}
          </Alert>
        )}

        <Grid container spacing={{ xs: 2, sm: 3, md: 4 }} justifyContent="center">
          {/* Payment Form */}
          <Grid item xs={12} lg={8}>
            <Paper elevation={3} sx={{ p: { xs: 2, sm: 3 }, borderRadius: 2 }}>
              <Typography 
                variant="h5" 
                fontWeight="bold" 
                mb={3} 
                sx={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  gap: 1,
                  flexWrap: 'wrap',
                  fontSize: { xs: '1.25rem', sm: '1.5rem' }
                }}
              >
                <Payment /> Payment Details
              </Typography>

              {/* Coupon Section */}
              <Accordion sx={{ mb: 3 }}>
                <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                  <Typography sx={{ fontSize: { xs: '0.9rem', sm: '1rem' } }}>
                    Have a Coupon? Click Here To Enter Your Code.
                  </Typography>
                </AccordionSummary>
                <AccordionDetails>
                  <Box sx={{ 
                    display: "flex", 
                    gap: 2, 
                    flexDirection: { xs: 'column', sm: 'row' } 
                  }}>
                    <TextField
                      fullWidth
                      placeholder="Enter coupon code (Try: GLOBAL108)"
                      size="small"
                      value={coupon}
                      onChange={(e) => setCoupon(e.target.value.toUpperCase())}
                      disabled={processing}
                    />
                    <Button
                      variant="contained"
                      sx={{ 
                        bgcolor: '#ff5252', 
                        minWidth: { xs: '100%', sm: 120 },
                        '&:hover': { bgcolor: '#e53935' }
                      }}
                      onClick={handleApplyCoupon}
                      disabled={processing}
                    >
                      {isCouponApplied ? 'Applied' : 'Apply'}
                    </Button>
                  </Box>
                  {isCouponApplied && (
                    <Typography sx={{ 
                      mt: 1, 
                      color: 'green', 
                      fontWeight: 'medium',
                      fontSize: { xs: '0.85rem', sm: '0.95rem' }
                    }}>
                      ✓ Coupon "GLOBAL108" applied! You saved ₹{discountAmount.toLocaleString('en-IN')}
                    </Typography>
                  )}
                </AccordionDetails>
              </Accordion>

              {/* Billing Address */}
              <Accordion sx={{ mb: 3 }}>
                <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                  <Typography sx={{ fontSize: { xs: '0.9rem', sm: '1rem' } }}>
                    Billing Address *
                  </Typography>
                </AccordionSummary>
                <AccordionDetails>
                  <Grid container spacing={2}>
                    <Grid item xs={12} sm={6}>
                      <TextField 
                        fullWidth 
                        label="First Name" 
                        required
                        size="small"
                        value={billingDetails.firstName}
                        onChange={(e) => handleInputChange('firstName', e.target.value)}
                        disabled={processing}
                        error={!billingDetails.firstName.trim() && message.type === 'error'}
                      />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <TextField 
                        fullWidth 
                        label="Last Name" 
                        required
                        size="small"
                        value={billingDetails.lastName}
                        onChange={(e) => handleInputChange('lastName', e.target.value)}
                        disabled={processing}
                        error={!billingDetails.lastName.trim() && message.type === 'error'}
                      />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <TextField 
                        fullWidth 
                        label="Age" 
                        type="number"
                        size="small"
                        value={billingDetails.age}
                        onChange={(e) => handleInputChange('age', e.target.value)}
                        disabled={processing}
                        inputProps={{ min: 1, max: 120 }}
                      />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <TextField 
                        fullWidth 
                        label="Contact Number" 
                        size="small"
                        value={billingDetails.contact}
                        onChange={(e) => handleInputChange('contact', e.target.value)}
                        disabled={processing}
                        placeholder="10-digit mobile number"
                      />
                    </Grid>
                    <Grid item xs={12}>
                      <TextField 
                        fullWidth 
                        label="Address" 
                        multiline
                        rows={1}
                        size="small"
                        value={billingDetails.address}
                        onChange={(e) => handleInputChange('address', e.target.value)}
                        disabled={processing}
                      />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <TextField 
                        fullWidth 
                        label="Pin Code" 
                        size="small"
                        value={billingDetails.pinCode}
                        onChange={(e) => handleInputChange('pinCode', e.target.value)}
                        disabled={processing}
                      />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <TextField 
                        fullWidth 
                        label="Email Address" 
                        type="email"
                        required
                        size="small"
                        value={billingDetails.email}
                        onChange={(e) => handleInputChange('email', e.target.value)}
                        disabled={processing}
                        error={!billingDetails.email.trim() && message.type === 'error'}
                      />
                    </Grid>
                  </Grid>
                </AccordionDetails>
              </Accordion>

              {/* Payment Method */}
              <Accordion defaultExpanded sx={{ mb: 3 }}>
                <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                  <Typography sx={{ fontSize: { xs: '0.9rem', sm: '1rem' } }}>
                    Payment Method *
                  </Typography>
                </AccordionSummary>
                <AccordionDetails>
                  <FormControl component="fieldset" sx={{ mb: 2 }}>
                    <RadioGroup
                      value={paymentMethod}
                      onChange={(e) => setPaymentMethod(e.target.value)}
                      row={false}
                      sx={{ flexDirection: { xs: 'column', sm: 'row' } }}
                    >
                      <FormControlLabel 
                        value="card" 
                        control={<Radio />} 
                        label="Payment by Card" 
                        disabled={processing}
                        sx={{ mb: { xs: 1, sm: 0 } }}
                      />
                      <FormControlLabel 
                        value="upi" 
                        control={<Radio />} 
                        label="UPI Payment" 
                        disabled={processing}
                        sx={{ mb: { xs: 1, sm: 0 } }}
                      />
                      <FormControlLabel 
                        value="cod" 
                        control={<Radio />} 
                        label="Pay Later" 
                        disabled={processing}
                      />
                    </RadioGroup>
                  </FormControl>

                  {paymentMethod === "card" && (
                    <Box sx={{ mt: 2 }}>
                      <Typography 
                        variant="subtitle2" 
                        sx={{ 
                          mb: 2, 
                          display: 'flex', 
                          alignItems: 'center', 
                          gap: 1,
                          fontSize: { xs: '0.85rem', sm: '0.95rem' }
                        }}
                      >
                        <CreditCard /> Accepted Payment Methods
                      </Typography>
                      <Box sx={{ 
                        display: "flex", 
                        gap: 2, 
                        mb: 3, 
                        flexWrap: "wrap",
                        justifyContent: { xs: 'center', sm: 'flex-start' }
                      }}>
                        {paymentLogos.map((logo, idx) => (
                          <Box 
                            key={idx} 
                            sx={{ 
                              border: '1px solid #ddd', 
                              borderRadius: 1, 
                              p: 1,
                              minWidth: { xs: 50, sm: 60 },
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center'
                            }}
                          >
                            <Box 
                              component="img" 
                              src={logo.src} 
                              alt={logo.alt} 
                              sx={{ 
                                height: { xs: 20, sm: 30 }, 
                                width: 'auto', 
                                maxWidth: { xs: 50, sm: 60 }
                              }} 
                            />
                          </Box>
                        ))}
                      </Box>
                      <Grid container spacing={2}>
                        <Grid item xs={12} sm={6}>
                          <TextField 
                            fullWidth 
                            label="Card Holder Name" 
                            value={cardDetails.cardHolder}
                            onChange={(e) => handleCardInputChange('cardHolder', e.target.value)}
                            disabled={processing}
                            required
                            size="small"
                          />
                        </Grid>
                        <Grid item xs={12} sm={6}>
                          <TextField 
                            fullWidth 
                            label="Card Number" 
                            value={cardDetails.cardNumber}
                            onChange={(e) => handleCardInputChange('cardNumber', e.target.value)}
                            disabled={processing}
                            required
                            placeholder="1234 5678 9012 3456"
                            size="small"
                          />
                        </Grid>
                        <Grid item xs={12} sm={6}>
                          <TextField 
                            fullWidth 
                            label="CVV" 
                            value={cardDetails.cvv}
                            onChange={(e) => handleCardInputChange('cvv', e.target.value)}
                            disabled={processing}
                            required
                            placeholder="123"
                            size="small"
                          />
                        </Grid>
                        <Grid item xs={12} sm={6}>
                          <TextField
                            fullWidth
                            label="Expire Date"
                            type="date"
                            value={cardDetails.expiryDate}
                            onChange={(e) => handleCardInputChange('expiryDate', e.target.value)}
                            disabled={processing}
                            required
                            InputLabelProps={{ shrink: true }}
                            size="small"
                          />
                        </Grid>
                      </Grid>
                    </Box>
                  )}

                  {paymentMethod === "upi" && (
                    <Box sx={{ mt: 2 }}>
                      <Typography 
                        variant="subtitle2" 
                        sx={{ 
                          mb: 2, 
                          display: 'flex', 
                          alignItems: 'center', 
                          gap: 1,
                          fontSize: { xs: '0.85rem', sm: '0.95rem' }
                        }}
                      >
                        <AccountBalance /> UPI Payment Options
                      </Typography>
                      <Box sx={{ 
                        display: "flex", 
                        gap: 1.5, 
                        mb: 3, 
                        flexWrap: "wrap",
                        justifyContent: { xs: 'center', sm: 'flex-start' }
                      }}>
                        {upiLogos.map((logo, idx) => (
                          <Box 
                            key={idx} 
                            sx={{ 
                              border: upiDetails.upiProvider === logo.provider ? '2px solid #ff5252' : '1px solid #ddd', 
                              borderRadius: 1, 
                              p: 1,
                              minWidth: { xs: 60, sm: 70 },
                              height: { xs: 40, sm: 45 },
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              cursor: 'pointer',
                              backgroundColor: upiDetails.upiProvider === logo.provider ? '#fff3f3' : 'white',
                              '&:hover': {
                                borderColor: '#ff5252',
                                backgroundColor: '#fafafa'
                              }
                            }}
                            onClick={() => handleUpiInputChange('upiProvider', logo.provider)}
                          >
                            <Box 
                              component="img" 
                              src={logo.src} 
                              alt={logo.alt} 
                              sx={{ 
                                height: { xs: 20, sm: 28 }, 
                                width: 'auto', 
                                maxWidth: { xs: 55, sm: 65 }
                              }}
                              onError={(e) => {
                                // Fallback to text if image fails to load
                                e.target.style.display = 'none';
                                const textFallback = e.target.parentNode.querySelector('.text-fallback');
                                if (textFallback) {
                                  textFallback.style.display = 'block';
                                }
                              }}
                            />
                            <Typography 
                              className="text-fallback"
                              variant="caption" 
                              sx={{ 
                                display: 'none', 
                                fontSize: { xs: '0.65rem', sm: '0.7rem' },
                                fontWeight: 'bold',
                                color: '#333',
                                textAlign: 'center'
                              }}
                            >
                              {logo.alt}
                            </Typography>
                          </Box>
                        ))}
                      </Box>
                      <Grid container spacing={2}>
                        <Grid item xs={12} sm={8}>
                          <TextField 
                            fullWidth 
                            label="UPI ID" 
                            value={upiDetails.upiId}
                            onChange={(e) => handleUpiInputChange('upiId', e.target.value)}
                            disabled={processing}
                            required
                            placeholder="yourname@paytm / yourname@gpay"
                            size="small"
                            helperText="Enter your UPI ID (e.g., 9876543210@paytm)"
                          />
                        </Grid>
                        <Grid item xs={12} sm={4}>
                          <TextField
                            fullWidth
                            select
                            label="UPI Provider"
                            value={upiDetails.upiProvider}
                            onChange={(e) => handleUpiInputChange('upiProvider', e.target.value)}
                            disabled={processing}
                            size="small"
                            SelectProps={{
                              native: true,
                            }}
                          >
                            <option value="gpay">Google Pay</option>
                            <option value="phonepe">PhonePe</option>
                            <option value="paytm">Paytm</option>
                            <option value="amazonpay">Amazon Pay</option>
                            <option value="razorpay">Razorpay</option>
                            <option value="upi">UPI</option>
                          </TextField>
                        </Grid>
                      </Grid>
                      
                      <Box sx={{ 
                        mt: 2, 
                        p: { xs: 1.5, sm: 2 }, 
                        bgcolor: '#e3f2fd', 
                        borderRadius: 1,
                        border: '1px solid #2196f3'
                      }}>
                        <Typography 
                          variant="body2" 
                          sx={{ 
                            fontSize: { xs: '0.8rem', sm: '0.875rem' },
                            mb: 1,
                            fontWeight: 'medium'
                          }}
                        >
                          💡 UPI Payment Instructions:
                        </Typography>
                        <Typography 
                          variant="body2" 
                          color="text.secondary"
                          sx={{ fontSize: { xs: '0.75rem', sm: '0.8rem' } }}
                        >
                          1. Enter your UPI ID (linked to your bank account)
                          <br />
                          2. Select your preferred UPI provider
                          <br />
                          3. You'll receive a payment request on your UPI app
                          <br />
                          4. Approve the payment using your UPI PIN
                        </Typography>
                      </Box>
                    </Box>
                  )}

                  {paymentMethod === "cod" && (
                    <Box sx={{ 
                      mt: 2, 
                      p: { xs: 1.5, sm: 2 }, 
                      bgcolor: '#f5f5f5', 
                      borderRadius: 1 
                    }}>
                      <Typography 
                        variant="body2" 
                        color="text.secondary"
                        sx={{ fontSize: { xs: '0.8rem', sm: '0.875rem' } }}
                      >
                        You have selected "Pay Later" option. You can complete the payment after service delivery.
                      </Typography>
                    </Box>
                  )}
                </AccordionDetails>
              </Accordion>

              <Button
                variant="contained"
                fullWidth
                size="large"
                sx={{ 
                  mt: 3, 
                  py: { xs: 1.2, sm: 1.5 }, 
                  bgcolor: '#ff5252', 
                  fontWeight: 'bold',
                  fontSize: { xs: '0.9rem', sm: '1rem' },
                  '&:hover': { bgcolor: '#e53935' }
                }}
                onClick={handleCheckout}
                disabled={processing}
                startIcon={processing ? <CircularProgress size={20} color="inherit" /> : <Lock />}
              >
                {processing ? 'Processing Payment...' : `Pay ₹${finalTotal.toLocaleString('en-IN')}`}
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
                <Lock sx={{ fontSize: 14, mr: 0.5 }} />
                Your payment information is secure and encrypted
              </Typography>
            </Paper>
          </Grid>

          {/* Order Summary */}
          <Grid item xs={12} lg={4}>
            <Paper elevation={3} sx={{ 
              p: { xs: 2, sm: 3 }, 
              borderRadius: 2, 
              position: { lg: 'sticky' }, 
              top: 20,
              height: 'fit-content'
            }}>
              <Typography 
                variant="h6" 
                fontWeight="bold" 
                gutterBottom
                sx={{ fontSize: { xs: '1.1rem', sm: '1.25rem' } }}
              >
                Order Summary
              </Typography>

              {/* Items List */}
              <Stack spacing={2} mb={3}>
                {paymentData.cartItems.map((item, index) => {
                  const price = item.type === 'visa' ? item.price : parseInt(item.price || '0');
                  const itemTotal = price * (item.quantity || 1);
                  
                  return (
                    <Card key={index} variant="outlined" sx={{ borderRadius: 1 }}>
                      <CardContent sx={{ p: { xs: 1.5, sm: 2 } }}>
                        <Box sx={{ 
                          display: 'flex', 
                          alignItems: 'center', 
                          gap: { xs: 1, sm: 2 } 
                        }}>
                          <Avatar 
                            src={item.image_url || item.img_url} 
                            variant="rounded" 
                            sx={{ 
                              width: { xs: 40, sm: 50 }, 
                              height: { xs: 40, sm: 50 } 
                            }} 
                          />
                          <Box sx={{ flex: 1, minWidth: 0 }}>
                            <Typography 
                              variant="subtitle2" 
                              fontWeight="bold" 
                              sx={{ 
                                mb: 0.5,
                                fontSize: { xs: '0.8rem', sm: '0.875rem' }
                              }}
                            >
                              {item.displayName || item.name || item.course_name}
                            </Typography>
                            <Typography 
                              variant="body2" 
                              color="text.secondary" 
                              sx={{ 
                                mb: 0.5,
                                fontSize: { xs: '0.7rem', sm: '0.75rem' }
                              }}
                            >
                              {item.type === 'visa' ? 'Visa Service' : 'Course'} × {item.quantity || 1}
                            </Typography>
                            <Typography 
                              variant="body2" 
                              fontWeight="medium"
                              sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}
                            >
                              ₹{itemTotal.toLocaleString('en-IN')}
                            </Typography>
                          </Box>
                        </Box>
                      </CardContent>
                    </Card>
                  );
                })}
              </Stack>

              <Divider sx={{ my: 2 }} />

              {/* Price Breakdown */}
              <Stack spacing={1} mb={2}>
                <Box sx={{ display: "flex", justifyContent: "space-between" }}>
                  <Typography 
                    variant="body2"
                    sx={{ fontSize: { xs: '0.8rem', sm: '0.875rem' } }}
                  >
                    Subtotal
                  </Typography>
                  <Typography 
                    variant="body2"
                    sx={{ fontSize: { xs: '0.8rem', sm: '0.875rem' } }}
                  >
                    ₹{paymentData.subtotal.toLocaleString('en-IN')}
                  </Typography>
                </Box>
                
                {(paymentData.additionalCharges || 0) > 0 && (
                  <Box sx={{ display: "flex", justifyContent: "space-between" }}>
                    <Typography 
                      variant="body2" 
                      color="text.secondary"
                      sx={{ 
                        fontSize: { xs: '0.7rem', sm: '0.75rem' },
                        lineHeight: 1.2
                      }}
                    >
                      Processing Charges
                    </Typography>
                    <Typography 
                      variant="body2"
                      sx={{ fontSize: { xs: '0.7rem', sm: '0.75rem' } }}
                    >
                      ₹{(paymentData.additionalCharges || 0).toLocaleString('en-IN')}
                    </Typography>
                  </Box>
                )}

                <Box sx={{ display: "flex", justifyContent: "space-between" }}>
                  <Typography 
                    variant="body2" 
                    color="text.secondary"
                    sx={{ 
                      fontSize: { xs: '0.7rem', sm: '0.75rem' },
                      lineHeight: 1.2
                    }}
                  >
                    GST (18%)
                  </Typography>
                  <Typography 
                    variant="body2"
                    sx={{ fontSize: { xs: '0.7rem', sm: '0.75rem' } }}
                  >
                    ₹{gstAmount.toLocaleString('en-IN')}
                  </Typography>
                </Box>

                {isCouponApplied && (
                  <Box sx={{ display: "flex", justifyContent: "space-between", color: 'green' }}>
                    <Typography 
                      variant="body2" 
                      fontWeight="medium"
                      sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}
                    >
                      Discount (GLOBAL108)
                    </Typography>
                    <Typography 
                      variant="body2" 
                      fontWeight="medium"
                      sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}
                    >
                      -₹{discountAmount.toLocaleString('en-IN')}
                    </Typography>
                  </Box>
                )}
              </Stack>
              
              <Divider sx={{ my: 2 }} />
              
              <Box sx={{ 
                display: "flex", 
                justifyContent: "space-between", 
                fontWeight: "bold", 
                mb: 2 
              }}>
                <Typography 
                  variant="h6"
                  sx={{ fontSize: { xs: '1.1rem', sm: '1.25rem' } }}
                >
                  Total Amount
                </Typography>
                <Typography 
                  variant="h6" 
                  color="success.main"
                  sx={{ fontSize: { xs: '1.1rem', sm: '1.25rem' } }}
                >
                  ₹{finalTotal.toLocaleString('en-IN')}
                </Typography>
              </Box>

              {isCouponApplied && (
                <Typography 
                  variant="body2" 
                  color="green" 
                  textAlign="center"
                  sx={{ 
                    mb: 2, 
                    p: 1, 
                    bgcolor: '#e8f5e8', 
                    borderRadius: 1,
                    fontSize: { xs: '0.75rem', sm: '0.875rem' }
                  }}
                >
                  🎉 You saved ₹{discountAmount.toLocaleString('en-IN')} with coupon!
                </Typography>
              )}

              {/* Payment Summary */}
              <Box sx={{ 
                p: 2, 
                bgcolor: '#f8f9fa', 
                borderRadius: 1, 
                border: '1px solid #e0e0e0' ,
                width: "500px"
              }}>
                <Typography 
                  variant="subtitle2" 
                  fontWeight="bold" 
                  mb={1}
                  sx={{ fontSize: { xs: '0.8rem', sm: '0.875rem' } }}
                >
                  Payment Summary:
                </Typography>
                <Typography 
                  variant="body2"
                  sx={{ 
                    fontSize: { xs: '0.7rem', sm: '0.75rem' },
                    mb: 0.5
                  }}
                >
                  Method: {paymentMethod === 'card' ? 'Card Payment' : paymentMethod === 'upi' ? 'UPI Payment' : 'Pay Later'}
                </Typography>
                <Typography 
                  variant="body2"
                  sx={{ 
                    fontSize: { xs: '0.7rem', sm: '0.75rem' },
                    mb: 0.5
                  }}
                >
                  Items: {paymentData.cartItems.length} item(s)
                </Typography>
                <Typography 
                  variant="body2"
                  sx={{ 
                    fontSize: { xs: '0.7rem', sm: '0.75rem' },
                    color: paymentMethod === 'cod' ? 'warning.main' : 'success.main',
                    fontWeight: 'medium'
                  }}
                >
                  Status: {paymentMethod === 'cod' ? 'Pay on Service' : 'Ready to Pay'}
                </Typography>
              </Box>

              <Typography 
                variant="caption" 
                color="text.secondary" 
                textAlign="center" 
                sx={{ 
                  display: 'block',
                  mt: 2,
                  fontSize: { xs: '0.65rem', sm: '0.7rem' }
                }}
              >
                Secure payment processing • All prices include applicable taxes
              </Typography>
            </Paper>
          </Grid>
        </Grid>
      </Container>
    </>
  );
};

export default PaymentGateway;