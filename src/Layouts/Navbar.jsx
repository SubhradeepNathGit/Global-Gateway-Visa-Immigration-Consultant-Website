import React, { useState, useEffect } from 'react';
import {
  AppBar,
  Toolbar,
  Box,
  Button,
  Typography,
  IconButton,
  Drawer,
  Menu,
  MenuItem,
  Avatar,
  Badge,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import FlightTakeoffIcon from '@mui/icons-material/FlightTakeoff';
import ExpandLess from '@mui/icons-material/ExpandLess';
import ExpandMore from '@mui/icons-material/ExpandMore';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';
import { Link as RouterLink, useNavigate, useLocation} from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { supabase, getAvatarUrl, getUserRole } from '../Supabase/supabaseClient';
import { useCart } from '../Components/CartProvider';

const navLinks = [
  { label: 'Home', to: '/' },
  { label: 'About Us', to: '/about' },
  { label: 'Countries', to: '/country' },
  {
    label: 'Coaching',
    children: [
      { label: 'IELTS Test', to: '/coachingcards' },
      { label: 'TOEFL Test', to: '/coachingcards' },
      { label: 'PTE Test', to: '/coachingcards' },
      { label: 'Citizenship Test', to: '/coachingcards' },
      { label: 'DET Test', to: '/coachingcards' },
      { label: 'Refugee Advocacy', to: '/coachingcards' },
    ],
  },
  {
    label: 'Apply Visa',
    children: [
      { label: 'Student Visa', to: '/visaprocess' },
      { label: 'Tourist Visa', to: '/visaprocess' },
      { label: 'Family Visa', to: '/visaprocess' },
      { label: 'Resident Visa', to: '/visaprocess' },
      { label: 'Working Visa', to: '/visaprocess' },
      { label: 'Business Visa', to: '/visaprocess' },
    ],
  },
  { label: 'Get in Touch', to: '/contact' },
];

const dropdownVariants = {
  hidden: { opacity: 0, y: -10 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.25, ease: 'easeOut' },
  },
  exit: { opacity: 0, y: -10, transition: { duration: 0.2 } },
};

