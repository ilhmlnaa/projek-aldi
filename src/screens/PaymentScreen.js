import { Box, Button, CircularProgress, Typography } from '@material-ui/core';
import React, { useState, useContext, useEffect, useCallback } from 'react';
import { Store } from '../Store';
import { createOrder } from '../actions';
import Logo from '../components/Logo';
import { useStyles } from '../styles';

export default function PaymentScreen(props) {
  const styles = useStyles();
  const [loading, setLoading] = useState(false);
  const { state, dispatch } = useContext(Store);
  const { order } = state;

  const handleQrisPayment = useCallback(async () => {
    try {
      setLoading(true);
      
      // Create order with Midtrans integration
      const orderData = await createOrder(dispatch, { ...order, useMidtrans: true });
      
      if (orderData.snapToken) {
        // Open Midtrans Snap
        window.snap.pay(orderData.snapToken, {
          onSuccess: function(result) {
            console.log('Payment success:', result);
            props.history.push('/complete');
          },
          onPending: function(result) {
            console.log('Payment pending:', result);
            props.history.push('/complete');
          },
          onError: function(result) {
            console.log('Payment error:', result);
            alert('Payment failed: ' + result.status_message);
            props.history.push('/select-payment');
          },
          onClose: function() {
            console.log('Payment popup closed');
            props.history.push('/select-payment');
          }
        });
      } else {
        // Fallback if no snap token
        props.history.push('/complete');
      }
      
      setLoading(false);
    } catch (error) {
      console.error('Error:', error);
      alert('Payment initialization failed');
      setLoading(false);
      props.history.push('/select-payment');
    }
  }, [dispatch, order, props.history]);

  useEffect(() => {
    if (order.paymentType === 'QRIS') {
      handleQrisPayment();
    }
  }, [order.paymentType, handleQrisPayment]);

  return (
    <Box className={`${styles.root} ${styles.choose}`}>
      <Box className={`${styles.main} ${styles.center}`}>
        <Box>
          <Logo large />
          <Typography
            gutterBottom
            className={styles.title}
            variant="h3"
            component="h3"
          >
            QRIS Payment
          </Typography>
          {loading && <CircularProgress />}
          <Typography variant="body1" style={{ marginTop: 16 }}>
            {loading ? 'Initializing QRIS payment...' : 'QRIS payment window will open automatically'}
          </Typography>
          <Box mt={4}>
            <Button
              variant="contained"
              color="secondary"
              onClick={() => props.history.push('/select-payment')}
              className={styles.largeButton}
              disabled={loading}
            >
              Back to Payment Selection
            </Button>
          </Box>
        </Box>
      </Box>
    </Box>
  );
}