import {
  Box,
  Button,
  Card,
  CardContent,
  Dialog,
  DialogTitle,
  Grid,
  TextField,
  Typography,
} from '@material-ui/core';
import React, { useContext, useState } from 'react';
import clsx from 'clsx';
import AddIcon from '@material-ui/icons/Add';
import RemoveIcon from '@material-ui/icons/Remove';
import { addToOrder, removeFromOrder } from '../actions';
import { Store } from '../Store';
import { useStyles } from '../styles';
import Logo from '../components/Logo';

export default function ReviewScreen(props) {
  const { state, dispatch } = useContext(Store);
  const {
    orderItems,
    itemsCount,
    totalPrice,
    taxPrice,
    orderType,
  } = state.order;

  const [quantity, setQuantity] = useState(1);
  const [isOpen, setIsOpen] = useState(false);
  const [product, setProduct] = useState({});
  const [selectedTemperature, setSelectedTemperature] = useState('');
  const closeHandler = () => {
    setIsOpen(false);
    setSelectedTemperature('');
    setQuantity(1);
  };

  const productClickHandler = (p) => {
    setProduct(p);
    setQuantity(p.quantity || 1);
    setSelectedTemperature(p.selectedTemperature || '');
    setIsOpen(true);
  };

  const addToOrderHandler = () => {
    const orderItem = { 
      ...product, 
      quantity, 
      _id: product._id,
      selectedTemperature: selectedTemperature || product.selectedTemperature
    };
    addToOrder(dispatch, orderItem);
    setIsOpen(false);
    setSelectedTemperature('');
    setQuantity(1);
  };

  const cancelOrRemoveFromOrder = () => {
    removeFromOrder(dispatch, product);
    setIsOpen(false);
    setSelectedTemperature('');
    setQuantity(1);
  };

  const procedToCheckoutHandler = () => {
    props.history.push('/select-payment');
  };

  // Helper function untuk mendapatkan pilihan temperature
  const getTemperatureOptions = (tempString) => {
    if (!tempString) return [];
    if (tempString.includes('/')) {
      return tempString.split('/').map(t => t.trim());
    }
    return [tempString.trim()];
  };

  // Validasi apakah temperature sudah dipilih
  const isTemperatureValid = (product) => {
    if (!product.temperature) return true;
    const options = getTemperatureOptions(product.temperature);
    if (options.length === 1) return true;
    return selectedTemperature && selectedTemperature.length > 0;
  };

  const styles = useStyles();
  return (
    <Box className={clsx(styles.root)}>
      <Box className={clsx(styles.main, styles.choose, styles.center)}>
        <Dialog
          maxWidth="sm"
          fullWidth={true}
          open={isOpen}
          onClose={closeHandler}
        >
          <DialogTitle className={styles.center}>
            Edit {product.name}
          </DialogTitle>
          
          {/* Temperature Selection Component */}
          {product.temperature && (
            <Box style={{ padding: '0 24px', marginBottom: 16 }}>
              <Typography variant="body1" style={{ marginBottom: 8, fontWeight: 'bold' }}>
                Choose Temperature:
              </Typography>
              <Box style={{ display: 'flex', gap: 8 }}>
                {getTemperatureOptions(product.temperature).map((temp) => (
                  <Button
                    key={temp}
                    variant={selectedTemperature === temp ? "contained" : "outlined"}
                    color="primary"
                    onClick={() => setSelectedTemperature(temp)}
                    style={{ flex: 1 }}
                  >
                    {temp}
                  </Button>
                ))}
              </Box>
            </Box>
          )}

          <Box className={clsx(styles.row, styles.center)}>
            <Button
              variant="contained"
              color="primary"
              disabled={quantity === 1}
              onClick={(e) => quantity > 1 && setQuantity(quantity - 1)}
            >
              <RemoveIcon />
            </Button>
            <TextField
              inputProps={{ className: styles.largeInput }}
              InputProps={{
                bar: true,
                inputProps: {
                  className: styles.largeInput,
                },
              }}
              className={styles.largeNumber}
              type="number"
              variant="filled"
              min={1}
              value={quantity}
            />
            <Button
              variant="contained"
              color="primary"
              onClick={(e) => setQuantity(quantity + 1)}
            >
              <AddIcon />
            </Button>
          </Box>
          <Box className={clsx(styles.row, styles.around)}>
            <Button
              onClick={cancelOrRemoveFromOrder}
              variant="contained"
              color="primary"
              size="large"
              className={styles.largeButton}
            >
              {orderItems.find((x) => x.name === product.name)
                ? 'Remove From Order'
                : 'Cancel'}
            </Button>

            <Button
              onClick={addToOrderHandler}
              variant="contained"
              color="primary"
              size="large"
              disabled={!isTemperatureValid(product)}
              className={styles.largeButton}
            >
              {!isTemperatureValid(product) ? 'Select Temperature' : 'Update Order'}
            </Button>
          </Box>
        </Dialog>
        <Box className={clsx(styles.center, styles.column)}>
          <Logo large></Logo>
          <Typography
            gutterBottom
            className={styles.title}
            variant="h3"
            component="h3"
          >
            Review my {orderType} order
          </Typography>
        </Box>
        <Grid container>
          {orderItems.map((orderItem) => (
            <Grid item md={12} key={orderItem.name}>
              <Card className={styles.card}>
                <CardContent>
                  <Box className={clsx(styles.row, styles.between)}>
                    <Typography
                      gutterBottom
                      variant="body2"
                      color="textPrimary"
                      component="p"
                    >
                      {orderItem.name}
                    </Typography>
                    <Button 
                      variant="contained"
                      onClick={(e) => {
                        e.stopPropagation();
                        productClickHandler(orderItem);
                      }}
                    >
                      Edit
                    </Button>
                  </Box>
                  <Box className={clsx(styles.row, styles.between)}>
                    <Typography
                      variant="body2"
                      color="textSecondary"
                      component="p"
                    >
                      {orderItem.calorie} Cal
                    </Typography>
                    <Typography
                      variant="body2"
                      color="textPrimary"
                      component="p"
                    >
                      {orderItem.quantity} x Rp {orderItem.price.toLocaleString('id-ID')}
                    </Typography>
                  </Box>
                  {/* Selected temperature display */}
                  {orderItem.selectedTemperature && (
                    <Box className={clsx(styles.row, styles.between)}>
                      <Typography
                        variant="body2"
                        color="textSecondary"
                        component="p"
                        style={{ fontStyle: 'italic' }}
                      >
                        Temperature: {orderItem.selectedTemperature}
                      </Typography>
                    </Box>
                  )}
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Box>
      <Box>
        <Box>
          <Box className={clsx(styles.bordered, styles.space)}>
            My Order - {orderType === 'Grab & Go' ? 'Grab & Go' : 'Enjoy here'} | Tax:
            Rp {taxPrice.toLocaleString('id-ID')} | Total: Rp {totalPrice.toLocaleString('id-ID')} | Items: {itemsCount}
          </Box>
          <Box className={clsx(styles.row, styles.around)}>
            <Button
              onClick={() => {
                props.history.push(`/order`);
              }}
              variant="contained"
              color="primary"
              className={styles.largeButton}
            >
              Back
            </Button>
            <Button
              onClick={procedToCheckoutHandler}
              variant="contained"
              color="secondary"
              disabled={orderItems.length === 0}
              className={styles.largeButton}
            >
              Proceed To Checkout
            </Button>
          </Box>
        </Box>
      </Box>
    </Box>
  );
}
