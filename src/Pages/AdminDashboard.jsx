import React, { useState, useEffect } from 'react';
import {
  Box, Container, Grid, Card, CardContent, Typography, Button, TextField, 
  Select, FormControl, InputLabel, MenuItem, Dialog, DialogTitle, DialogContent, 
  DialogActions, Paper, Chip, IconButton, AppBar, Toolbar, Avatar, Breadcrumbs,
  useTheme, createTheme, ThemeProvider, CssBaseline, InputAdornment, Tabs, Tab,
  Switch, FormControlLabel, Link, Divider
} from '@mui/material';
import {
  Dashboard, People, FlightTakeoff, School, AttachMoney, Add, Search, 
  Visibility, Edit, Delete, DarkMode, LightMode, TrendingUp, FilterList,
  Home, Analytics, Business
} from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { red } from '@mui/material/colors';

// Theme Configuration
const createAppTheme = (darkMode) => createTheme({
  palette: {
    mode: darkMode ? 'dark' : 'light',
    primary: { main: '#6366f1' },
    secondary: { main: '#8b5cf6' },
    success: { main: '#10b981' },
    warning: { main: '#f59e0b' },
    error: { main: '#ef4444' },
    background: { 
      default: darkMode ? '#0f0f23' : '#f8fafc',
      paper: darkMode ? '#1a1a2e' : '#ffffff'
    }
  },
  typography: { 
    fontFamily: '"Inter", "Roboto", "Segoe UI", sans-serif',
    h3: { fontWeight: 700 },
    h4: { fontWeight: 700 },
    h5: { fontWeight: 600 },
    h6: { fontWeight: 600 }
  },
  shape: { borderRadius: 16 },
  components: {
    MuiCard: { 
      styleOverrides: { 
        root: { 
          boxShadow: darkMode 
            ? '0 8px 32px rgba(0, 0, 0, 0.3)' 
            : '0 8px 32px rgba(0, 0, 0, 0.08)',
          border: darkMode ? '1px solid rgba(255, 255, 255, 0.1)' : '1px solid rgba(0, 0, 0, 0.05)',
          backdropFilter: 'blur(10px)',
        } 
      } 
    },
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          fontWeight: 600,
          borderRadius: 12,
          padding: '10px 24px'
        }
      }
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: 'none'
        }
      }
    }
  }
});

