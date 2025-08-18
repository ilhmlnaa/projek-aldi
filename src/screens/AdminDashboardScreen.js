import React, { useState } from 'react';
import { Box, Tabs, Tab } from '@material-ui/core';
import { useStyles } from '../styles';
import AdminScreen from './AdminScreen';
import QueueScreen from './QueueScreen';
import AdminProductsScreen from './AdminProductsScreen';

export default function AdminDashboardScreen() {
  const [tab, setTab] = useState(0);
  const classes = useStyles();

  return (
    <Box className={classes.adminRoot}>
      <Box>
        <Tabs
          value={tab}
          onChange={(_, v) => setTab(v)}
          indicatorColor="primary"
          textColor="primary"
          variant="fullWidth"
        >
          <Tab label="Daftar Pesanan" />
          <Tab label="Antrian" />
          <Tab label="Edit Menu" />
        </Tabs>
      </Box>
      <Box className={classes.adminContent} style={{ padding: 0 }}>
        {tab === 0 && <AdminScreen />}
        {tab === 1 && <QueueScreen />}
        {tab === 2 && <AdminProductsScreen />}
      </Box>
    </Box>
  );
}
