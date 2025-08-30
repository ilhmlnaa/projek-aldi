import {
  Box,
  CircularProgress,
  Grid,
  List,
  ListItem,
  Paper,
  Typography,
} from '@material-ui/core';

import { Store } from '../Store';
import { useStyles } from '../styles';
import { Alert } from '@material-ui/lab';
import React, { useContext, useEffect } from 'react';
import { listQueue } from '../actions';

export default function QueueScreen() {
  const classes = useStyles();

  const { state, dispatch } = useContext(Store);

  const { queue, loading, error } = state.queueList;

  useEffect(() => {
    listQueue(dispatch);
  }, [dispatch]);

  return (
    <Box className={classes.adminContent}>
      {loading ? (
        <CircularProgress />
      ) : error ? (
        <Alert severity="error">{error}</Alert>
      ) : (
        <Grid container spacing={2}>
          <Grid item md={6}>
            <Paper style={{ maxHeight: '70vh', overflow: 'auto' }}>
              <Typography variant="h2" style={{ padding: '16px' }}>In Progress</Typography>
              <List>
                {queue.inProgressOrders.map((order) => (
                  <ListItem key={order.number}>
                    <Typography variant="h2">{order.number}</Typography>
                  </ListItem>
                ))}
              </List>
            </Paper>
          </Grid>
          <Grid item md={6}>
            <Paper style={{ maxHeight: '70vh', overflow: 'auto' }}>
              <Typography variant="h2" style={{ padding: '16px' }}>Now Serving</Typography>
              <List>
                {queue.servingOrders.map((order) => (
                  <ListItem key={order.number}>
                    <Typography variant="h2">{order.number}</Typography>
                  </ListItem>
                ))}
              </List>
            </Paper>
          </Grid>
        </Grid>
      )}
    </Box>
  );
}
