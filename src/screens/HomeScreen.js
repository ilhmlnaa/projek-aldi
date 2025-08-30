import React from 'react';
import { Box, Card, CardActionArea, Typography } from '@material-ui/core';
import TouchAppIcon from '@material-ui/icons/TouchApp';
import { useStyles } from '../styles';
import Logo from '../components/Logo';

export default function HomeScreen(props) {
  const styles = useStyles();

  return (
    <Card>
      <CardActionArea onClick={() => props.history.push('/choose')}>
        <Box className={`${styles.root} ${styles.brown}`}>
          <Box className={`${styles.main} ${styles.center}`}>
            <Typography component="h6" variant="h6">
              Thelema Coffee
            </Typography>
            <Typography component="h1" variant="h1">
              Order & pay <br /> here
            </Typography>
            <TouchAppIcon fontSize="large" />
          </Box>
          <Box className={`${styles.center} ${styles.cream}`}>
            <Logo large />
            <Typography component="h5" variant="h5">
              Touch to start
            </Typography>
          </Box>
        </Box>
      </CardActionArea>
    </Card>
  );
}
