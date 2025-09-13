import React, { useState, createContext, useContext } from 'react';
import {
  Box,
  Button,
  Card,
  CardContent,
  Checkbox,
  Container,
  FormControl,
  FormControlLabel,
  Grid,
  InputLabel,
  MenuItem,
  Select,
  Step,
  StepLabel,
  Stepper,
  TextField,
  Typography,
  Paper,
  Alert,
  Stack,
  Breadcrumbs,
  Link,
} from '@mui/material';
import {
  ArrowBack,
  ArrowForward,
  CheckCircle,
} from '@mui/icons-material';
import { createTheme, ThemeProvider } from '@mui/material/styles';
import { useNavigate } from 'react-router-dom';

// Enhanced professional red theme with consistent sizing
const theme = createTheme({
  palette: {
    primary: { main: '#d32f2f' },
    secondary: { main: '#ff5252' },
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          borderRadius: 8,
          padding: '14px 32px',
          fontSize: '1rem',
          fontWeight: 600,
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          boxShadow: '0 4px 20px rgba(0, 0, 0, 0.1)',
        },
      },
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          '& .MuiInputBase-root': {
            height: '56px', // Standard Material-UI height
          },
          '& .MuiOutlinedInput-root': {
            borderRadius: 8,
            '& input': {
              padding: '16.5px 14px',
            },
          },
          '& .MuiInputLabel-root': {
            fontSize: '1rem',
          },
        },
      },
    },
    MuiFormControl: {
      styleOverrides: {
        root: {
          '& .MuiInputBase-root': {
            height: '56px', // Match TextField height
            fontSize: '1rem',
          },
          '& .MuiOutlinedInput-root': {
            borderRadius: 8,
            height: '56px',
          },
          '& .MuiInputLabel-root': {
            fontSize: '1rem',
          },
        },
      },
    },
    MuiSelect: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          height: '56px',
        },
        select: {
          padding: '16.5px 14px',
          paddingRight: '32px !important',
          display: 'flex',
          alignItems: 'center',
          minHeight: '1.4375em', // Standard MUI height
          height: '56px',
          boxSizing: 'border-box',
        },
      },
    },
    MuiMenuItem: {
      styleOverrides: {
        root: {
          fontSize: '1rem',
          padding: '12px 16px',
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          boxShadow: '0 2px 12px rgba(0, 0, 0, 0.08)',
        },
      },
    },
  },
});

const VisaApplicationContext = createContext();

const steps = ['Personal Details', 'Travel Information', 'Documents', 'Review & Submit'];

const countries = [
  'United States', 'United Kingdom', 'Canada', 'Australia',
  'Germany', 'France', 'Japan', 'Singapore', 'India', 'China',
  'Brazil', 'Italy', 'Spain', 'Netherlands', 'Sweden', 'Norway'
];


const VisaApplicationProvider = ({ children }) => {
  const [activeStep, setActiveStep] = useState(0);
  const [formData, setFormData] = useState({

    // Personal Details
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    dateOfBirth: '',
    passportNumber: '',
    nationality: '',
    visaType: '',
    destinationCountry: '',

    // Travel Information
    purposeOfVisit: '',
    intendedArrivalDate: '',
    intendedDepartureDate: '',
    durationOfStay: '',

    // Documents
    documents: {
      passport: false,
      photograph: false,
      proofOfFunds: false,
      travelInsurance: false,
      invitationLetter: false,
      flightItinerary: false
    }
  });
  const handleNext = () => setActiveStep(prev => Math.min(prev + 1, steps.length - 1));
  const handleBack = () => setActiveStep(prev => Math.max(prev - 1, 0));

  const updateFormData = (key, value) => setFormData(prev => ({ ...prev, [key]: value }));
  const updateDocuments = (key, value) => setFormData(prev => ({
    ...prev, documents: { ...prev.documents, [key]: value }
  }));

  return (
    <VisaApplicationContext.Provider value={{
      activeStep, formData, updateFormData, updateDocuments, handleNext, handleBack
    }}>
      {children}
    </VisaApplicationContext.Provider>
  );
};

