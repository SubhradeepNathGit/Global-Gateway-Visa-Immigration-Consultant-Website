import React from 'react';
import { Box, CircularProgress, Typography, Backdrop } from '@mui/material';
import { motion } from 'framer-motion';

const LoadingSpinner = ({ fullScreen = true, size = 'medium', message = 'Loading...' }) => {
  const sizeMap = {
    small: 30,
    medium: 40,
    large: 60
  };

  const spinnerVariants = {
    initial: { opacity: 0, scale: 0.8 },
    animate: { 
      opacity: 1, 
      scale: 1,
      transition: {
        duration: 0.3,
        ease: "easeOut"
      }
    },
    exit: { 
      opacity: 0, 
      scale: 0.8,
      transition: {
        duration: 0.2
      }
    }
  };

  const textVariants = {
    initial: { opacity: 0, y: 10 },
    animate: { 
      opacity: 1, 
      y: 0,
      transition: {
        delay: 0.2,
        duration: 0.3
      }
    }
  };

  if (fullScreen) {
    return (
      <Backdrop
        open={true}
        sx={{ 
          color: '#fff', 
          zIndex: (theme) => theme.zIndex.drawer + 1,
          backgroundColor: 'rgba(0, 0, 0, 0)'
        }}
      >
        <motion.div
          variants={spinnerVariants}
          initial="initial"
          animate="animate"
          exit="exit"
        >
          <Box
            display="flex"
            flexDirection="column"
            alignItems="center"
            justifyContent="center"
            gap={3}
          >
            <CircularProgress 
              size={sizeMap[size]} 
              thickness={4}
              sx={{ 
                color: 'primary.main',
                '& .MuiCircularProgress-circle': {
                  strokeLinecap: 'round',
                }
              }}
            />
            <motion.div variants={textVariants}>
              <Typography 
                variant="body1" 
                sx={{ 
                  color: 'text.secondary',
                  fontWeight: 500,
                  letterSpacing: 0.5
                }}
              >
                {message}
              </Typography>
            </motion.div>
          </Box>
        </motion.div>
      </Backdrop>
    );
  }

  return (
    <Box
      display="flex"
      flexDirection="column"
      alignItems="center"
      justifyContent="center"
      p={4}
      minHeight="200px"
    >
      <motion.div
        variants={spinnerVariants}
        initial="initial"
        animate="animate"
        exit="exit"
      >
        <Box
          display="flex"
          flexDirection="column"
          alignItems="center"
          gap={2}
        >
          <CircularProgress 
            size={sizeMap[size]} 
            thickness={4}
            sx={{ 
              color: 'primary.main',
              '& .MuiCircularProgress-circle': {
                strokeLinecap: 'round',
              }
            }}
          />
          <motion.div variants={textVariants}>
            <Typography 
              variant="body2" 
              color="text.secondary"
              sx={{ fontWeight: 500 }}
            >
              {message}
            </Typography>
          </motion.div>
        </Box>
      </motion.div>
    </Box>
  );
};

export default LoadingSpinner;