const Navbar = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const [scrolled, setScrolled] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState(null);
  const [user, setUser] = useState(null);
  const [userRole, setUserRole] = useState(null);
  const [avatarUrl, setAvatarUrl] = useState('');
  const [anchorEl, setAnchorEl] = useState(null);
  const [rightClickedLink, setRightClickedLink] = useState(null);
  const [clickedLink, setClickedLink] = useState(null);

  const navigate = useNavigate();
  const location = useLocation();

  // Use the cart context
  const { allCartItems, openDrawer } = useCart();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const getUser = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (session) {
        setUser(session.user);
        // Get user role when user is set
        try {
          const role = await getUserRole(session.user.id);
          setUserRole(role);
        } catch (error) {
          console.error('Error fetching user role:', error);
          setUserRole(null);
        }
      } else {
        setUser(null);
        setUserRole(null);
      }
    };
    getUser();

    const { data: listener } = supabase.auth.onAuthStateChange(async (_event, session) => {
      if (session?.user) {
        setUser(session.user);
        // Get user role when user is set
        try {
          const role = await getUserRole(session.user.id);
          setUserRole(role);
        } catch (error) {
          console.error('Error fetching user role:', error);
          setUserRole(null);
        }
      } else {
        setUser(null);
        setUserRole(null);
      }
    });

    return () => {
      listener.subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    const fetchAvatar = async () => {
      if (!user) return;
      const { data } = await supabase
        .from('users')
        .select('avatar_url')
        .eq('id', user.id)
        .single();

      if (data?.avatar_url) {
        try {
          const url = await getAvatarUrl(data.avatar_url);
          setAvatarUrl(url || '/default-avatar.png');
        } catch {
          setAvatarUrl('/default-avatar.png');
        }
      } else {
        setAvatarUrl('/default-avatar.png');
      }
    };

    fetchAvatar();
  }, [user]);

  const handleDropdownToggle = (label) => {
    setOpenDropdown(prev => (prev === label ? null : label));
  };

  const handleDrawerToggle = () => {
    setDrawerOpen(prev => !prev);
    setOpenDropdown(null);
  };

  const handleMenu = (e) => setAnchorEl(e.currentTarget);
  const handleClose = () => setAnchorEl(null);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setUser(null);
    setUserRole(null);
    handleClose();
    navigate('/');
  };

  const handleRightClick = (e, label) => {
    e.preventDefault();
    setRightClickedLink(label);
  };

  // Determine dashboard route based on user role
  const getDashboardRoute = () => {
    return userRole === 'admin' ? '/admin' : '/dashboard';
  };

  return (
    <>
      <AppBar
        position="fixed"
        elevation={scrolled ? 4 : 0}
        sx={{
          backgroundColor: scrolled ? 'rgba(0,0,0,0.6)' : 'transparent',
          backdropFilter: scrolled ? 'blur(10px)' : 'none',
          transition: 'background-color 0.4s ease',
          px: 4,
          py: 1,
          boxShadow: 'none',
          color: 'white',
        }}
      >
        <Toolbar sx={{ justifyContent: 'space-between' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <FlightTakeoffIcon sx={{ fontSize: '30px', color: 'white' }} />
            <Typography variant="h5" sx={{ fontWeight: 'bold', fontSize: '25px', letterSpacing: 1 }}>
              Global Gateway
            </Typography>
          </Box>

          {!isMobile && (
            <Box sx={{ display: 'flex', gap: 3, alignItems: 'center' }}>
              {navLinks.map((link) =>
                link.children ? (
                  <Box key={link.label} sx={{ position: 'relative' }}>
                    <Button
                      onClick={() => {
                        setClickedLink(link.label);
                        handleDropdownToggle(link.label);
                      }}
                      onContextMenu={(e) => handleRightClick(e, link.label)}
                      sx={{
                        color:
                          clickedLink === link.label || rightClickedLink === link.label
                            ? 'red'
                            : 'white',
                        fontWeight: 500,
                        fontSize: '15px',
                        textTransform: 'none',
                        position: 'relative',
                        '&::after': {
                          content: '""',
                          position: 'absolute',
                          width: 0,
                          height: '2px',
                          bottom: 0,
                          left: 0,
                          backgroundColor: 'red',
                          transition: 'width 0.3s ease',
                        },
                        '&:hover::after': {
                          width: '100%',
                        },
                      }}
                    >
                      {link.label} {openDropdown === link.label ? <ExpandLess /> : <ExpandMore />}
                    </Button>
                    <AnimatePresence>
                      {openDropdown === link.label && (
                        <motion.div
                          initial="hidden"
                          animate="visible"
                          exit="exit"
                          variants={dropdownVariants}
                          style={{
                            position: 'absolute',
                            top: '100%',
                            left: 0,
                            backgroundColor: 'rgba(0, 0, 0, 0.6)',
                            minWidth: '160px',
                            boxShadow: '0 4px 12px rgba(0,0,0,0.2)',
                            zIndex: 20,
                            borderRadius: '6px',
                          }}
                        >
                          {link.children.map((sub) => (
                            <Button
                              key={sub.label}
                              component={RouterLink}
                              to={sub.to}
                              fullWidth
                              onClick={() => setOpenDropdown(null)}
                              sx={{
                                justifyContent: 'flex-start',
                                px: 2,
                                py: 1,
                                color: 'white',
                                textTransform: 'none',
                                fontWeight: 500,
                              }}
                            >
                              {sub.label}
                            </Button>
                          ))}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </Box>
                ) : (
                  <Button
                    key={link.label}
                    component={RouterLink}
                    to={link.to}
                    onClick={() => setClickedLink(link.label)}
                    onContextMenu={(e) => handleRightClick(e, link.label)}
                    sx={{
                      color:
                        clickedLink === link.label || rightClickedLink === link.label
                          ? 'red'
                          : 'white',
                      fontWeight: 500,
                      fontSize: '15px',
                      textTransform: 'none',
                      position: 'relative',
                      '&::after': {
                        content: '""',
                        position: 'absolute',
                        width: 0,
                        height: '2px',
                        bottom: 0,
                        left: 0,
                        backgroundColor: 'red',
                        transition: 'width 0.3s ease',
                      },
                      '&:hover::after': {
                        width: '100%',
                      },
                    }}
                  >
                    {link.label}
                  </Button>
                )
              )}

              {/* Cart Icon - Only show when user is logged in */}
              {user && (
                <IconButton 
                  color="inherit" 
                  onClick={openDrawer}
                  sx={{
                    color: 'white',
                    '&:hover': {
                      backgroundColor: 'rgba(255, 255, 255, 0.1)',
                    },
                  }}
                >
                  <Badge 
                    badgeContent={allCartItems.length} 
                    color="error"
                    sx={{
                      '& .MuiBadge-badge': {
                        fontSize: '0.75rem',
                        height: '18px',
                        minWidth: '18px',
                      },
                    }}
                  >
                    <ShoppingCartIcon />
                  </Badge>
                </IconButton>
              )}

              {user ? (
                <>
                  <IconButton onClick={handleMenu}>
                    <Avatar src={avatarUrl || '/default-avatar.png'} alt="Profile" />
                  </IconButton>
                  <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={handleClose} PaperProps={{
    sx: {
      backgroundColor: 'rgba(0,0,0,0.6)', // fully transparent
      color:'white' // remove shadow
    },
  }}>
                    <MenuItem component={RouterLink} to={getDashboardRoute()} onClick={handleClose}
                    >
                      {userRole === 'admin' ? 'Admin Dashboard' : 'Dashboard'}
                    </MenuItem>
                    <MenuItem component={RouterLink} to="/cart" onClick={handleClose}>My Cart</MenuItem>
                    <MenuItem onClick={handleLogout}>Logout</MenuItem>
                  </Menu>
                </>
              ) : (
                <Button component={RouterLink} to="/signup" sx={{ color: 'white' }}>
                  Sign in 
                </Button>
              )}
            </Box>
          )}

          {isMobile && (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              {/* Mobile Cart Icon - Only show when user is logged in */}
              {user && (
                <IconButton 
                  color="inherit" 
                  onClick={openDrawer}
                  sx={{
                    color: 'white',
                    '&:hover': {
                      backgroundColor: 'rgba(255, 255, 255, 0.1)',
                    },
                  }}
                >
                  <Badge 
                    badgeContent={allCartItems.length} 
                    color="error"
                    sx={{
                      '& .MuiBadge-badge': {
                        fontSize: '0.75rem',
                        height: '18px',
                        minWidth: '18px',
                      },
                    }}
                  >
                    <ShoppingCartIcon />
                  </Badge>
                </IconButton>
              )}
              
              <IconButton color="inherit" onClick={handleDrawerToggle}>
                <MenuIcon />
              </IconButton>
            </Box>
          )}
        </Toolbar>
      </AppBar>

      {/* Mobile Navigation Drawer */}
      <Drawer anchor="left" open={drawerOpen} onClose={handleDrawerToggle}
      PaperProps={{
    sx: {
      backgroundColor: 'rgba(0,0,0,0.7)',
      color: 'red',
    },
  }}>
        <Box sx={{ width: 280, p: 2 }}>
          {/* Add your mobile drawer content here */}
          <Typography variant="h6" sx={{ mb: 2 , fontWeight: 'bold'}}>
            Global Gateway
          </Typography>
          {navLinks.map((link) => (
            <Box key={link.label} sx={{ mb: 1 }}>
              {link.children ? (
                <Box>
                  <Button
                    fullWidth
                    onClick={() => handleDropdownToggle(link.label)}
                    sx={{
                      justifyContent: 'space-between',
                      textTransform: 'none',
                      color: 'white',
                     
                    }}
                  >
                    {link.label}
                    {openDropdown === link.label ? <ExpandLess /> : <ExpandMore />}
                  </Button>
                  {openDropdown === link.label && (
                    <Box sx={{ pl: 2 }}>
                      {link.children.map((sub) => (
                        <Button
                          key={sub.label}
                          component={RouterLink}
                          to={sub.to}
                          fullWidth
                          onClick={handleDrawerToggle}
                          sx={{
                            justifyContent: 'flex-start',
                            textTransform: 'none',
                            color: 'text.secondary',
                          }}
                        >
                          {sub.label}
                        </Button>
                      ))}
                    </Box>
                  )}
                </Box>
              ) : (
                <Button
                  component={RouterLink}
                  to={link.to}
                  fullWidth
                  onClick={handleDrawerToggle}
                  sx={{
                    justifyContent: 'flex-start',
                    textTransform: 'none',
                    color: 'white',
                  }}
                >
                  {link.label}
                </Button>
              )}
            </Box>
          ))}
          
          {user ? (
            <Box sx={{ mt: 2, pt: 2, borderTop: '1px solid #eee' }}>
              <Button
                component={RouterLink}
                to={getDashboardRoute()}
                fullWidth
                onClick={handleDrawerToggle}
                sx={{ mb: 1, justifyContent: 'flex-start', textTransform: 'none' }}
              >
                {userRole === 'admin' ? 'Admin Dashboard' : 'Dashboard'}
              </Button>
              <Button
                component={RouterLink}
                to="/cart"
                fullWidth
                onClick={handleDrawerToggle}
                sx={{ mb: 1, justifyContent: 'flex-start', textTransform: 'none' }}
              >
                My Cart
              </Button>
              <Button
                onClick={() => {
                  handleLogout();
                  handleDrawerToggle();
                }}
                fullWidth
                sx={{ justifyContent: 'flex-start', textTransform: 'none', color: 'error.main' }}
              >
                Logout
              </Button>
            </Box>
          ) : (
            <Button
              component={RouterLink}
              to="/signup"
              fullWidth
              onClick={handleDrawerToggle}
              sx={{ mt: 2, textTransform: 'none' }}
            >
              Sign in
            </Button>
          )}
        </Box>
      </Drawer>
    </>
  );
};

export default Navbar;