// Step 1: Personal Details
const Step1 = () => {
  const { formData, updateFormData, handleNext } = useContext(VisaApplicationContext);

  const visaTypes = [
    { value: 'tourist', label: 'Tourist Visa' },
    { value: 'business', label: 'Business Visa' },
    { value: 'student', label: 'Student Visa' },
    { value: 'work', label: 'Work Visa' },
    { value: 'transit', label: 'Transit Visa' }
  ];

  const isStep1Valid = () => {
    const { firstName, lastName, email, phone, dateOfBirth, passportNumber, nationality, visaType, destinationCountry } = formData;
    return (
      firstName && lastName && email && phone && dateOfBirth && passportNumber && nationality && visaType && destinationCountry
    );
  };

  
  return (
    <Box sx={{ p: { xs: 3, md: 5 } }}>
      <Stack spacing={4}>
        <Box textAlign="left">
          <Typography variant="h4" gutterBottom fontWeight="700" color="primary">
            Personal Details
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ mb: 2 }}>
            
          </Typography>
        </Box>

        <Grid container spacing={3}>
          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="First Name"
              required
              value={formData.firstName}
              onChange={(e) => updateFormData('firstName', e.target.value)}
              variant="outlined"
            />
          </Grid>

          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="Last Name"
              required
              value={formData.lastName}
              onChange={(e) => updateFormData('lastName', e.target.value)}
              variant="outlined"
            />
          </Grid>

          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="Email Address"
              type="email"
              required
              value={formData.email}
              onChange={(e) => updateFormData('email', e.target.value)}
              variant="outlined"
            />
          </Grid>

          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="Phone Number"
              required
              value={formData.phone}
              onChange={(e) => updateFormData('phone', e.target.value)}
              variant="outlined"
              placeholder="+1 (555) 123-4567"
            />
          </Grid>

          <Grid item xs={12} sm={6} sx={{width: '220px'}}>
            <TextField
              fullWidth
              width="100px"
              label="Date of Birth"
              type="date"
              required
              InputLabelProps={{ shrink: true }}
              value={formData.dateOfBirth}
              onChange={(e) => updateFormData('dateOfBirth', e.target.value)}
              variant="outlined"
            />
          </Grid>

          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="Passport Number"
              required
              value={formData.passportNumber}
              onChange={(e) => updateFormData('passportNumber', e.target.value)}
              variant="outlined"
              placeholder="A12345678"
            />
          </Grid>
          
          <Grid item xs={12}>
            <Grid container spacing={3}>
              <Grid item xs={12} sm={4}>
                <FormControl fullWidth required variant="outlined" sx={{ height: '56px' }}>
                  <InputLabel id="nationality-label">Select Nationality</InputLabel>
                  <Select
                    labelId="nationality-label"
                    id="nationality"
                    value={formData.nationality}
                    onChange={(e) => updateFormData('nationality', e.target.value)}
                    label="Select nationality"
                    sx={{
                      height: '56px',
                      lineHeight: '56px',
                      width: '220px',
                      '& .MuiSelect-select': {
                        display: 'flex',
                        alignItems: 'center',
                        height: '56px',
                        width: '100%',
                      },
                    }}
                  >
                    <MenuItem value="">
                      <span style={{ color: '#aaa' }}></span>
                    </MenuItem>
                    {countries.map((country) => (
                      <MenuItem key={country} value={country}>
                        {country}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>

              <Grid item xs={12} sm={4}>
                <FormControl fullWidth required variant="outlined" sx={{ height: '56px' }}>
                  <InputLabel id="visa-type-label">Visa Type</InputLabel>
                  <Select
                    labelId="visa-type-label"
                    id="visaType"
                    value={formData.visaType}
                    label="Visa Type"
                    onChange={(e) => updateFormData('visaType', e.target.value)}
                    sx={{
                      height: '56px',
                      lineHeight: '56px',
                      width: '220px',
                      '& .MuiSelect-select': {
                        display: 'flex',
                        alignItems: 'center',
                        height: '56px',
                        width: '150px',
                      },
                    }}
                  >
                    <MenuItem value="">
                      <span style={{ color: '#aaa' }}></span>
                    </MenuItem>
                    {visaTypes.map((visa) => (
                      <MenuItem key={visa.value} value={visa.value}>
                        {visa.label}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>

              <Grid item xs={12} sm={4}>
                <FormControl fullWidth required variant="outlined" sx={{ height: '56px' }}>
                  <InputLabel id="destination-country-label">Destination Country</InputLabel>
                  <Select
                    labelId="destination-country-label"
                    id="destinationCountry"
                    value={formData.destinationCountry}
                    label="Destination Country"
                    onChange={(e) => updateFormData('destinationCountry', e.target.value)}
                    sx={{
                      height: '56px',
                      lineHeight: '56px',
                      width: '220px',
                      '& .MuiSelect-select': {
                        display: 'flex',
                        alignItems: 'center',
                        height: '56px',
                        width: '100%',
                      },
                    }}
                  >
                    <MenuItem value="">
                      <span style={{ color: '#aaa' }}></span>
                    </MenuItem>
                    {countries.map((country) => (
                      <MenuItem key={country} value={country}>
                        {country}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
            </Grid>
          </Grid>
        </Grid>



        <Box sx={{ display: 'flex', justifyContent: 'flex-end', pt: 3 }}>
          <Button
            variant="contained"
            endIcon={<ArrowForward />}
            onClick={handleNext}
            size="large"
            disabled={!isStep1Valid()}
            sx={{ minWidth: 160 }}
          >
            Continue
          </Button>
        </Box>
      </Stack>
    </Box>
  );
};

// Step 2: Travel Information
const Step2 = () => {
  const { formData, updateFormData, handleNext, handleBack } = useContext(VisaApplicationContext);

  const isStep2Valid = () => {
    const { purposeOfVisit, intendedArrivalDate, intendedDepartureDate, durationOfStay } = formData;
    return (
      purposeOfVisit && intendedArrivalDate && intendedDepartureDate && durationOfStay
    );
  };

  return (
    <Box sx={{ p: { xs: 3, md: 5 } }}>
      <Stack spacing={4}>
        <Box textAlign="left">
          <Typography variant="h4" gutterBottom fontWeight="700" color="primary">
            Travel Information
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ mb: 2 }}>
            Provide Details
          </Typography>
        </Box>

        <Grid container spacing={3} >
          <Grid item xs={12} sx={{width: '300px'}}>
            <TextField
              fullWidth
              label="Purpose of Visit"
              multiline
              rows={1}
              value={formData.purposeOfVisit}
              onChange={(e) => updateFormData('purposeOfVisit', e.target.value)}
              placeholder="Enter Details"
              required
              variant="outlined"
            />
          </Grid>

          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="Intended Arrival Date"
              type="date"
              InputLabelProps={{ shrink: true }}
              value={formData.intendedArrivalDate}
              onChange={(e) => updateFormData('intendedArrivalDate', e.target.value)}
              required
              variant="outlined"
            />
          </Grid>

          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="Intended Departure Date"
              type="date"
              InputLabelProps={{ shrink: true }}
              value={formData.intendedDepartureDate}
              onChange={(e) => updateFormData('intendedDepartureDate', e.target.value)}
              required
              variant="outlined"
            />
          </Grid>

          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="Duration of Stay"
              type="number"
              value={formData.durationOfStay}
              onChange={(e) => updateFormData('durationOfStay', e.target.value)}
              inputProps={{ min: 1, max: 365 }}
              required
              variant="outlined"
              placeholder="Number of days"
              helperText="Enter the total number of days you plan to stay"
            />
          </Grid>
        </Grid>

        <Box sx={{ display: 'flex', justifyContent: 'space-between', pt: 3 }}>
          <Button
            variant="outlined"
            startIcon={<ArrowBack />}
            onClick={handleBack}
            size="large"
            sx={{ minWidth: 140 }}
          >
            Back
          </Button>
          <Button
            variant="contained"
            endIcon={<ArrowForward />}
            onClick={handleNext}
            size="large"
            disabled={!isStep2Valid()}
            sx={{ minWidth: 160 }}
          >
            Continue
          </Button>
        </Box>
      </Stack>
    </Box>
  );
};

// Step 3: Documents
const Step3 = () => {
  const { formData, updateDocuments, handleNext, handleBack } = useContext(VisaApplicationContext);

  const documentRequirements = [
    { key: 'passport', label: 'Valid Passport (minimum 6 months validity)', required: true },
    { key: 'photograph', label: 'Recent Passport Photographs (2 copies)', required: true },
    { key: 'proofOfFunds', label: 'Proof of Financial Means', required: true },
    { key: 'travelInsurance', label: 'Travel Insurance Coverage', required: true },
    { key: 'invitationLetter', label: 'Invitation Letter (if applicable)', required: false },
    { key: 'flightItinerary', label: 'Flight Itinerary/Booking', required: false }
  ];

  const areRequiredDocumentsChecked = () => {
    return documentRequirements
      .filter(doc => doc.required)
      .every(doc => formData.documents[doc.key]);
  };

  return (
    <Box sx={{ p: { xs: 3, md: 5 } }}>
      <Stack spacing={4}>
        <Box textAlign="left">
          <Typography variant="h4" gutterBottom fontWeight="700" color="primary">
            Required Documents
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ mb: 2 }}>
            Please confirm that you have prepared all required documents for your application
          </Typography>
        </Box>

        <Grid container spacing={3}>
          {documentRequirements.map((doc) => (
            <Grid item xs={12} sm={6} md={4} key={doc.key}>
              <Card
                sx={{
                  height: '200px',
                  border: formData.documents[doc.key] ? '2px solid success.main'  : '1px solid #e0e0e0',
                  borderColor: formData.documents[doc.key] ? 'success.main' : '#e0e0e0',
                  bgcolor: formData.documents[doc.key] ? 'rgba(67, 203, 81, 0.28)' : 'white',
                  cursor: 'pointer',
                  transition: 'all 0.3s ease',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'center',
                  '&:hover': {
                    transform: 'translateY(-2px)',
                    boxShadow: '0 6px 24px rgba(0, 0, 0, 0.12)',
                  }
                }}
                onClick={() => updateDocuments(doc.key, !formData.documents[doc.key])}
              >
                <CardContent sx={{
                  mx: 3,
                  flexGrow: 1,
                  display: 'flex',
                  
                  flexDirection: 'column',
                  justifyContent: 'center',
                  alignItems: 'center',
                  textAlign: 'center',
                  width: '270px',
                  p: 3
                }}>
                  <Checkbox
                    checked={formData.documents[doc.key]}
                    color="success"
                    size="large"
                    sx={{ mb: 2 }}
                  />
                  <Typography variant="body1" fontWeight={600} sx={{ mb: 1, lineHeight: 1.3 }}>
                    {doc.label}
                  </Typography>
                  {doc.required && (
                    <Typography variant="caption" color="success" fontWeight={600} sx={{
                      bgcolor: 'rgba(41, 217, 13, 0.1)',
                      px: 1,
                      py: 0.5,
                      borderRadius: 1
                    }}>
                      REQUIRED
                    </Typography>
                  )}
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>

        <Alert severity="info" sx={{ borderRadius: 2, mt: 3 }}>
          <Typography variant="body2">
            <strong>Note:</strong> All documents must be original or certified copies.
            Documents in languages other than English must be accompanied by certified translations.
          </Typography>
        </Alert>

        <Box sx={{ display: 'flex', justifyContent: 'space-between', pt: 3 }}>
          <Button
            variant="outlined"
            startIcon={<ArrowBack />}
            onClick={handleBack}
            size="large"
            sx={{ minWidth: 140 }}
          >
            Back
          </Button>
          <Button
            variant="contained"
            endIcon={<ArrowForward />}
            onClick={handleNext}
            size="large"
            disabled={!areRequiredDocumentsChecked()}
            sx={{ minWidth: 180 }}
          >
            Review Application
          </Button>
        </Box>
      </Stack>
    </Box>
  );
};

// Step 4: Review & Submit
const Step4 = () => {
  const { formData, handleBack } = useContext(VisaApplicationContext);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = () => {
    setSubmitted(true);
    // In a real application, you'd send the data to a server here
  };
    const navigate=useNavigate();

  if (submitted) {

    return (
      
      <Box sx={{ p: { xs: 3, md: 5 }, textAlign: 'center' }}>
        <CheckCircle sx={{ fontSize: 80, color: 'primary.main', mb: 3 }} />
        <Typography variant="h4" gutterBottom fontWeight="700" color="primary">
          Application Submitted Successfully!
        </Typography>
        <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
          Your visa application has been submitted. You will receive a confirmation email shortly with your reference number.
        </Typography>
        <Alert severity="success" sx={{ borderRadius: 2, textAlign: 'left' }}>
          <Typography variant="body2">
            <strong>Reference Number:</strong> VA-{Date.now().toString().slice(-8)}<br />
            <strong>Processing Time:</strong> 5-15 business days<br />
            <strong>Status Updates:</strong> Check your email for updates
          </Typography>
        </Alert>
        <Button
          variant="contained"
          color='success'
          startIcon={<ArrowForward />}
          onClick={() => navigate('/visacards')}
          size="large"
          sx={{ minWidth: 180,mt:3 }}
        >
          Apply Now
        </Button>
      </Box>
    );
  }

  return (
    <Box sx={{ p: { xs: 3, md: 5 } }}>
      <Stack spacing={4}>
        <Box textAlign="left">
          <Typography variant="h4" gutterBottom fontWeight="700" color="primary">
            Review & Submit
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ mb: 2 }}>
            Please review all information carefully before submitting your application
          </Typography>
        </Box>

        <Paper sx={{ p: 4, borderRadius: 3, border: '1px solid #e0e0e0' }}>
          <Typography variant="h6" gutterBottom color="primary" fontWeight="600" sx={{ mb: 3 }}>
            Personal Information
          </Typography>
          <Grid container spacing={3}>
            <Grid item xs={12} sm={6}>
              <Typography variant="body2" color="text.secondary" fontWeight="600">Full Name</Typography>
              <Typography variant="body1" fontWeight={500}>
                {`${formData.firstName} ${formData.lastName}`}
              </Typography>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Typography variant="body2" color="text.secondary" fontWeight="600">Email Address</Typography>
              <Typography variant="body1" fontWeight={500}>{formData.email}</Typography>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Typography variant="body2" color="text.secondary" fontWeight="600">Phone Number</Typography>
              <Typography variant="body1" fontWeight={500}>{formData.phone}</Typography>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Typography variant="body2" color="text.secondary" fontWeight="600">Date of Birth</Typography>
              <Typography variant="body1" fontWeight={500}>{formData.dateOfBirth}</Typography>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Typography variant="body2" color="text.secondary" fontWeight="600">Nationality</Typography>
              <Typography variant="body1" fontWeight={500}>{formData.nationality}</Typography>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Typography variant="body2" color="text.secondary" fontWeight="600">Passport Number</Typography>
              <Typography variant="body1" fontWeight={500}>{formData.passportNumber}</Typography>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Typography variant="body2" color="text.secondary" fontWeight="600">Visa Type</Typography>
              <Typography variant="body1" fontWeight={500} sx={{ textTransform: 'capitalize' }}>
                {formData.visaType}
              </Typography>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Typography variant="body2" color="text.secondary" fontWeight="600">Destination Country</Typography>
              <Typography variant="body1" fontWeight={500}>{formData.destinationCountry}</Typography>
            </Grid>
          </Grid>
        </Paper>

        <Paper sx={{ p: 4, borderRadius: 3, border: '1px solid #e0e0e0' }}>
          <Typography variant="h6" gutterBottom color="primary" fontWeight="600" sx={{ mb: 3 }}>
            Travel Information
          </Typography>
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <Typography variant="body2" color="text.secondary" fontWeight="600">Purpose of Visit</Typography>
              <Typography variant="body1" fontWeight={500}>{formData.purposeOfVisit || 'Not specified'}</Typography>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Typography variant="body2" color="text.secondary" fontWeight="600">Arrival Date</Typography>
              <Typography variant="body1" fontWeight={500}>{formData.intendedArrivalDate || 'Not specified'}</Typography>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Typography variant="body2" color="text.secondary" fontWeight="600">Departure Date</Typography>
              <Typography variant="body1" fontWeight={500}>{formData.intendedDepartureDate || 'Not specified'}</Typography>
            </Grid>
            <Grid item xs={12}>
              <Typography variant="body2" color="text.secondary" fontWeight="600">Duration of Stay</Typography>
              <Typography variant="body1" fontWeight={500}>
                {formData.durationOfStay ? `${formData.durationOfStay} days` : 'Not specified'}
              </Typography>
            </Grid>
          </Grid>
        </Paper>

        <Paper sx={{ p: 4, borderRadius: 3, border: '1px solid #e0e0e0' }}>
          <Typography variant="h6" gutterBottom color="primary" fontWeight="600" sx={{ mb: 3 }}>
            Document Checklist
          </Typography>
          <Grid container spacing={2}>
            {Object.entries(formData.documents).map(([key, checked]) => {
              const docNames = {
                passport: 'Valid Passport',
                photograph: 'Passport Photographs',
                proofOfFunds: 'Proof of Financial Means',
                travelInsurance: 'Travel Insurance',
                invitationLetter: 'Invitation Letter',
                flightItinerary: 'Flight Itinerary'
              };

              return (
                <Grid item xs={12} sm={6} key={key}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <CheckCircle
                      sx={{
                        color: checked ? 'primary.main' : 'grey.400',
                        fontSize: 24
                      }}
                    />
                    <Typography variant="body1" fontWeight={500}>
                      {docNames[key]}
                    </Typography>
                  </Box>
                </Grid>
              );
            })}
          </Grid>
        </Paper>

        <Alert severity="warning" sx={{ borderRadius: 2 }}>
          <Typography variant="body2">
            <strong>Important Declaration:</strong> By submitting this application, I confirm that all information
            provided is true, complete, and accurate. I understand that providing false information may result
            in the rejection of my application and may affect future visa applications.
          </Typography>
        </Alert>

        <Box sx={{ display: 'flex', justifyContent: 'space-between', pt: 3 }}>
          <Button
            variant="outlined"
            startIcon={<ArrowBack />}
            onClick={handleBack}
            size="large"
            sx={{ minWidth: 140 }}
          >
            Back
          </Button>
          <Button
            onClick={handleSubmit}
            size="large"
            variant="contained"
            color="primary"
            sx={{ minWidth: 180, fontWeight: 600 }}
          >
            Submit Application
          </Button>
        </Box>
      </Stack>
    </Box>
  );
};

// Application Stepper Component
const ApplicationStepper = () => {
  const { activeStep } = useContext(VisaApplicationContext);
  return (
    <Box sx={{ mb: 4 }}>
      <Stepper activeStep={activeStep} alternativeLabel>
        {steps.map((label) => (
          <Step key={label}>
            <StepLabel sx={{
              '& .MuiStepLabel-label': {
                fontSize: '0.95rem',
                fontWeight: 500,
              },
              '& .MuiStepLabel-label.Mui-active': {
                fontWeight: 700,
              }
            }}>
              {label}
            </StepLabel>
          </Step>
        ))}
      </Stepper>
    </Box>
  );
};

// Step Content Component
const StepContent = () => {
  const { activeStep } = useContext(VisaApplicationContext);

  const stepComponents = [
    <Step1 key="step1" />,
    <Step2 key="step2" />,
    <Step3 key="step3" />,
    <Step4 key="step4" />
  ];

  return stepComponents[activeStep] || null;
};

// Main Application Component
const VisaApplication = () => {
  return (
    <ThemeProvider theme={theme}>
      <VisaApplicationProvider>
        <Box sx={{ minHeight: '100vh', backgroundColor: '#f8f9fa' }}>
          
          {/* Header Banner */}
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
            {/* Dark overlay */}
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
            {/* Content */}
            <Box
              sx={{
                position: 'relative',
                zIndex: 1,
                width: '100%',
                px: { xs: 2, md: 10 },
              }}
            >
              <Typography variant="h3" fontWeight="bold">
                Visa Application
              </Typography>
              <Breadcrumbs sx={{ color: 'white', mt: 1 }} separator="›">
                <Link underline="hover" href="/" sx={{ color: 'white' }}>
                  Home
                </Link>
                <Typography sx={{ color: 'primary.main' }}>Apply</Typography>
              </Breadcrumbs>
            </Box>
          </Box>

          <Container maxWidth="md" sx={{ py: 4 }}>
            <Paper 
              elevation={8} 
              sx={{ 
                borderRadius: 3, 
                overflow: 'hidden',
              }}
            >
              <Box sx={{ p: { xs: 2, md: 4 }, pb: 0 }}>
                <ApplicationStepper />
              </Box>

              {/* Step Content */}
              <StepContent />
            </Paper>
          </Container>
        </Box>
      </VisaApplicationProvider>
    </ThemeProvider>
  );
};


export default VisaApplication;