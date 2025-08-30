import {
  Container,
  CssBaseline,
  Paper,
  ThemeProvider,
  createTheme,
} from '@material-ui/core';
import { useContext } from 'react';
import { BrowserRouter, Route } from 'react-router-dom';
import AdminDashboardScreen from './screens/AdminDashboardScreen';
import AdminScreen from './screens/AdminScreen';
import ChooseScreen from './screens/ChooseScreen';
import CompleteOrderScreen from './screens/CompleteOrderScreen';
import HomeScreen from './screens/HomeScreen';
import OrderScreen from './screens/OrderScreen';
import PaymentScreen from './screens/PaymentScreen';
import PaymentSuccessScreen from './screens/PaymentSuccessScreen';
import QueueScreen from './screens/QueueScreen';
import ReviewScreen from './screens/ReviewScreen';
import SelectPaymentScreen from './screens/SelectPaymentScreen';
import { Store } from './Store';

// ✅ use createTheme instead of deprecated createMuiTheme
const theme = createTheme({
  typography: {
    h1: { fontWeight: 'bold' },
    h2: {
      fontSize: '2rem',
      color: 'black',
    },
    h3: {
      fontSize: '1.8rem',
      fontWeight: 'bold',
      color: 'white',
    },
  },
  palette: {
    primary: { main: '#ff1744' },
    secondary: {
      main: '#118e16',
      contrastText: '#ffffff',
    },
  },
});

function App() {
  /*const { state } = */useContext(Store);

  return (
    <BrowserRouter>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <Container
          maxWidth={false}
          disableGutters
        >
          <Paper>
            <Route path="/" component={HomeScreen} exact />
            <Route path="/choose" component={ChooseScreen} exact />
            <Route path="/order" component={OrderScreen} exact />
            <Route path="/review" component={ReviewScreen} exact />
            <Route path="/select-payment" component={SelectPaymentScreen} exact />
            <Route path="/payment" component={PaymentScreen} exact />
            <Route path="/payment-success" component={PaymentSuccessScreen} exact />
            <Route path="/complete" component={CompleteOrderScreen} exact />
            <Route path="/admin" component={AdminScreen} exact />
            <Route path="/admin/dashboard" component={AdminDashboardScreen} />
            <Route path="/queue" component={QueueScreen} exact />
          </Paper>
        </Container>
      </ThemeProvider>
    </BrowserRouter>
  );
}

export default App;
