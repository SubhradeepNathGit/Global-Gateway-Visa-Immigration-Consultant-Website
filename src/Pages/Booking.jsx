import React from 'react';
import {
  Box,
  Typography,
  Grid,
  Paper,
  Button,
  Container,
  Stack,
  useTheme,
  useMediaQuery,
  Card,
  CardContent,
  Divider,
} from '@mui/material';
import { useLocation, useNavigate } from 'react-router-dom';
import { CheckCircle, Download, Print, Home } from '@mui/icons-material';
import toast from 'react-hot-toast';
import { v4 as uuidv4 } from 'uuid';
import { supabase } from '../Supabase/supabaseClient';
import { useCart } from '../Components/CartProvider'; // ✅ ADD: Import cart context

const Booking = () => {
  const { state } = useLocation();
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  
  // ✅ ADD: Use cart context
  const { clearAllCartData } = useCart();

  // ✅ IMPROVED: Clear cart after booking confirmation using context
  React.useEffect(() => {
    const clearCartDataWithContext = async () => {
      try {
        // ✅ Use cart context's clearAllCartData function
        // This will update both database AND context state in real-time
        await clearAllCartData();
        
        console.log('Cart cleared successfully using context');
      } catch (error) {
        console.warn('Error clearing cart:', error);
        
        // ✅ FALLBACK: If context method fails, use direct approach
        try {
          // Clear localStorage
          localStorage.removeItem('cart');
          localStorage.removeItem('cartItems');
          localStorage.removeItem('cartCount');
          localStorage.removeItem('selectedItems');

          // Clear Supabase cart data
          const { data: userData } = await supabase.auth.getUser();
          const userId = userData?.user?.id;
          
          if (userId) {
            // Clear visa cart
            const { error: visaError } = await supabase
              .from('Visa Cart')
              .delete()
              .eq('user_id', userId);

            // Clear course cart
            const { error: courseError } = await supabase
              .from('Course Cart')
              .delete()
              .eq('user_id', userId);

            if (visaError || courseError) {
              console.warn('Error clearing cart from database:', visaError || courseError);
            } else {
              console.log('Cart cleared successfully from database (fallback)');
            }
          }
        } catch (fallbackError) {
          console.warn('Fallback cart clearing also failed:', fallbackError);
        }
      }
    };

    clearCartDataWithContext();
  }, [clearAllCartData]); // ✅ ADD: Include clearAllCartData in dependency array

  // If no state, redirect to home
  React.useEffect(() => {
    if (!state) {
      toast.error('Invalid access. Redirecting to home.');
      navigate('/');
    }
  }, [state, navigate]);

  if (!state) {
    return null;
  }

  // Extract payment data and calculate totals
  const {
    orderId,
    bookingId,
    items = [],
    subtotal = 0,
    additionalCharges = 0,
    gstAmount = 0,
    discount = 0,
    total = 0,
    paymentMethod,
    billingDetails = {},
    userData = {},
    timestamp,
    paymentData = {},
    couponApplied = null,
    chargeBreakdown = []
  } = state;

  // User details for display
  const user_name = `${billingDetails.firstName || ''} ${billingDetails.lastName || ''}`.trim() || userData?.profile?.first_name || 'N/A';
  const user_email = billingDetails.email || userData?.email || 'N/A';
  const user_phone = billingDetails.contact || billingDetails.phone || userData?.profile?.phone_number || 'N/A';

  // Format items for display
  const allItems = items.map(item => ({
    ...item,
    type: item.type || (item.course_name ? 'course' : 'visa'),
    displayName: item.displayName || item.name || item.course_name || 'Service',
    quantity: item.quantity || 1,
    price: item.type === 'visa' ? item.price : parseInt(item.price || '0')
  }));

  // ✅ FIXED: Number to words conversion function (added the missing function)
  const convertNumberToWords = (num) => {
    const ones = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine'];
    const teens = ['Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
    const tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
    
    if (num === 0) return 'Zero';

    const convertGroup = (n) => {
      let result = '';
      if (n >= 100) {
        result += ones[Math.floor(n / 100)] + ' Hundred ';
        n %= 100;
      }
      if (n >= 20) {
        result += tens[Math.floor(n / 10)] + ' ';
        n %= 10;
      } else if (n >= 10) {
        result += teens[n - 10] + ' ';
        return result;
      }
      if (n > 0) {
        result += ones[n] + ' ';
      }
      return result;
    };

    let result = '';

    // Handle Indian numbering system (lakhs and crores)
    if (num >= 10000000) { // 1 crore
      const crores = Math.floor(num / 10000000);
      result = convertGroup(crores) + 'Crore ';
      num %= 10000000;
    }
    
    if (num >= 100000) { // 1 lakh
      const lakhs = Math.floor(num / 100000);
      result += convertGroup(lakhs) + 'Lakh ';
      num %= 100000;
    }
    
    if (num >= 1000) { // 1 thousand
      const thousands = Math.floor(num / 1000);
      result += convertGroup(thousands) + 'Thousand ';
      num %= 1000;
    }
    
    if (num > 0) {
      result += convertGroup(num);
    }

    return result.trim();
  };

  // Auto-download PDF invoice with professional structure
  const handleDownloadInvoice = async () => {
    try {
      const invoiceId = orderId?.slice(-8).toUpperCase() || bookingId?.slice(-8).toUpperCase() || uuidv4().slice(0, 8).toUpperCase();
      const customerName = user_name;
      const customerEmail = user_email;
      const customerPhone = user_phone;
      const customerAddress = billingDetails.address || userData?.profile?.address || 'N/A';
      
      // Professional invoice HTML with red theme and proper stamp integration
      const invoiceHTML = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Invoice - ${invoiceId}</title>
  <style>
    @page { 
      size: A4; 
      margin: 15mm; 
    }
    @media print {
      body { margin: 0; font-size: 12px; }
      .no-print { display: none !important; }
      .stamp img { filter: grayscale(0%) !important; }
    }
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }
    body { 
      font-family: 'Arial', 'Helvetica', sans-serif; 
      font-size: 12px;
      line-height: 1.5;
      color: #333; 
      background: #fff;
    }
    .invoice-container { 
      max-width: 210mm; 
      margin: 0 auto; 
      background: #fff;
      box-shadow: 0 0 20px rgba(0,0,0,0.1);
      position: relative;
    }
    
    /* Header Section */
    .invoice-header {
      background: linear-gradient(135deg, #dc2626 0%, #b91c1c 100%);
      color: white;
      padding: 25px 30px;
      position: relative;
      overflow: hidden;
    }
    .invoice-header::before {
      content: '';
      position: absolute;
      top: -50%;
      right: -50%;
      width: 100%;
      height: 200%;
      background: rgba(255,255,255,0.1);
      transform: rotate(45deg);
    }
    .header-content {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      position: relative;
      z-index: 2;
    }
    .company-info h1 {
      font-size: 28px;
      font-weight: 900;
      letter-spacing: 2px;
      margin-bottom: 8px;
      text-shadow: 2px 2px 4px rgba(0,0,0,0.3);
    }
    .company-tagline {
      font-size: 14px;
      opacity: 0.9;
      font-weight: 300;
      margin-bottom: 15px;
    }
    .company-details {
      font-size: 11px;
      opacity: 0.8;
      line-height: 1.4;
    }
    .invoice-meta {
      text-align: right;
      background: rgba(255,255,255,0.15);
      padding: 20px;
      border-radius: 10px;
      backdrop-filter: blur(10px);
    }
    .invoice-title {
      font-size: 24px;
      font-weight: bold;
      margin-bottom: 15px;
    }
    .invoice-meta p {
      margin: 5px 0;
      font-size: 13px;
    }
    .payment-status {
      background: #10b981;
      padding: 8px 15px;
      border-radius: 25px;
      font-size: 11px;
      font-weight: bold;
      margin-top: 10px;
      display: inline-block;
    }
    
    /* Content Section */
    .invoice-body {
      padding: 30px;
    }
    
    /* Customer Info */
    .customer-section {
      display: flex;
      justify-content: space-between;
      margin-bottom: 30px;
      gap: 30px;
    }
    .bill-to, .invoice-details {
      flex: 1;
    }
    .section-title {
      color: #dc2626;
      font-size: 16px;
      font-weight: bold;
      margin-bottom: 15px;
      border-bottom: 2px solid #dc2626;
      padding-bottom: 5px;
    }
    .info-row {
      display: flex;
      margin-bottom: 8px;
    }
    .info-label {
      font-weight: 600;
      color: #555;
      width: 100px;
      flex-shrink: 0;
    }
    .info-value {
      color: #333;
      font-weight: 500;
    }
    
    /* Services Table */
    .services-table {
      width: 100%;
      border-collapse: collapse;
      margin: 30px 0;
      box-shadow: 0 2px 10px rgba(0,0,0,0.1);
      border-radius: 8px;
      overflow: hidden;
    }
    .services-table thead {
      background: linear-gradient(135deg, #dc2626, #b91c1c);
      color: white;
    }
    .services-table th {
      padding: 15px 12px;
      text-align: center;
      font-weight: 600;
      font-size: 11px;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }
    .services-table tbody tr {
      border-bottom: 1px solid #f0f0f0;
    }
    .services-table tbody tr:hover {
      background: #f8f9fa;
    }
    .services-table td {
      padding: 12px;
      vertical-align: middle;
    }
    .services-table .text-center { text-align: center; }
    .services-table .text-right { text-align: right; }
    .service-description {
      font-weight: 600;
      color: #333;
    }
    .service-type {
      color: #dc2626;
      font-size: 11px;
      text-transform: uppercase;
      font-weight: 500;
    }
    
    /* Totals Section */
    .totals-wrapper {
      display: flex;
      justify-content: flex-end;
      margin: 30px 0;
    }
    .totals-table {
      width: 350px;
      border-collapse: collapse;
      box-shadow: 0 4px 15px rgba(0,0,0,0.1);
      border-radius: 8px;
      overflow: hidden;
    }
    .totals-table tr {
      border-bottom: 1px solid #eee;
    }
    .totals-table td {
      padding: 12px 15px;
      font-size: 13px;
    }
    .totals-table .label {
      font-weight: 600;
      color: #555;
    }
    .totals-table .amount {
      text-align: right;
      font-weight: 600;
      color: #333;
    }
    .discount-row {
      color: #10b981 !important;
    }
    .grand-total {
      background: linear-gradient(135deg, #dc2626, #b91c1c);
      color: white;
      font-weight: bold;
      font-size: 16px;
    }
    
    /* Amount in Words */
    .amount-words {
      background: #f8f9fa;
      border-left: 4px solid #dc2626;
      padding: 15px 20px;
      margin: 30px 0;
      font-weight: 600;
      color: #333;
      border-radius: 0 8px 8px 0;
    }
    
    /* Stamp and Signature Section */
    .bottom-section {
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      margin-top: 50px;
      gap: 30px;
    }
    .stamp-container {
      position: relative;
      width: 180px;
      height: 120px;
    }
    .stamp {
      width: 100%;
      height: 100%;
      border: 2px solid #dc2626;
      border-radius: 10px;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      background: linear-gradient(45deg, #fff 0%, #f8f9fa 100%);
      position: relative;
      overflow: hidden;
    }
    .stamp img {
      max-width: 140px;
      max-height: 80px;
      object-fit: contain;
      filter: brightness(1.1) contrast(1.2);
    }
    .stamp-text {
      position: absolute;
      bottom: 8px;
      font-size: 10px;
      font-weight: bold;
      color: #dc2626;
      text-transform: uppercase;
      letter-spacing: 1px;
    }
    .signature-section {
      text-align: center;
      width: 200px;
    }
    .signature-line {
      border-top: 2px solid #333;
      margin-top: 60px;
      padding-top: 8px;
      font-weight: 600;
      color: #555;
    }
    
    /* Terms Section */
    .terms-section {
      margin-top: 40px;
      padding-top: 25px;
      border-top: 2px solid #eee;
    }
    .terms-title {
      color: #dc2626;
      font-size: 14px;
      font-weight: bold;
      margin-bottom: 15px;
    }
    .terms-list {
      display: grid;
      gap: 8px;
      font-size: 11px;
      line-height: 1.4;
      color: #666;
    }
    .terms-list p {
      margin: 0;
    }
    
    /* Footer */
    .invoice-footer {
      background: #f8f9fa;
      padding: 20px 30px;
      text-align: center;
      border-top: 3px solid #dc2626;
      margin-top: 30px;
    }
    .footer-text {
      font-size: 14px;
      font-weight: 600;
      color: #dc2626;
    }
    
    /* Responsive adjustments for print */
    @media print {
      .invoice-container {
        box-shadow: none;
      }
      .stamp img {
        filter: none !important;
      }
    }
  </style>
</head>
<body>
  <div class="invoice-container">
    <!-- Header -->
    <div class="invoice-header">
      <div class="header-content">
        <div class="company-info">
          <h1>GLOBAL GATEWAY</h1>
          <p class="company-tagline">International Visa & Immigration Services</p>
          <div class="company-details">
            📧 info@globalgateway.com | 📞 +91-XXXXXXXXXX<br>
            🌐 www.globalgateway.com | 🏢 GST: 27XXXXX1234X1ZX<br>
            📍 Mumbai, Maharashtra, India
          </div>
        </div>
        <div class="invoice-meta">
          <h2 class="invoice-title">TAX INVOICE</h2>
          <p><strong>Invoice No:</strong> INV-${invoiceId}</p>
          <p><strong>Booking ID:</strong> ${bookingId?.slice(-8).toUpperCase() || 'N/A'}</p>
          <p><strong>Date:</strong> ${new Date(timestamp || Date.now()).toLocaleDateString('en-IN')}</p>
          <p><strong>Time:</strong> ${new Date(timestamp || Date.now()).toLocaleTimeString('en-IN')}</p>
          <div class="payment-status">
            ✓ ${paymentMethod === 'card' ? 'PAYMENT COMPLETED' : 'PAYMENT PENDING'}
          </div>
        </div>
      </div>
    </div>

    <!-- Body -->
    <div class="invoice-body">
      <!-- Customer Information -->
      <div class="customer-section">
        <div class="bill-to">
          <h3 class="section-title">BILL TO</h3>
          <div class="info-row">
            <span class="info-label">Name:</span>
            <span class="info-value">${customerName}</span>
          </div>
          <div class="info-row">
            <span class="info-label">Email:</span>
            <span class="info-value">${customerEmail}</span>
          </div>
          <div class="info-row">
            <span class="info-label">Phone:</span>
            <span class="info-value">${customerPhone}</span>
          </div>
          <div class="info-row">
            <span class="info-label">Address:</span>
            <span class="info-value">${customerAddress}</span>
          </div>
        </div>
        <div class="invoice-details">
          <h3 class="section-title">BOOKING STATUS</h3>
          <div class="info-row">
            <span class="info-label">Status:</span>
            <span class="info-value" style="color: #10b981; font-weight: bold;">✓ CONFIRMED</span>
          </div>
          <div class="info-row">
            <span class="info-label">Payment:</span>
            <span class="info-value" style="color: ${paymentMethod === 'card' ? '#10b981' : '#f59e0b'}; font-weight: bold;">
              ${paymentMethod === 'card' ? '✓ PAID' : '⏳ PENDING'}
            </span>
          </div>
          <div class="info-row">
            <span class="info-label">Items:</span>
            <span class="info-value">${allItems.length} service(s)</span>
          </div>
        </div>
      </div>

      <!-- Services Table -->
      <table class="services-table">
        <thead>
          <tr>
            <th width="8%">S.No</th>
            <th width="20%">Service Type</th>
            <th width="35%">Description</th>
            <th width="8%">Qty</th>
            <th width="12%">Rate (₹)</th>
            <th width="7%">Tax</th>
            <th width="10%">Amount (₹)</th>
          </tr>
        </thead>
        <tbody>
          ${allItems.map((item, index) => {
            const itemTotal = item.price * item.quantity;
            return `
              <tr>
                <td class="text-center" style="font-weight: 600;">${index + 1}</td>
                <td>
                  <div class="service-type">${item.type === 'visa' ? 'Visa Service' : 'Course Training'}</div>
                </td>
                <td>
                  <div class="service-description">${item.displayName}</div>
                </td>
                <td class="text-center">${item.quantity}</td>
                <td class="text-right">₹${item.price.toLocaleString('en-IN')}</td>
                <td class="text-center" style="color: #dc2626; font-weight: 600;">18%</td>
                <td class="text-right" style="font-weight: 600;">₹${itemTotal.toLocaleString('en-IN')}</td>
              </tr>
            `;
          }).join('')}
        </tbody>
      </table>

      <!-- Totals Section -->
      <div class="totals-wrapper">
        <table class="totals-table">
          <tbody>
            <tr>
              <td class="label">Sub Total</td>
              <td class="amount">₹${subtotal.toLocaleString('en-IN')}</td>
            </tr>
            ${additionalCharges > 0 ? `
              <tr>
                <td class="label">Processing & Service Charges</td>
                <td class="amount">₹${additionalCharges.toLocaleString('en-IN')}</td>
              </tr>
            ` : ''}
            <tr>
              <td class="label">GST @ 18%</td>
              <td class="amount">₹${(gstAmount || Math.round(subtotal * 0.18)).toLocaleString('en-IN')}</td>
            </tr>
            ${discount > 0 ? `
              <tr class="discount-row">
                <td class="label">Discount Applied ${couponApplied ? `(${couponApplied})` : ''}</td>
                <td class="amount">-₹${discount.toLocaleString('en-IN')}</td>
              </tr>
            ` : ''}
            <tr class="grand-total">
              <td class="label">GRAND TOTAL</td>
              <td class="amount">₹${total.toLocaleString('en-IN')}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Amount in Words -->
      <div class="amount-words">
        <strong>Amount in Words:</strong> ${convertNumberToWords(total)} Rupees Only
      </div>

      <!-- Stamp and Signature -->
      <div class="bottom-section">
        <div class="stamp-container">
          <div class="stamp">
            <img src="/Stamp3.png" alt="Company Stamp" />
            <div class="stamp-text">COMPANY SEAL</div>
          </div>
        </div>
        <div class="signature-section">
          <div class="signature-line">
            Authorized Signatory<br>
            <small style="color: #888;">Global Gateway</small>
          </div>
        </div>
      </div>

      <!-- Terms and Conditions -->
      <div class="terms-section">
        <h4 class="terms-title">TERMS & CONDITIONS</h4>
        <div class="terms-list">
          <p><strong>1.</strong> This is a computer-generated invoice and does not require physical signature.</p>
          <p><strong>2.</strong> Payment terms: ${paymentMethod === 'card' ? 'Paid in full via secure card payment' : 'Payment due on service completion'}.</p>
          <p><strong>3.</strong> All services are subject to availability and processing times may vary based on requirements.</p>
          <p><strong>4.</strong> Cancellation charges may apply as per company policy. Please refer to our website for details.</p>
          <p><strong>5.</strong> For any queries or support, please contact our customer service team during business hours.</p>
          <p><strong>6.</strong> This invoice is valid for 30 days from the date of issue for any refund claims.</p>
        </div>
      </div>
    </div>

    <!-- Footer -->
    <div class="invoice-footer">
      <p class="footer-text">Thank you for choosing Global Gateway International Services!</p>
      <p style="font-size: 11px; color: #666; margin-top: 5px;">
        This is a digitally generated invoice. For verification, please visit our website.
      </p>
    </div>
  </div>
  
  <script>
    // Auto-download PDF functionality
    window.onload = function() {
      setTimeout(function() {
        window.print();
        setTimeout(function() {
          window.close();
        }, 1000);
      }, 500);
    };
    
    // Enhanced print styles
    window.addEventListener('beforeprint', function() {
      document.body.style.background = '#fff';
    });
  </script>
</body>
</html>
`;
      
      // Create and auto-download
      const printWindow = window.open('', '_blank', 'width=800,height=600');
      if (printWindow) {
        printWindow.document.write(invoiceHTML);
        printWindow.document.close();
        toast.success('Professional invoice PDF generation started!');
      } else {
        // Fallback for popup blockers
        const blob = new Blob([invoiceHTML], { type: 'text/html' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `Invoice_${invoiceId}_${Date.now()}.html`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        toast.success('Professional invoice downloaded! Open the file and print to PDF.');
      }
    } catch (error) {
      console.error('Error generating invoice:', error);
      toast.error('Error generating invoice. Please try again.');
    }
  };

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
          bgcolor: 'rgba(0,0,0,0.7)' ,
          blur: '10%'
        }} />
        <Box sx={{ 
          position: 'relative', 
          zIndex: 1, 
          px: { xs: 2, sm: 4, md: 6, lg: 10 }, 
          width: '100%' 
        }}>
          <Typography variant={isMobile ? "h3" : "h2"} fontWeight="bold" sx={{ mb: 2 }}>
            Invoice
          </Typography>
        </Box>
      </Box>

      {/* Confirmation Content */}
      <Container 
        maxWidth="md" 
        sx={{ 
          py: { xs: 4, sm: 6, md: 8 },
          px: { xs: 2, sm: 3, md: 4 }
        }}
      >
        <Box sx={{ 
          textAlign: 'center', 
          bgcolor: 'background.paper', 
          borderRadius: 3, 
          p: { xs: 3, sm: 4, md: 6 }, 
          boxShadow: '0 20px 40px rgba(0,0,0,0.1)',
          mx: 'auto',
          maxWidth: '100%'
        }}>
          <CheckCircle sx={{ 
            fontSize: { xs: 60, sm: 80, md: 100 }, 
            color: '#4caf50', 
            mb: 3 
          }} />
          
          <Typography 
            variant={isMobile ? "h4" : "h3"} 
            fontWeight="bold" 
            color="success.main" 
            sx={{ mb: 2 }}
          >
            Booking Confirmed Successfully!
          </Typography>
          
          <Typography 
            variant={isMobile ? "body1" : "h6"} 
            color="text.secondary" 
            sx={{ mb: 4, px: { xs: 1, sm: 2 } }}
          >
            Thank you for your {paymentMethod === 'card' ? 'payment' : 'booking'}! Your booking has been successfully confirmed and processed.
          </Typography>
          
          <Paper elevation={2} sx={{ 
            p: { xs: 2, sm: 3 }, 
            mb: 4, 
            bgcolor: '#f8f9fa', 
            textAlign: 'left' 
          }}>
            <Typography 
              variant={isMobile ? "subtitle1" : "h6"} 
              fontWeight="bold" 
              mb={2} 
              color="primary"
            >
              Booking Details
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <Typography variant="body2" color="text.secondary">Invoice ID:</Typography>
                <Typography variant="body1" fontWeight="medium">
                  INV-{(orderId || bookingId)?.slice(-8).toUpperCase() || 'N/A'}
                </Typography>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Typography variant="body2" color="text.secondary">Total Amount:</Typography>
                <Typography 
                  variant={isMobile ? "h6" : "h6"} 
                  fontWeight="bold" 
                  color="success.main"
                >
                  ₹{total?.toLocaleString('en-IN')}
                </Typography>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Typography variant="body2" color="text.secondary">Items:</Typography>
                <Typography variant="body1" fontWeight="medium">
                  {allItems.length} item(s)
                </Typography>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Typography variant="body2" color="text.secondary">Date:</Typography>
                <Typography variant="body1" fontWeight="medium">
                  {new Date(timestamp || Date.now()).toLocaleDateString('en-IN')}
                </Typography>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Typography variant="body2" color="text.secondary">Customer Name:</Typography>
                <Typography variant="body1" fontWeight="medium">
                  {user_name}
                </Typography>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Typography variant="body2" color="text.secondary">Email:</Typography>
                <Typography variant="body1" fontWeight="medium">
                  {user_email}
                </Typography>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Typography variant="body2" color="text.secondary">Phone:</Typography>
                <Typography variant="body1" fontWeight="medium">
                  {user_phone}
                </Typography>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Typography variant="body2" color="text.secondary">Payment Method:</Typography>
                <Typography variant="body1" fontWeight="medium">
                  {paymentMethod === 'card' ? 'Card Payment' : 'Pay Later'}
                </Typography>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Typography variant="body2" color="text.secondary">Payment Status:</Typography>
                <Typography variant="body1" fontWeight="bold" color={paymentMethod === 'card' ? 'success.main' : 'warning.main'}>
                  {paymentMethod === 'card' ? 'PAID' : 'PENDING'}
                </Typography>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Typography variant="body2" color="text.secondary">Booking Status:</Typography>
                <Typography variant="body1" fontWeight="bold" color="success.main">
                  CONFIRMED
                </Typography>
              </Grid>
              {discount > 0 && (
                <Grid item xs={12}>
                  <Typography variant="body2" color="text.secondary">Savings:</Typography>
                  <Typography variant="body1" fontWeight="medium" color="success.main">
                    You saved ₹{discount?.toLocaleString('en-IN')} 
                    {couponApplied && ` with coupon ${couponApplied}`}
                  </Typography>
                </Grid>
              )}
            </Grid>
          </Paper>

          {/* Items Summary */}
          <Card sx={{ mb: 4, textAlign: 'left' }}>
            <CardContent>
              <Typography variant="h6" fontWeight="bold" mb={2}>
                Booked Services
              </Typography>
              {allItems.map((item, index) => {
                const itemTotal = item.price * item.quantity;
                return (
                  <Box key={index} sx={{ mb: 1 }}>
                    <Typography variant="body2" fontWeight="medium">
                      {item.displayName} ({item.type === 'visa' ? 'Visa Service' : 'Course'})
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Quantity: {item.quantity} × ₹{item.price.toLocaleString()} = ₹{itemTotal.toLocaleString('en-IN')}
                    </Typography>
                    {index < allItems.length - 1 && <Divider sx={{ my: 1 }} />}
                  </Box>
                );
              })}
              
              {/* Payment Breakdown */}
              <Divider sx={{ my: 2 }} />
              <Box sx={{ mt: 2 }}>
                <Typography variant="subtitle2" fontWeight="bold" mb={1}>Payment Breakdown:</Typography>
                <Typography variant="body2" sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>Subtotal:</span> <span>₹{subtotal.toLocaleString('en-IN')}</span>
                </Typography>
                {additionalCharges > 0 && (
                  <Typography variant="body2" sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span>Processing Charges:</span> <span>₹{additionalCharges.toLocaleString('en-IN')}</span>
                  </Typography>
                )}
                <Typography variant="body2" sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>GST (18%):</span> <span>₹{(gstAmount || Math.round(subtotal * 0.18)).toLocaleString('en-IN')}</span>
                </Typography>
                {discount > 0 && (
                  <Typography variant="body2" sx={{ display: 'flex', justifyContent: 'space-between', color: 'green' }}>
                    <span>Discount:</span> <span>-₹{discount.toLocaleString('en-IN')}</span>
                  </Typography>
                )}
                <Divider sx={{ my: 1 }} />
                <Typography variant="body1" fontWeight="bold" sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>Total Amount:</span> <span>₹{total.toLocaleString('en-IN')}</span>
                </Typography>
              </Box>
            </CardContent>
          </Card>

          <Stack 
            direction={isMobile ? "column" : "row"} 
            spacing={2} 
            justifyContent="center"
            alignItems="center"
          >
            <Button 
              variant="outlined" 
              size="large" 
              onClick={handleDownloadInvoice} 
              startIcon={<Download />} 
              sx={{ 
                borderColor: '#ff5252', 
                color: '#ff5252', 
                px: 4,
                width: isMobile ? '100%' : 'auto',
                maxWidth: { xs: '100%', sm: 'none' },
                '&:hover': {
                  borderColor: '#e53935',
                  color: '#e53935'
                }
              }}
            >
              Download Invoice
            </Button>
            <Button 
              variant="contained" 
              size="large" 
              onClick={() => navigate('/')} 
              startIcon={<Home />}
              sx={{ 
                backgroundColor: '#ff5252', 
                px: 4, 
                fontWeight: 'bold',
                width: isMobile ? '100%' : 'auto',
                maxWidth: { xs: '100%', sm: 'none' },
                '&:hover': {
                  backgroundColor: '#e53935'
                }
              }}
            >
              Back to Home
            </Button>
          </Stack>

          <Typography 
            variant="body2" 
            color="text.secondary" 
            sx={{ mt: 3, fontStyle: 'italic' }}
          >
            We will contact you shortly with further details about your booking. A copy of your invoice has been sent to your email.
          </Typography>
        </Box>
      </Container>
    </>
  );
};

export default Booking;