const AdminDashboard = () => {
  const [darkMode, setDarkMode] = useState(false);
  const [activeTab, setActiveTab] = useState(0);
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState('visa');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [formData, setFormData] = useState({});

  const theme = createAppTheme(darkMode);

  // Mock data with more realistic values
  const [data, setData] = useState({
    stats: { users: 1247, visas: 89, courses: 23, revenue: 45690 },
    visas: [
      { id: 1, type: 'Student Visa', country: 'USA', status: 'approved', applicant: 'Alice Johnson', date: '2024-01-15' },
      { id: 2, type: 'Work Visa', country: 'Canada', status: 'pending', applicant: 'Bob Smith', date: '2024-01-18' },
      { id: 3, type: 'Tourist Visa', country: 'UK', status: 'processing', applicant: 'Charlie Brown', date: '2024-01-20' },
      { id: 4, type: 'Business Visa', country: 'Australia', status: 'approved', applicant: 'Diana Prince', date: '2024-01-22' },
      { id: 5, type: 'Transit Visa', country: 'Germany', status: 'rejected', applicant: 'John Doe', date: '2024-01-25' }
    ],
    courses: [
      { id: 1, title: 'Citizenship Test', Applied: 120, status: 'active' },
      { id: 2, title: 'ITOT Test', Applied: 89, status: 'active' },
      { id: 3, title: 'English Test' , students: 156, status: 'draft' },
      { id: 4, title: 'Refugee Policy Test', Applied: 67, status: 'active' },

    ]
  });

  // Chart data
  const chartData = [
    { name: 'Jan', visas: 45, courses: 12, revenue: 8500 },
    { name: 'Feb', visas: 52, courses: 15, revenue: 9200 },
    { name: 'Mar', visas: 48, courses: 18, revenue: 10100 },
    { name: 'Apr', visas: 61, courses: 22, revenue: 11800 },
    { name: 'May', visas: 67, courses: 19, revenue: 12600 },
    { name: 'Jun', visas: 89, courses: 23, revenue: 15400 }
  ];

  const pieData = [
    { name: 'Approved', value: 45, color: '#10b981' },
    { name: 'Pending', value: 28, color: '#f59e0b' },
    { name: 'Processing', value: 16, color: '#3b82f6' },
    { name: 'Rejected', value: 11, color: '#ef4444' }
  ];

  // Animation variants for charts and boxes only
  const chartAnimation = {
    initial: { opacity: 0, scale: 0.9 },
    animate: { opacity: 1, scale: 1 },
    transition: { duration: 0.6, ease: "easeOut" }
  };

  const boxAnimation = {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.5, ease: "easeOut" }
  };

  // Handlers
  const handleSubmit = (e) => {
    e.preventDefault();
    const newItem = { 
      id: Date.now(), 
      ...formData, 
      date: new Date().toISOString().split('T')[0],
      status: formData.status || (modalType === 'visa' ? 'pending' : 'draft')
    };
    
    if (modalType === 'visa') {
      setData(prev => ({ ...prev, visas: [...prev.visas, newItem] }));
    } else {
      setData(prev => ({ ...prev, courses: [...prev.courses, { ...newItem, students: 0 }] }));
    }
    
    setShowModal(false);
    setFormData({});
  };

  const getStatusColor = (status) => {
    const colors = {
      approved: 'success', active: 'success',
      pending: 'warning', processing: 'info',
      draft: 'default', rejected: 'error'
    };
    return colors[status] || 'default';
  };

  const StatCard = ({ icon: Icon, label, value, change, color, delay = 0 }) => (
    <Grid item xs={12} sm={6} lg={3}>
      <motion.div {...boxAnimation} style={{ transitionDelay: `${delay * 100}ms` }}>
        <Card sx={{ 
          height: '100%', 
          background: darkMode 
            ? `linear-gradient(135deg, ${color}20, ${color}10)` 
            : `linear-gradient(135deg, ${color}15, ${color}05)`,
          position: 'relative',
          overflow: 'hidden'
        }}>
          <CardContent sx={{ p: 3, position: 'relative', zIndex: 2 }}>
            <Box display="flex" justifyContent="space-between" alignItems="flex-start">
              <Box sx={{ flex: 1 }}>
                <Typography variant="body2" color="textSecondary" fontWeight={500} gutterBottom>
                  {label}
                </Typography>
                <Typography variant="h4" fontWeight={700} sx={{ mb: 1, lineHeight: 1.2 }}>
                  {typeof value === 'number' && value > 1000 ? `${(value/1000).toFixed(1)}K` : value}
                </Typography>
                <Box display="flex" alignItems="center" gap={0.5}>
                  <TrendingUp sx={{ fontSize: 16, color: 'success.main' }} />
                  <Typography variant="body2" color="success.main" fontWeight={600}>
                    {change}
                  </Typography>
                </Box>
              </Box>
              <Box sx={{ 
                p: 2, 
                borderRadius: 3, 
                backgroundColor: `${color}30`,
                backdropFilter: 'blur(10px)'
              }}>
                <Icon sx={{ fontSize: 32, color }} />
              </Box>
            </Box>
          </CardContent>
        </Card>
      </motion.div>
    </Grid>
  );

  const DataModal = () => (
    <Dialog 
      open={showModal} 
      onClose={() => setShowModal(false)} 
      maxWidth="md" 
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: 3,
          backgroundImage: 'none'
        }
      }}
    >
      <DialogTitle sx={{ pb: 2 }}>
        <Typography variant="h5" fontWeight={600}>
          Add New {modalType === 'visa' ? 'Visa Application' : 'Course'}
        </Typography>
      </DialogTitle>
      <DialogContent sx={{ px: 3, py: 2 }}>
        <Grid container spacing={3} sx={{ mt: 0.5 }}>
          {modalType === 'visa' ? (
            <>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Visa Type"
                  variant="outlined"
                  value={formData.type || ''}
                  onChange={(e) => setFormData({...formData, type: e.target.value})}
                  required
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Country"
                  variant="outlined"
                  value={formData.country || ''}
                  onChange={(e) => setFormData({...formData, country: e.target.value})}
                  required
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <FormControl fullWidth required>
                  <InputLabel>Status</InputLabel>
                  <Select
                    value={formData.status || ''}
                    onChange={(e) => setFormData({...formData, status: e.target.value})}
                    label="Status"
                  >
                    <MenuItem value="approved">Approved</MenuItem>
                    <MenuItem value="pending">Pending</MenuItem>
                    <MenuItem value="processing">Processing</MenuItem>
                    <MenuItem value="rejected">Rejected</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Applicant Name"
                  variant="outlined"
                  value={formData.applicant || ''}
                  onChange={(e) => setFormData({...formData, applicant: e.target.value})}
                  required
                />
              </Grid>
            </>
          ) : (
            <>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Course Title"
                  variant="outlined"
                  value={formData.title || ''}
                  onChange={(e) => setFormData({...formData, title: e.target.value})}
                  required
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Duration"
                  variant="outlined"
                  placeholder="e.g., 3 months"
                  value={formData.duration || ''}
                  onChange={(e) => setFormData({...formData, duration: e.target.value})}
                  required
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Price"
                  variant="outlined"
                  type="number"
                  value={formData.price || ''}
                  onChange={(e) => setFormData({...formData, price: Number(e.target.value)})}
                  InputProps={{ startAdornment: <InputAdornment position="start">$</InputAdornment> }}
                  required
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Course Description"
                  variant="outlined"
                  multiline
                  rows={3}
                  value={formData.description || ''}
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                />
              </Grid>
            </>
          )}
        </Grid>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 3, pt: 2, gap: 1 }}>
        <Button onClick={() => setShowModal(false)} variant="outlined" size="large">
          Cancel
        </Button>
        <Button onClick={handleSubmit} variant="contained" size="large">
          Add {modalType === 'visa' ? 'Visa' : 'Course'}
        </Button>
      </DialogActions>
    </Dialog>
  );

  const DataTable = ({ items, type }) => {
    const filteredItems = items.filter(item => {
      const matchesSearch = Object.values(item).some(value => 
        value.toString().toLowerCase().includes(searchTerm.toLowerCase())
      );
      const matchesFilter = filterStatus === 'all' || item.status === filterStatus;
      return matchesSearch && matchesFilter;
    });

    return (
      <Paper elevation={0} sx={{ 
        p: 4, 
        borderRadius: 3,
        border: theme => `1px solid ${theme.palette.divider}`,
        backgroundImage: 'none'
      }}>
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={4} flexWrap="wrap" gap={2}>
          <Box>
            <Typography variant="h5" fontWeight={600} gutterBottom>
              {type === 'visa' ? 'Visa Applications' : 'Courses'}
            </Typography>
            <Typography variant="body2" color="textSecondary">
              Manage your {type === 'visa' ? 'visa applications' : 'courses'} efficiently
            </Typography>
          </Box>
          <Button
            variant="contained"
            startIcon={<Add />}
            onClick={() => { setModalType(type); setShowModal(true); }}
            size="large"
            sx={{ minWidth: 'auto' }}
          >
            Add {type === 'visa' ? 'Visa' : 'Course'}
          </Button>
        </Box>

        <Grid container spacing={3} mb={4}>
          <Grid item xs={12} md={8}>
            <TextField
              fullWidth
              size="medium"
              placeholder={`Search ${type}s...`}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              InputProps={{ 
                startAdornment: <InputAdornment position="start"><Search /></InputAdornment> 
              }}
            />
          </Grid>
          <Grid item xs={12} md={4}>
            <FormControl fullWidth size="medium">
              <InputLabel>Filter by Status</InputLabel>
              <Select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                label="Filter by Status"
                startAdornment={<FilterList />}
              >
                <MenuItem value="all">All Status</MenuItem>
                <MenuItem value="active">Active</MenuItem>
                <MenuItem value="pending">Pending</MenuItem>
                <MenuItem value="approved">Approved</MenuItem>
                <MenuItem value="processing">Processing</MenuItem>
                <MenuItem value="rejected">Rejected</MenuItem>
              </Select>
            </FormControl>
          </Grid>
        </Grid>

        <Grid container spacing={3}>
          {filteredItems.map((item, index) => (
            <Grid item xs={12} sm={6} lg={4} key={item.id}>
              <Card variant="outlined" sx={{ 
                height: '100%', 
                borderRadius: 3,
                transition: 'all 0.3s ease',
                '&:hover': {
                  boxShadow: theme => theme.shadows[8],
                  transform: 'translateY(-4px)'
                }
              }}>
                <CardContent sx={{ p: 3 }}>
                  <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={2}>
                    <Typography variant="h6" fontWeight={600} sx={{ flex: 1, pr: 1 }}>
                      {type === 'visa' ? item.type : item.title}
                    </Typography>
                    <Chip 
                      label={item.status} 
                      color={getStatusColor(item.status)}
                      size="small"
                      sx={{ textTransform: 'capitalize', fontWeight: 500 }}
                    />
                  </Box>
                  
                  {type === 'visa' ? (
                    <Box sx={{ mb: 3 }}>
                      <Box display="flex" alignItems="center" mb={1}>
                        <Business sx={{ fontSize: 16, mr: 1, color: 'text.secondary' }} />
                        <Typography variant="body2" color="textSecondary">
                          {item.country}
                        </Typography>
                      </Box>
                      <Typography variant="body2" color="textSecondary" gutterBottom>
                        👤 {item.applicant}
                      </Typography>
                      <Typography variant="caption" color="textSecondary">
                        Applied: {item.date}
                      </Typography>
                    </Box>
                  ) : (
                    <Box sx={{ mb: 3 }}>
                      <Typography variant="body2" color="textSecondary" gutterBottom>
                        ⏱️ {item.duration}
                      </Typography>
                      <Typography variant="h6" color="success.main" gutterBottom fontWeight={600}>
                        ${item.price}
                      </Typography>
                      <Typography variant="body2" color="textSecondary">
                        👥 {item.students} students enrolled
                      </Typography>
                    </Box>
                  )}
                  
                  <Divider sx={{ my: 2 }} />
                  
                  <Box display="flex" justifyContent="center" gap={1}>
                    <IconButton size="small" color="primary" sx={{ borderRadius: 2 }}>
                      <Visibility />
                    </IconButton>
                    <IconButton size="small" color="info" sx={{ borderRadius: 2 }}>
                      <Edit />
                    </IconButton>
                    <IconButton size="small" color="error" sx={{ borderRadius: 2 }}>
                      <Delete />
                    </IconButton>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>

        {filteredItems.length === 0 && (
          <Box textAlign="center" py={8}>
            <Typography variant="h6" color="textSecondary" gutterBottom>
              No {type}s found
            </Typography>
            <Typography variant="body2" color="textSecondary">
              Try adjusting your search or filter criteria
            </Typography>
          </Box>
        )}
      </Paper>
    );
  };

  const ChartsSection = () => (
    <Grid container spacing={4}>
      <Grid item xs={12} lg={8}>
        <motion.div {...chartAnimation}>
          <Paper elevation={0} sx={{ 
            p: 4, 
            borderRadius: 3,
            border: theme => `1px solid ${theme.palette.divider}`,
            backgroundImage: 'none'
          }}>
            <Box mb={3}>
              <Box display="flex" alignItems="center" mb={1}>
                <Analytics sx={{ mr: 1, color: 'primary.main' }} />
                <Typography variant="h5" fontWeight={600}>
                  Revenue & Applications Trend
                </Typography>
              </Box>
              <Typography variant="body2" color="textSecondary">
                Track your monthly performance metrics
              </Typography>
            </Box>
            <ResponsiveContainer width="100%" height={350}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke={darkMode ? '#374151' : '#e5e7eb'} />
                <XAxis 
                  dataKey="name" 
                  stroke={darkMode ? '#9ca3af' : '#6b7280'}
                  fontSize={12}
                />
                <YAxis 
                  stroke={darkMode ? '#9ca3af' : '#6b7280'}
                  fontSize={12}
                />
                <Tooltip 
                  contentStyle={{
                    backgroundColor: darkMode ? '#1f2937' : '#ffffff',
                    border: `1px solid ${darkMode ? '#374151' : '#e5e7eb'}`,
                    borderRadius: 8
                  }}
                />
                <Line 
                  type="monotone" 
                  dataKey="visas" 
                  stroke="#6366f1" 
                  strokeWidth={3} 
                  name="Visa Applications"
                  dot={{ fill: '#6366f1', strokeWidth: 2, r: 4 }}
                />
                <Line 
                  type="monotone" 
                  dataKey="revenue" 
                  stroke="#8b5cf6" 
                  strokeWidth={3} 
                  name="Revenue ($)"
                  dot={{ fill: '#8b5cf6', strokeWidth: 2, r: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </Paper>
        </motion.div>
      </Grid>

      <Grid item xs={12} lg={4}>
        <motion.div {...chartAnimation} style={{ height: '100%' }}>
          <Paper elevation={0} sx={{ 
            p: 4, 
            borderRadius: 3, 
            height: '100%',
            border: theme => `1px solid ${theme.palette.divider}`,
            backgroundImage: 'none'
          }}>
            <Box mb={3}>
              <Typography variant="h5" fontWeight={600} gutterBottom>
                Visa Status Distribution
              </Typography>
              <Typography variant="body2" color="textSecondary">
                Current application statuses
              </Typography>
            </Box>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={120}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{
                    backgroundColor: darkMode ? '#1f2937' : '#ffffff',
                    border: `1px solid ${darkMode ? '#374151' : '#e5e7eb'}`,
                    borderRadius: 8
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
            <Box mt={2}>
              <Grid container spacing={2}>
                {pieData.map((entry, index) => (
                  <Grid item xs={6} key={index}>
                    <Box display="flex" alignItems="center" gap={1}>
                      <Box
                        sx={{
                          width: 12,
                          height: 12,
                          borderRadius: '50%',
                          backgroundColor: entry.color
                        }}
                      />
                      <Typography variant="caption" color="textSecondary">
                        {entry.name} ({entry.value})
                      </Typography>
                    </Box>
                  </Grid>
                ))}
              </Grid>
            </Box>
          </Paper>
        </motion.div>
      </Grid>
    </Grid>
  );

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
        {/* ---------- Top Banner ---------- */}
          <Box
  sx={{
    height: { xs: 200, sm: 250, md: 300 },
    backgroundImage: 'url(/PageBanner.jpg)',
    backgroundSize: 'cover',
    backgroundPosition: 'center',
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: '#fff',
    overflow: 'hidden', // Important for blur effect
  }}
>
  {/* Dark Blurry Overlay */}
  <Box
    sx={{
      position: 'absolute',
      top: 0,
      left: 0,
      width: '100%',
      height: '100%',
      backgroundColor: 'rgba(0, 0, 0, 0.7)', // dark overlay
      backdropFilter: 'blur(10px)',           // blur effect
      WebkitBackdropFilter: 'blur(5px)',     // Safari support
      zIndex: 1,
    }}
  />
          <Container maxWidth="xl" sx={{ position: 'relative', zIndex: 2 }}>
            <Typography variant="h3" fontWeight="bold" gutterBottom  sx={{ color: 'darkred', marginLeft: 4 }} >
              Admin Dashboard
            </Typography>
          
            <Breadcrumbs sx={{ color: 'rgba(255,255,255,0.8)' }} separator="›">
              <Link underline="hover" href="/" sx={{ 
                color: 'rgba(255,255,255,0.8)', 
                display: 'flex', 
                alignItems: 'center',
                '&:hover': { color: '#fff' }
              }}>
                <Home sx={{ ml: 4, mr: 0.5, fontSize: 16, color: 'red' }} />
                Home
              </Link>
              <Typography sx={{ color: '#fff', fontWeight: 500 }}>Admin Dashboard</Typography>
            </Breadcrumbs>
          </Container>
        </Box>

        {/* Navigation Bar */}
        <AppBar position="static" color="default" elevation={0} sx={{ 
          bgcolor: 'background.paper',
          borderBottom: theme => `1px solid ${theme.palette.divider}`
        }}>
          <Container maxWidth="xl">
            <Toolbar sx={{ px: { xs: 0, sm: 2 } }}>
              <Dashboard sx={{ mr: 2, color: 'primary.main' }} />
              <Typography variant="h6" fontWeight={600} sx={{ flexGrow: 1 }}>
                Control Panel
              </Typography>
              <Box display="flex" alignItems="center" gap={2}>
                <Box display="flex" alignItems="center" sx={{ 
                  bgcolor: darkMode ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)',
                  borderRadius: 2,
                  p: 0.5
                }}>
                  <LightMode sx={{ 
                    fontSize: 20, 
                    color: !darkMode ? 'primary.main' : 'text.secondary',
                    mx: 0.5
                  }} />
                  <Switch 
                    checked={darkMode} 
                    onChange={() => setDarkMode(!darkMode)}
                    size="small"
                  />
                  <DarkMode sx={{ 
                    fontSize: 20, 
                    color: darkMode ? 'primary.main' : 'text.secondary',
                    mx: 0.5
                  }} />
                </Box>
                
              </Box>
            </Toolbar>
          </Container>
        </AppBar>

        <Container maxWidth="xl" sx={{ py: 6 }}>
          <Box textAlign="center" mb={5}>
            <Typography variant="h4" fontWeight={700} gutterBottom>
              Dashboard Overview
            </Typography>
            <Typography variant="body1" color="textSecondary" sx={{ maxWidth: 600, mx: 'auto' }}>
              Monitor your platform performance and manage applications efficiently with our comprehensive analytics suite
            </Typography>
          </Box>

          <Box display="flex" justifyContent="center" mb={5}>
            <Tabs 
              value={activeTab} 
              onChange={(_, v) => setActiveTab(v)}
              variant="scrollable"
              scrollButtons="auto"
              sx={{
                '& .MuiTab-root': {
                  minWidth: 120,
                  fontWeight: 500,
                  fontSize: '0.95rem'
                }
              }}
            >
              <Tab label="📊 Overview" />
              <Tab label="✈️ Visa Applications" />
              <Tab label="🎓 Courses" />
            </Tabs>
          </Box>

          <AnimatePresence mode="wait">
            {activeTab === 0 && (
              <Box key="overview">
                <Grid container spacing={4} sx={{ mb: 6 }}>
                  <StatCard
                    icon={People}
                    label="Total Users"
                    value={data.stats.users}
                    change="+12%"
                    color="#6366f1"
                    delay={0}
                  />
                  <StatCard
                    icon={FlightTakeoff}
                    label="Visa Applications"
                    value={data.stats.visas}
                    change="+8%"
                    color="#10b981"
                    delay={0.1}
                  />
                  <StatCard
                    icon={School}
                    label="Active Courses"
                    value={data.stats.courses}
                    change="+15%"
                    color="#8b5cf6"
                    delay={0.2}
                  />
                  <StatCard
                    icon={AttachMoney}
                    label="Monthly Revenue"
                    value={`${data.stats.revenue}`}
                    change="+23%"
                    color="#f59e0b"
                    delay={0.3}
                  />
                </Grid>
                <ChartsSection />
              </Box>
            )}

            {activeTab === 1 && (
              <Box key="visas">
                <DataTable items={data.visas} type="visa" />
              </Box>
            )}

            {activeTab === 2 && (
              <Box key="courses">
                <DataTable items={data.courses} type="course" />
              </Box>
            )}
          </AnimatePresence>
        </Container>

        <DataModal />
      </Box>
    </ThemeProvider>
  );
};

export default AdminDashboard;