import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Button,
  TextField,
  Typography,
  IconButton,
  Alert,
  CircularProgress,
  useTheme,
} from '@mui/material';
import { Facebook, Google, LinkedIn, Visibility, VisibilityOff } from '@mui/icons-material';
import { motion } from 'framer-motion';
import { supabase, createUserProfile, getUserRole } from '../Supabase/supabaseClient';

const MotionBox = motion(Box);

// ...imports remain the same

const AuthForm = () => {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const navigate = useNavigate();

  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [signupStep, setSignupStep] = useState('form');
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('info');
  const [showSignupPrompt, setShowSignupPrompt] = useState(false);
  const [showPassword, setShowPassword] = useState(false); // Add this state

  const textFieldStyles = {
    width: '100%',
    '& label': { color: 'white' },
    '& label.Mui-focused': { color: 'white' },
    '& .MuiInputBase-root': { color: 'white', backgroundColor: 'transparent' },
    '& .MuiOutlinedInput-root': {
      backgroundColor: 'transparent',
      '& fieldset': { borderColor: 'rgba(255, 255, 255, 0.5)' },
      '&:hover fieldset': { borderColor: 'white' },
      '&.Mui-focused fieldset': { borderColor: 'white' },
    },
    '& input': {
      '&:-webkit-autofill': {
        WebkitBoxShadow: '0 0 0 1000px transparent inset !important',
        WebkitTextFillColor: 'white !important',
        backgroundColor: 'transparent !important',
        transition: 'background-color 5000s ease-in-out 0s',

      },
    },
  };

  const saveSessionToLocalStorage = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (session) {
      localStorage.setItem('authToken', session.access_token);
      localStorage.setItem('user', JSON.stringify(session.user));
    }
  };

  useEffect(() => {
    const checkEmailConfirmation = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user?.email_confirmed_at && signupStep === 'confirm') {
        await handleProfileCreation(session.user.id);
      }
    };

    checkEmailConfirmation();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (event === 'SIGNED_IN' && session?.user?.email_confirmed_at && signupStep === 'confirm') {
        await handleProfileCreation(session.user.id);
      }
    });

    return () => subscription.unsubscribe();
  }, [signupStep]);

  const handlePostLoginNavigation = async (userId) => {
    try {
      await saveSessionToLocalStorage();

      // ✅ Fetch user profile
      const { data: profile, error: profileError } = await supabase
        .from('users')
        .select('avatar_url')
        .eq('id', userId)
        .single();

      if (profile && !profileError && profile.avatar_url) {
        // ✅ Get signed URL for image (if using Supabase storage)
        const { data: signedUrlData, error: urlError } = await supabase
          .storage
          .from('avatars')
          .createSignedUrl(profile.avatar_url, 60 * 60); // 1 hour

        if (!urlError && signedUrlData?.signedUrl) {
          localStorage.setItem('avatarUrl', signedUrlData.signedUrl);
        }
      }

      const userRole = await getUserRole(userId);

      if (userRole === 'admin') {
        setMessage('Admin login successful! Redirecting to admin dashboard...');
        setMessageType('success');
        setTimeout(() => navigate('/admin'), 1000);
      } else {
        setMessage('Logged in successfully!');
        setMessageType('success');
        setTimeout(() => navigate('/dashboard'), 1000);
      }
    } catch (error) {
      console.error('Error saving session or checking role:', error);
      setMessage('Logged in. Redirecting...');
      setMessageType('success');
      setTimeout(() => navigate('/dashboard'), 1000);
    }
  };


  const handleAuth = async (e) => {
    e.preventDefault();
    setMessage('');
    setMessageType('info');

    if (isLogin) {
      const { data: authData, error } = await supabase.auth.signInWithPassword({ email, password });

      if (error) {
        const { data: userProfile, error: userProfileError } = await supabase
          .from('users')
          .select('email')
          .eq('email', email)
          .single();

        if (userProfile && !userProfileError) {
          setMessage('This email exists in our database, but not in the authentication system. Please sign up using this email, or contact support.');
          setShowSignupPrompt(true);
        } else {
          setMessage(error.message);
          setShowSignupPrompt(false);
        }
        setMessageType('error');
      } else {
        setShowSignupPrompt(false);
        await handlePostLoginNavigation(authData.user.id);
      }
    } else {
      const { data: signUpData, error: signUpError } = await supabase.auth.signUp({ email, password });

      if (signUpError) {
        setMessage(signUpError.message);
        setMessageType('error');
        return;
      }

      const userId = signUpData?.user?.id;

      if (!userId) {
        setMessage('Signup succeeded but user ID not found.');
        setMessageType('error');
        return;
      }

      setSignupStep('confirm');
    }
  };

  const handleEmailConfirmation = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (session?.user?.email_confirmed_at) {
      await handleProfileCreation(session.user.id);
    } else {
      setMessage('Please confirm your email. Check your inbox.');
      setMessageType('warning');
    }
  };

  const handleProfileCreation = async (userId) => {
    let filePath = null;

    if (file) {
      try {
        setUploading(true);
        const fileExt = file.name.split('.').pop();
        const fileName = `${userId}.${fileExt}`;
        filePath = `avatars/${fileName}`;
        const { error: uploadError } = await supabase
          .storage
          .from('avatars')
          .upload(filePath, file, {
            cacheControl: '3600',
            upsert: true,
          });
        if (uploadError) throw uploadError;

        setMessage('Image uploaded successfully!');
        setMessageType('success');
      } catch (error) {
        setMessage('Image upload failed: ' + error.message);
        setMessageType('error');
        setUploading(false);
        return;
      }
    }

    const userData = {
      id: userId,
      name,
      phone,
      email,
      avatar_url: filePath || '',
      role: null,
    };

    const { error: insertError } = await createUserProfile(userData);
    await saveSessionToLocalStorage();

    if (insertError) {
      if (insertError.code === '42501') {
        setMessage('Access denied due to RLS policies. Contact support.');
      } else if (insertError.code === '23505') {
        setMessage('User profile already exists. You can now sign in.');
      } else {
        setMessage('User created but failed to insert profile: ' + insertError.message);
      }
      setMessageType('error');
    } else {
      setSignupStep('complete');
      setMessage('Signup complete! Welcome.');
      setMessageType('success');

      try {
        const userRole = await getUserRole(userId);
        setTimeout(() => {
          navigate(userRole === 'admin' ? '/admin' : '/dashboard');
        }, 2000);
      } catch {
        setTimeout(() => navigate('/dashboard'), 2000);
      }
    }

    setUploading(false);
  };

  const resetForm = () => {
    setSignupStep('form');
    setMessage('');
    setEmail('');
    setPassword('');
    setName('');
    setPhone('');
    setFile(null);
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        backgroundImage: `url(/Slider1.jpg)`,
        backgroundSize: 'cover',
        bgcolor: isDark ? 'background.default' : '#000000ff',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        px: 2,
      }}
    >
      <Box
        sx={{
          mt: 15,
          mb: 20,
          width: '100%',
          maxWidth: 1100,
          height: 600,
          display: 'flex',
          boxShadow: 10,
          borderRadius: 4,
          overflow: 'hidden',
        }}
      >
        <Box
          sx={{
            bgcolor: isDark ? 'background.default' : '#000000ff',
            width: '50%',
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          <video
            autoPlay
            loop
            muted
            playsInline
            style={{
              position: 'absolute',
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              top: 0,
              left: 0,
            }}
          >
            <source src="/signup.mp4" type="video/mp4" />
            Your browser does not support the video tag.
          </video>
          <Box
            sx={{
              bgcolor: isDark ? 'background.default' : '#000000ff',
              position: 'relative',
              zIndex: 1,
              color: '#fff',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              alignItems: 'center',
              textAlign: 'center',
              px: 4,
              height: '100%',
              background: 'rgba(0, 0, 0, 0.4)',
            }}
          >
            <Typography variant="h4" fontWeight="bold" mb={2}>
              {isLogin ? 'Hello, Traveller!' : 'Welcome Back!'}
            </Typography>
            <Typography variant="body1" mb={3}>
              {isLogin
                ? 'Enter your personal details to start your immigration journey with us'
                : 'To keep connected with us please login with your personal info'}
            </Typography>
            <Button
              onClick={() => {
                setIsLogin(!isLogin);
                setSignupStep('form');
                setMessage('');
              }}
              variant="outlined"
              sx={{ color: 'white', borderColor: 'white' }}
            >
              {isLogin ? 'SIGN UP' : 'SIGN IN'}
            </Button>
          </Box>
        </Box>

        <Box
          sx={{
            mt: -2,
            width: '50%',
            backgroundColor: 'rgba(0, 0, 0, 0.05)',
            backdropFilter: 'blur(10px)',
            WebkitBackdropFilter: 'blur(50px)',
            color: '#fff',
            p: 5,
            overflowY: 'auto',
            display: 'flex',
            flexDirection: 'column',
            maxHeight: '600px',
          }}
        >
          <Typography sx={{ color: 'white' }} variant="h4" fontWeight="bold" mb={2}>
            {isLogin ? 'Sign in' : 'Create Account'}
          </Typography>

          <Box display="flex" gap={1} mb={2}>
            <IconButton sx={{ color: 'white' }}><Facebook /></IconButton>
            <IconButton sx={{ color: 'white' }}><Google /></IconButton>
            <IconButton sx={{ color: 'white' }}><LinkedIn /></IconButton>
          </Box>

          <Typography variant="caption" color="white">
            or use your {isLogin ? 'account' : 'email for registration'}
          </Typography>

          <Box
            component="form"
            onSubmit={handleAuth}
            mt={2}
            display="flex"
            flexDirection="column"
            gap={2}
            encType="multipart/form-data"
            sx={{
              width: '100%',
              maxWidth: '100%',
              overflow: 'hidden'
            }}
          >
            {message && (
              <Alert severity={messageType}>
                {message}
                {showSignupPrompt && (
                  <Button size="small" onClick={() => setIsLogin(false)} sx={{ ml: 2 }}>
                    Sign Up
                  </Button>
                )}
              </Alert>
            )}

            {signupStep === 'form' && (
              <>
                {!isLogin && (
                  <>
                    <TextField
                      sx={textFieldStyles}
                      label="Name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                    />
                    <TextField
                      sx={textFieldStyles}
                      label="Phone Number"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      required
                    />
                    <input
                      type="file"
                      accept="image/*"
                      required
                      onChange={(e) => setFile(e.target.files[0])}
                      style={{
                        marginTop: '8px',
                        color: 'white',
                        backgroundColor: 'transparent',
                        border: '1px solid rgba(255, 255, 255, 0.5)',
                        borderRadius: '4px',
                        padding: '8px',
                      }}
                    />
                  </>
                )}
                <TextField
                  sx={textFieldStyles}
                  label="Email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
                <TextField
                  sx={textFieldStyles}
                  label="Password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  InputProps={{
                    endAdornment: (
                      <IconButton
                        onClick={() => setShowPassword((prev) => !prev)}
                        edge="end"
                        sx={{ color: 'white' }}
                      >
                        {showPassword ? <VisibilityOff /> : <Visibility />}
                      </IconButton>
                    )
                  }}
                />
                <Button
                  sx={{
                    backgroundColor: 'black',
                    color: 'white',
                    '&:hover': {
                      backgroundColor: 'rgba(0, 0, 0, 0.8)',
                    }
                  }}
                  type="submit"
                  variant="contained"
                  disabled={uploading}
                >
                  {isLogin ? 'SIGN IN' : uploading ? 'UPLOADING...' : 'SIGN UP'}
                </Button>
              </>
            )}

            {signupStep === 'confirm' && (
              <Box textAlign="center">
                <Typography variant="h6" mb={2} sx={{ color: 'white' }}>
                  Email Confirmation Required
                </Typography>
                <Typography variant="body2" mb={3} sx={{ color: 'rgba(255, 255, 255, 0.8)' }}>
                  Check your inbox for a confirmation link.
                </Typography>
                <Button
                  onClick={handleEmailConfirmation}
                  variant="contained"
                  sx={{
                    mr: 2,
                    backgroundColor: 'black',
                    color: 'white',
                    '&:hover': {
                      backgroundColor: 'rgba(0, 0, 0, 0.8)',
                    }
                  }}
                >
                  {uploading ? <CircularProgress size={24} color="inherit" /> : "I've Confirmed My Email"}
                </Button>
                <Button
                  onClick={resetForm}
                  variant="outlined"
                  sx={{
                    color: 'white',
                    borderColor: 'white',
                    '&:hover': {
                      borderColor: 'rgba(255, 255, 255, 0.8)',
                      backgroundColor: 'rgba(255, 255, 255, 0.1)',
                    }
                  }}
                >
                  Start Over
                </Button>
              </Box>
            )}

            {signupStep === 'complete' && (
              <Box textAlign="center">
                <Typography variant="h6" sx={{ color: '#4caf50' }}>
                  Signup Complete!
                </Typography>
                <Typography variant="body2" mb={3} sx={{ color: 'rgba(255, 255, 255, 0.8)' }}>
                  You can now log in and access your account.
                </Typography>
                <Button
                  onClick={() => { setIsLogin(true); resetForm(); }}
                  variant="contained"
                  sx={{
                    mr: 2,
                    backgroundColor: 'black',
                    color: 'white',
                    '&:hover': {
                      backgroundColor: 'rgba(0, 0, 0, 0.8)',
                    }
                  }}
                >
                  Sign In
                </Button>
              </Box>
            )}

            {isLogin && signupStep === 'form' && (
              <Typography
                fontSize={12}
                mt={1}
                sx={{
                  color: 'rgba(255, 255, 255, 0.7)',
                  cursor: 'pointer',
                  '&:hover': {
                    color: 'white',
                  }
                }}
              >
                Forgot your password?
              </Typography>
            )}
          </Box>
        </Box>
      </Box>
    </Box>
  );
};

export default AuthForm;