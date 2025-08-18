import { Box, Button, CircularProgress, Typography, Dialog, DialogTitle } from '@material-ui/core';
import React, { useState } from 'react';
import Logo from '../components/Logo';
import { useStyles } from '../styles';

export default function PaymentScreen(props) {
  const styles = useStyles();
  const [openQris, setOpenQris] = useState(false);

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
            QRIS
          </Typography>
          <CircularProgress />
          <Box mt={4}>
            <Button
              variant="contained"
              color="secondary"
              onClick={() => setOpenQris(true)}
              className={styles.largeButton}
            >
              Bayar dengan QRIS
            </Button>
          </Box>
        </Box>
      </Box>
      <Box className={`${styles.center} ${styles.space}`}>
        <Button
          onClick={() => props.history.push('/complete')}
          variant="contained"
          color="primary"
          className={styles.largeButton}
        >
          Complete Order
        </Button>
      </Box>
      {/* Tambahkan dialog QRIS di bawah ini */}
      <Dialog open={openQris} onClose={() => setOpenQris(false)} maxWidth="sm" fullWidth>
        <DialogTitle className={styles.center}>Scan QRIS untuk Membayar</DialogTitle>
        <Box display="flex" justifyContent="center" alignItems="center" p={2}>
          <img src="/images/qris.jpg" alt="QRIS" style={{ maxWidth: 300, width: '100%' }} />
        </Box>
        <Box display="flex" justifyContent="center" pb={2}>
          <Button onClick={() => setOpenQris(false)} variant="contained" color="primary">
            Tutup
          </Button>
        </Box>
      </Dialog>
    </Box>
  );
}