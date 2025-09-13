import React, { useState } from 'react';
import {
  Box,
  Typography,
  Breadcrumbs,
  Link,
  Card,
  Button,
  Divider,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Chip,
  Grid,
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { motion } from 'framer-motion';
import { useSnackbar } from 'notistack';
import { useNavigate } from 'react-router-dom';

const visaPolicyCategories = [
  'General Policies',
  'Student Visa Policy',
  'Family Visa Policy',
  'Tourist Visa Policy',
  'Business Visa Policy',
  'Worker Visa Policy',
  'Resident Visa Policy',
];

const policyData = {
  'General Policies': {
    title: 'General Visa Policies & Guidelines',
    description: 'Overview of our comprehensive visa policy framework and general requirements applicable to all visa categories.',
    requirements: [
      'Valid passport with minimum 6 months validity',
      'Completed visa application form',
      'Recent passport-sized photographs',
      'Proof of financial means',
      'Travel insurance coverage',
      'No criminal background check',
    ],
    processingTime: '5-15 business days',
    validityPeriod: 'Varies by visa type',
    fees: '$50 - $200',
  },
  'Student Visa Policy': {
    title: 'Student Visa Policy Framework',
    description: 'Comprehensive policies governing student visa applications, academic requirements, and study permissions.',
    requirements: [
      'Letter of acceptance from accredited institution',
      'Proof of sufficient funds for tuition and living expenses',
      'Academic transcripts and certificates',
      'Language proficiency test results',
      'Medical examination certificate',
      'Statement of purpose',
    ],
    processingTime: '15-30 business days',
    validityPeriod: 'Duration of study program',
    fees: '$160',
  },
  'Business Visa Policy': {
    title: 'Business Visa Policy Guidelines',
    description: 'Policy framework for business travelers, including requirements for commercial activities and professional visits.',
    requirements: [
      'Business invitation letter',
      'Company registration documents',
      'Proof of business relationship',
      'Travel itinerary and accommodation details',
      'Bank statements (last 3 months)',
      'Employment verification letter',
    ],
    processingTime: '7-14 business days',
    validityPeriod: '90 days to 5 years',
    fees: '$160 - $350',
  },
  'Family Visa Policy': {
    title: 'Family Visa Policy Framework',
    description: 'Comprehensive policies for family reunification and dependent visa applications.',
    requirements: [
      'Relationship proof documents',
      'Sponsor\'s financial documentation',
      'Marriage certificate (if applicable)',
      'Birth certificates for children',
      'Medical examination reports',
      'Character certificates',
    ],
    processingTime: '20-45 business days',
    validityPeriod: '1-5 years',
    fees: '$120 - $300',
  },
  'Tourist Visa Policy': {
    title: 'Tourist Visa Policy Guidelines',
    description: 'Policy framework for leisure travelers and tourism-related visits.',
    requirements: [
      'Valid passport with 6+ months validity',
      'Confirmed hotel reservations',
      'Return flight tickets',
      'Travel itinerary',
      'Proof of sufficient funds',
      'Travel insurance coverage',
    ],
    processingTime: '5-10 business days',
    validityPeriod: '30-90 days',
    fees: '$50 - $100',
  },
  'Worker Visa Policy': {
    title: 'Worker Visa Policy Framework',
    description: 'Comprehensive policies for employment-based visa applications and work permits.',
    requirements: [
      'Job offer letter from employer',
      'Labor market test certification',
      'Educational qualification certificates',
      'Work experience documentation',
      'Medical examination report',
      'Police clearance certificate',
    ],
    processingTime: '30-60 business days',
    validityPeriod: '1-3 years',
    fees: '$200 - $500',
  },
  'Resident Visa Policy': {
    title: 'Resident Visa Policy Framework',
    description: 'Long-term residency policies for permanent settlement and naturalization pathways.',
    requirements: [
      'Continuous residency proof',
      'Financial stability documentation',
      'Language proficiency certificate',
      'Integration test results',
      'Medical examination report',
      'Character assessment documents',
    ],
    processingTime: '60-180 business days',
    validityPeriod: '5-10 years',
    fees: '$500 - $1000',
  },
};

const VisaPolicies = () => {
  const [selectedCategory, setSelectedCategory] = useState('General Policies');
  const [expandedAccordion, setExpandedAccordion] = useState('requirements');
  const { enqueueSnackbar } = useSnackbar();
   const navigate = useNavigate();

  const handleAccordionChange = (panel) => (event, isExpanded) => {
    setExpandedAccordion(isExpanded ? panel : false);
  };

  const handleContactPolicyTeam = () => {
    enqueueSnackbar('Policy team will contact you shortly!', { 
      variant: 'success',
      autoHideDuration: 3000,
    });
  };

  const handleScheduleLiveChat = () => {
    enqueueSnackbar('Live chat session scheduled successfully!', { 
      variant: 'success',
      autoHideDuration: 3000,
    });
  };



  const currentPolicy = policyData[selectedCategory] || policyData['General Policies'];

  return (
    <Box>
      {/* ===== Banner ===== */}
      <Box
        sx={{
          height: 320,
          backgroundImage: 'url(/PageBanner.jpg)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          position: 'relative',
          display: 'flex',
          alignItems: 'center',
          color: '#fff',
        }}
      >
        <Box
          sx={{
            position: 'absolute',
            inset: 0,
            bgcolor: 'rgba(0,0,0,0.7)',
          }}
        />
        <Box sx={{ position: 'relative', zIndex: 1, px: { xs: 2, md: 10 } }}>
          <Typography variant="h3" fontWeight="bold" mb={2}>
            Visa Policies
          </Typography>
          
          <Breadcrumbs sx={{ mt: 1 }} separator="›">
            <Link underline="hover" href="/" sx={{ color: 'red' }}>
              Home
            </Link>
            <Typography sx={{ color: 'red' }}>Visa Policies</Typography>
          </Breadcrumbs>
        </Box>
      </Box>

      {/* ===== Main Content ===== */}
      <Box
        sx={{
          px: { xs: 2, md: 10 },
          py: 8,
          display: 'flex',
          flexDirection: { xs: 'column', md: 'row' },
          gap: 4,
          bgcolor: '#f8f9fa',
          minHeight: '100vh',
        }}
      >
        {/* ===== Left Sidebar ===== */}
        <Box sx={{ width: { xs: '100%', md: '30%' } }}>
          <Typography variant="h5" fontWeight="bold" mb={3} color="#1d2b40">
            Policy Categories
          </Typography>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            {visaPolicyCategories.map((category, index) => (
              <motion.div
                key={index}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                transition={{ duration: 0.2 }}
              >
                <Card
                  onClick={() => setSelectedCategory(category)}
                  sx={{
                    p: 2.5,
                    backgroundColor: selectedCategory === category ? '#1d2b40' : '#fff',
                    color: selectedCategory === category ? '#fff' : '#333',
                    boxShadow: selectedCategory === category ? 4 : 2,
                    cursor: 'pointer',
                    borderLeft: selectedCategory === category ? '5px solid #ff4c4c' : 'none',
                    transition: 'all 0.3s ease',
                    '&:hover': {
                      backgroundColor: selectedCategory === category ? '#1d2b40' : '#f8f9fa',
                      boxShadow: 3,
                      transform: 'translateX(4px)',
                    },
                  }}
                >
                  <Typography variant="body1" fontWeight="medium">
                    {category}
                  </Typography>
                </Card>
              </motion.div>
            ))}
          </Box>

          {/* ===== Policy Updates Notice ===== */}
          <Card
            sx={{
              p: 3,
              mt: 4,
              backgroundColor: '#fff3cd',
              border: '1px solid #ffeaa7',
              boxShadow: 2,
            }}
          >
            <Typography variant="subtitle1" fontWeight="bold" color="#856404" mb={1}>
              📋 Policy Updates
            </Typography>
            <Typography variant="body2" color="#856404" mb={2}>
              Our visa policies are regularly updated to reflect current regulations. 
              Last updated: January 2025
            </Typography>
            <Button
              size="small"
              onClick={handleScheduleLiveChat}
              sx={{
                color: '#856404',
                borderColor: '#856404',
                '&:hover': {
                  backgroundColor: 'rgba(133, 100, 4, 0.04)',
                  borderColor: '#856404',
                },
              }}
              variant="outlined"
            >
              Schedule Live Chat
            </Button>
          </Card>

          {/* ===== Emergency Contacts ===== */}
          <Card
            sx={{
              p: 3,
              mt: 3,
              backgroundColor: '#e8f5e8',
              border: '1px solid #c8e6c9',
              boxShadow: 2,
            }}
          >
            <Typography variant="subtitle1" fontWeight="bold" color="#2e7d32" mb={1}>
              🚨 Emergency Support
            </Typography>
            <Typography variant="body2" color="#2e7d32" mb={2}>
              24/7 emergency visa support hotline available for urgent policy clarifications.
            </Typography>
            <Typography variant="body2" fontWeight="bold" color="#2e7d32">
              +1 (800) VISA-HELP
            </Typography>
          </Card>
        </Box>

        {/* ===== Right Content ===== */}
        <Box sx={{ flex: 1 }}>
          <motion.div
            key={selectedCategory}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.4 }}
          >
            {/* Policy Header with Hero Section */}
            <Card sx={{ mb: 4, boxShadow: 3, overflow: 'hidden' }}>
              {/* Hero Image Section */}
              <Box sx={{ position: 'relative' }}>
                <Box
                  component="img"
                  src="/VisaDetails.jpg"
                  alt="Visa Policy Hero"
                  sx={{
                    width: '100%',
                    height: { xs: 200, md: 280 },
                    objectFit: 'cover',
                    filter: 'brightness(0.4)',
                  }}
                />
                <Box
                  sx={{
                    position: 'absolute',
                    inset: 0,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'white',
                    textAlign: 'center',
                    p: 3,
                  }}
                >
                  <Box>
                    <Typography variant="h3" fontWeight="bold" mb={2} sx={{ textShadow: '2px 2px 4px rgba(0,0,0,0.8)' }}>
                      {currentPolicy.title}
                    </Typography>
                    <Typography variant="h6" sx={{ opacity: 0.9, maxWidth: 600, mx: 'auto', textShadow: '1px 1px 2px rgba(0,0,0,0.8)' }}>
                      {currentPolicy.description}
                    </Typography>
                  </Box>
                </Box>
              </Box>
              
              {/* Quick Info Cards - 4 in one row */}
              <Box sx={{ p: 4 }}>
                <Grid container spacing={2}>
                  <Grid item xs={12} sm={6} md={3}>
                    <motion.div whileHover={{ scale: 1.05 }} transition={{ duration: 0.2 }}>
                      <Card sx={{ p: 2, textAlign: 'center', backgroundColor: '#fef7f7', border: '2px solid #ffebee', height: '100%' }}>
                        <Box sx={{ fontSize: '1.5rem', mb: 1 }}>⏱️</Box>
                        <Typography variant="caption" color="text.secondary" display="block" mb={1} fontWeight="bold">
                          PROCESSING TIME
                        </Typography>
                        <Typography variant="subtitle1" fontWeight="bold" color="#ff4c4c">
                          {currentPolicy.processingTime}
                        </Typography>
                      </Card>
                    </motion.div>
                  </Grid>
                  <Grid item xs={12} sm={6} md={3}>
                    <motion.div whileHover={{ scale: 1.05 }} transition={{ duration: 0.2 }}>
                      <Card sx={{ p: 2, textAlign: 'center', backgroundColor: '#f3f4f6', border: '2px solid #e5e7eb', height: '100%' }}>
                        <Box sx={{ fontSize: '1.5rem', mb: 1 }}>📅</Box>
                        <Typography variant="caption" color="text.secondary" display="block" mb={1} fontWeight="bold">
                          VALIDITY PERIOD
                        </Typography>
                        <Typography variant="subtitle1" fontWeight="bold" color="#1d2b40">
                          {currentPolicy.validityPeriod}
                        </Typography>
                      </Card>
                    </motion.div>
                  </Grid>
                  <Grid item xs={12} sm={6} md={3}>
                    <motion.div whileHover={{ scale: 1.05 }} transition={{ duration: 0.2 }}>
                      <Card sx={{ p: 2, textAlign: 'center', backgroundColor: '#f0fdf4', border: '2px solid #dcfce7', height: '100%' }}>
                        <Box sx={{ fontSize: '1.5rem', mb: 1 }}>💰</Box>
                        <Typography variant="caption" color="text.secondary" display="block" mb={1} fontWeight="bold">
                          APPLICATION FEES
                        </Typography>
                        <Typography variant="subtitle1" fontWeight="bold" color="#16a34a">
                          {currentPolicy.fees}
                        </Typography>
                      </Card>
                    </motion.div>
                  </Grid>
                  <Grid item xs={12} sm={6} md={3}>
                    <motion.div whileHover={{ scale: 1.05 }} transition={{ duration: 0.2 }}>
                      <Card sx={{ p: 2, textAlign: 'center', backgroundColor: '#f0fdf4', border: '2px solid #dcfce7', height: '100%' }}>
                        <Box sx={{ fontSize: '1.5rem', mb: 1 }}>✅</Box>
                        <Typography variant="caption" color="text.secondary" display="block" mb={1} fontWeight="bold">
                          POLICY STATUS
                        </Typography>
                        <Chip label="Active" color="success" size="small" sx={{ fontWeight: 'bold', fontSize: '0.75rem' }} />
                      </Card>
                    </motion.div>
                  </Grid>
                </Grid>
              </Box>
            </Card>

            {/* Detailed Policy Information */}
            <Box>
              {/* Requirements Accordion */}
              <Accordion 
                expanded={expandedAccordion === 'requirements'} 
                onChange={handleAccordionChange('requirements')}
                sx={{ mb: 2, boxShadow: 2 }}
              >
                <AccordionSummary 
                  expandIcon={<ExpandMoreIcon />}
                  sx={{ 
                    backgroundColor: '#f8f9fa',
                    '& .MuiAccordionSummary-content': {
                      alignItems: 'center',
                    }
                  }}
                >
                  <Typography variant="h6" fontWeight="medium" sx={{ display: 'flex', alignItems: 'center' }}>
                    📋 Required Documents & Eligibility Criteria
                  </Typography>
                </AccordionSummary>
                <AccordionDetails sx={{ p: 3 }}>
                  <Box sx={{ display: 'flex', flexDirection: { xs: 'column', md: 'row' }, gap: 3, mb: 3 }}>
                    <Box sx={{ flex: 1 }}>
                      <Typography variant="body1" color="text.secondary" mb={3}>
                        All applicants must provide the following documentation to ensure compliance with policy requirements:
                      </Typography>
                      <Box>
                        {currentPolicy.requirements.map((req, index) => (
                          <Box key={index} sx={{ display: 'flex', alignItems: 'flex-start', mb: 2.5 }}>
                            <Box
                              sx={{
                                width: 8,
                                height: 8,
                                borderRadius: '50%',
                                backgroundColor: '#ff4c4c',
                                mr: 2.5,
                                mt: 0.75,
                                flexShrink: 0,
                              }}
                            />
                            <Typography variant="body1" sx={{ lineHeight: 1.6 }}>
                              {req}
                            </Typography>
                          </Box>
                        ))}
                      </Box>
                    </Box>
                    <Box sx={{ width: { xs: '100%', md: '300px' } }}>
                      <Card sx={{ overflow: 'hidden', boxShadow: 2 }}>
                        <Box
                          component="img"
                          src="/VisaDetails.jpg"
                          alt="Required Documents"
                          sx={{
                            width: '100%',
                            height: 180,
                            objectFit: 'cover',
                          }}
                        />
                        <Box sx={{ p: 2, backgroundColor: '#f8f9fa' }}>
                          <Typography variant="caption" fontWeight="bold" color="#1d2b40">
                            📋 Document Checklist
                          </Typography>
                          <Typography variant="body2" color="text.secondary" mt={0.5}>
                            Ensure all documents meet the specified requirements before submission
                          </Typography>
                        </Box>
                      </Card>
                    </Box>
                  </Box>
                </AccordionDetails>
              </Accordion>

              {/* Application Process Accordion */}
              <Accordion 
                expanded={expandedAccordion === 'process'} 
                onChange={handleAccordionChange('process')}
                sx={{ mb: 2, boxShadow: 2 }}
              >
                <AccordionSummary 
                  expandIcon={<ExpandMoreIcon />}
                  sx={{ backgroundColor: '#f8f9fa' }}
                >
                  <Typography variant="h6" fontWeight="medium">
                    🔄 Step-by-Step Application Process
                  </Typography>
                </AccordionSummary>
                <AccordionDetails sx={{ p: 3 }}>
                  <Box sx={{ display: 'flex', flexDirection: { xs: 'column', md: 'row' }, gap: 3, mb: 3 }}>
                    <Box sx={{ width: { xs: '100%', md: '280px' }, order: { xs: 2, md: 1 } }}>
                      <Card sx={{ overflow: 'hidden', boxShadow: 2, mb: { xs: 3, md: 0 } }}>
                        <Box
                          component="img"
                          src="/VisaDetails.jpg"
                          alt="Application Process"
                          sx={{
                            width: '100%',
                            height: 160,
                            objectFit: 'cover',
                            filter: 'brightness(0.8)',
                          }}
                        />
                        <Box sx={{ p: 2, backgroundColor: '#f0f9ff' }}>
                          <Typography variant="caption" fontWeight="bold" color="#0369a1">
                            🔄 Process Guide
                          </Typography>
                          <Typography variant="body2" color="text.secondary" mt={0.5}>
                            Follow these steps for successful application completion
                          </Typography>
                        </Box>
                      </Card>
                    </Box>
                    <Box sx={{ flex: 1, order: { xs: 1, md: 2 } }}>
                      <Typography variant="body1" color="text.secondary" mb={3}>
                        Our streamlined application process ensures efficient processing while maintaining 
                        the highest standards of security and compliance with international regulations.
                      </Typography>
                      <Box>
                        {[
                          'Complete comprehensive online application form with accurate information',
                          'Upload all required documents in specified formats (PDF, JPG)',
                          'Pay application fees through secure payment gateway',
                          'Schedule biometric data collection appointment (if required)',
                          'Attend mandatory interview session (if applicable)',
                          'Track application status and await final processing decision',
                        ].map((step, index) => (
                          <Box key={index} sx={{ display: 'flex', alignItems: 'flex-start', mb: 2.5 }}>
                            <Box
                              sx={{
                                width: 32,
                                height: 32,
                                borderRadius: '50%',
                                backgroundColor: '#1d2b40',
                                color: '#fff',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                mr: 3,
                                fontSize: '14px',
                                fontWeight: 'bold',
                                flexShrink: 0,
                              }}
                            >
                              {index + 1}
                            </Box>
                            <Typography variant="body1" sx={{ lineHeight: 1.6, pt: 0.5 }}>
                              {step}
                            </Typography>
                          </Box>
                        ))}
                      </Box>
                    </Box>
                  </Box>
                </AccordionDetails>
              </Accordion>

              {/* Policy Terms Accordion */}
              <Accordion 
                expanded={expandedAccordion === 'terms'} 
                onChange={handleAccordionChange('terms')}
                sx={{ mb: 4, boxShadow: 2 }}
              >
                <AccordionSummary 
                  expandIcon={<ExpandMoreIcon />}
                  sx={{ backgroundColor: '#f8f9fa' }}
                >
                  <Typography variant="h6" fontWeight="medium">
                    📖 Policy Terms, Conditions & Legal Framework
                  </Typography>
                </AccordionSummary>
                <AccordionDetails sx={{ p: 3 }}>
                  <Typography variant="body1" color="text.secondary" mb={3}>
                    These comprehensive policies are subject to change based on governmental regulations, 
                    international agreements, and bilateral treaties. All applicants must comply with the current 
                    terms and conditions at the time of application submission.
                  </Typography>
                  <Typography variant="body1" color="text.secondary" mb={3}>
                    For detailed terms and conditions, including appeal procedures, refund policies, 
                    and legal obligations, please refer to our complete policy documentation or 
                    contact our specialized policy department for detailed clarification.
                  </Typography>
                  <Box sx={{ p: 2, backgroundColor: '#fff3cd', borderRadius: 1, border: '1px solid #ffeaa7' }}>
                    <Typography variant="body2" color="#856404" fontWeight="medium">
                      ⚠️ Important Notice: Policy compliance is mandatory for all applicants. 
                      Non-compliance may result in application rejection or visa cancellation.
                    </Typography>
                  </Box>
                </AccordionDetails>
              </Accordion>
            </Box>

            {/* Call to Action */}
            <Card sx={{ p: 4, backgroundColor: '#fff8f0', border: '2px solid #ffe0b3', boxShadow: 3 }}>
              <Typography variant="h5" fontWeight="bold" mb={2} color="#1d2b40">
                Need Expert Assistance with Policy Information?
              </Typography>
              <Typography variant="body1" color="text.secondary" mb={3} fontSize="1.1rem">
                Our certified policy experts and legal advisors are available to provide personalized guidance, 
                help you understand complex requirements, and ensure your application meets all policy standards.
              </Typography>
              <Box sx={{ display: 'flex', gap: 3, flexWrap: 'wrap' }}>
                <Button
                  variant="contained"
                  size="large"
                  onClick={handleContactPolicyTeam}
                  sx={{
                    backgroundColor: '#ff4c4c',
                    px: 4,
                    py: 1.5,
                    fontSize: '1.1rem',
                    fontWeight: 'bold',
                    '&:hover': { backgroundColor: '#e53935' },
                  }}
                >
                  Contact Policy Team
                </Button>
                <Button
                  variant="outlined"
                  size="large"
                  onClick={handleScheduleLiveChat}
                  sx={{
                    borderColor: '#ff4c4c',
                    color: '#ff4c4c',
                    px: 4,
                    py: 1.5,
                    fontSize: '1.1rem',
                    fontWeight: 'bold',
                    '&:hover': {
                      backgroundColor: 'rgba(255, 76, 76, 0.04)',
                      borderColor: '#ff4c4c',
                    },
                  }}
                >
                  Schedule Live Chat
                </Button>
              </Box>
            </Card>

            {/* Continue to Apply Button */}
            <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
              <Button
                variant="contained"
                size="small"
                onClick={() => navigate('/visaprocess')}
                sx={{
                  backgroundColor: 'hsla(101, 90%, 24%, 1.00)',
                  px: 6,
                  py: 2,
                  fontSize: '1.2rem',
                  fontWeight: 'bold',
                  borderRadius: '2px',
                  boxShadow: 3,
                  '&:hover': { 
                    backgroundColor: '#2d3e5a',
                    transform: 'translateY(-2px)',
                    boxShadow: 6,
                  },
                  transition: 'all 0.3s ease',
                }}
              >
                Continue to Apply Visa
              </Button>
            </Box>
          </motion.div>
        </Box>
      </Box>
    </Box>
  );
};

export default VisaPolicies;