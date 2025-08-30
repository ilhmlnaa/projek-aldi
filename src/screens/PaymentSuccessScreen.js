import React, { useEffect } from 'react';
import { Box, Typography, Button } from '@material-ui/core';
import CheckCircleIcon from '@material-ui/icons/CheckCircle';
import { useStyles } from '../styles';
import Logo from '../components/Logo';

export default function PaymentSuccessScreen(props) {
  const styles = useStyles();

  useEffect(() => {
    // Auto redirect after 5 seconds
    const timer = setTimeout(() => {
      props.history.push('/');
    }, 5000);

    return () => clearTimeout(timer);
  }, [props.history]);

  return (
    <Box className={`${styles.root} ${styles.choose}`}>
      <Box className={`${styles.main} ${styles.center}`}>
        <Box textAlign="center">
          <Logo large />
          <CheckCircleIcon style={{ fontSize: 80, color: 'green', marginTop: 20 }} />
          <Typography
            gutterBottom
            className={styles.title}
            variant="h3"
            component="h3"
            style={{ marginTop: 20 }}
          >
            Payment Successful!
          </Typography>
          <Typography variant="body1" style={{ marginTop: 16 }}>
            Your order has been processed successfully.
          </Typography>
          <Typography variant="body2" style={{ marginTop: 8, opacity: 0.7 }}>
            Redirecting to home page in 5 seconds...
          </Typography>
          <Box mt={4}>
            <Button
              variant="contained"
              color="primary"
              onClick={() => props.history.push('/')}
              className={styles.largeButton}
            >
              Back to Home
            </Button>
          </Box>
        </Box>
      </Box>
    </Box>
  );
}
