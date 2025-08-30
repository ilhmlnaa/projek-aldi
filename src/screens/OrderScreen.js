import {
  Avatar,
  Box,
  Button,
  Card,
  CardActionArea,
  CardContent,
  CardMedia,
  CircularProgress,
  Dialog,
  DialogTitle,
  Grid,
  List,
  ListItem,
  TextField,
  Typography,
} from '@material-ui/core';
import { Alert } from '@material-ui/lab';
import AddIcon from '@material-ui/icons/Add';
import RemoveIcon from '@material-ui/icons/Remove';
import React, { useContext, useEffect, useState } from 'react';
import clsx from 'clsx';
import {
  addToOrder,
  clearOrder,
  listCategories,
  listProducts,
  removeFromOrder,
} from '../actions';
import Logo from '../components/Logo';
import { Store } from '../Store';
import { useStyles } from '../styles';

export default function OrderScreen(props) {
  const styles = useStyles();
  const [categoryName, setCategoryName] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [isOpen, setIsOpen] = useState(false);
  const [product, setProduct] = useState({});

  const { state, dispatch } = useContext(Store);
  const { categories, loading, error } = state.categoryList;
  const {
    products,
    loading: loadingProducts,
    error: errorProducts,
  } = state.productList;
  const {
    orderItems,
    itemsCount,
    totalPrice,
    taxPrice,
    orderType,
  } = state.order;

  useEffect(() => {
    if (!categories) {
      listCategories(dispatch);
    } else {
      listProducts(dispatch, categoryName);
    }
  }, [dispatch, categories, categoryName]);

  const closeHandler = () => setIsOpen(false);
  const productClickHandler = (p) => {
    setProduct(p);
    setIsOpen(true);
  };
  const addToOrderHandler = () => {
    // Pastikan _id produk ikut dikirim ke order item
    addToOrder(dispatch, { ...product, quantity, _id: product._id });
    setIsOpen(false);
  };
  const cancelOrRemoveFromOrder = () => {
    removeFromOrder(dispatch, product);
    setIsOpen(false);
  };
  const categoryClickHandler = (name) => {
    setCategoryName(name);
    listProducts(dispatch, name);
  };
  const previewOrderHandler = () => props.history.push(`/review`);

  return (
    <Box className={styles.root} style={{ overflowX: 'hidden' }}>
      <Dialog maxWidth="sm" fullWidth open={isOpen} onClose={closeHandler}>
        <DialogTitle className={styles.center}>Add {product.name}</DialogTitle>
        {product.stock > 0 ? (
          <>
            <Typography variant="body2" className={styles.center} style={{ marginBottom: 16 }}>
              Available Stock: {product.stock}
            </Typography>
            <Box className={clsx(styles.row, styles.center)}>
              <Button
                variant="contained"
                color="primary"
                disabled={quantity === 1}
                onClick={() => quantity > 1 && setQuantity(quantity - 1)}
              >
                <RemoveIcon />
              </Button>
              <TextField
                inputProps={{ className: styles.largeInput }}
                InputProps={{
                  inputProps: {
                    className: styles.largeInput,
                  },
                }}
                className={styles.largeNumber}
                type="number"
                variant="filled"
                min={1}
                max={product.stock}
                value={quantity}
              />
              <Button
                variant="contained"
                color="primary"
                disabled={quantity >= product.stock}
                onClick={() => setQuantity(quantity + 1)}
              >
                <AddIcon />
              </Button>
            </Box>
          </>
        ) : (
          <Typography variant="h6" className={styles.center} color="error" style={{ padding: 16 }}>
            Out of Stock
          </Typography>
        )}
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
            disabled={product.stock === 0}
            className={styles.largeButton}
          >
            {product.stock === 0 ? 'Out of Stock' : 'ADD To Order'}
          </Button>
        </Box>
      </Dialog>

      <Box className={styles.main}>
        <Grid container spacing={2}>
          {/* Sidebar Categories */}
          <Grid item xs={12} md={2}>
            <List>
              {loading ? (
                <CircularProgress />
              ) : error ? (
                <Alert severity="error">{error}</Alert>
              ) : (
                <>
                  <ListItem onClick={() => categoryClickHandler('')} button>
                    <Logo />
                  </ListItem>
                  {categories.map((category) => (
                    <ListItem
                      button
                      key={category.name}
                      onClick={() => categoryClickHandler(category.name)}
                    >
                      <Avatar alt={category.name} src={category.image} />
                    </ListItem>
                  ))}
                </>
              )}
            </List>
          </Grid>
          {/* Daftar Product */}
          <Grid item xs={12} md={10}>
            <Typography
              gutterBottom
              className={styles.title}
              variant="h2"
              component="h2"
            >
              {categoryName || 'Main Menu'}
            </Typography>
            <Grid container spacing={2}>
              {loadingProducts ? (
                <CircularProgress />
              ) : errorProducts ? (
                <Alert severity="error">{errorProducts}</Alert>
              ) : (
                products.map((product) => (
                  <Grid item xs={12} sm={6} md={4} key={product.name}>
                    <Card
                      className={styles.card}
                      onClick={() => productClickHandler(product)}
                    >
                      <CardActionArea>
                        <CardMedia
                          component="img"
                          alt={product.name}
                          image={product.image}
                          className={styles.media}
                        />
                      </CardActionArea>
                      <CardContent>
                        <Typography
                          gutterBottom
                          variant="body2"
                          color="textPrimary"
                          component="p"
                        >
                          {product.name}
                        </Typography>
                        <Box className={styles.cardFooter}>
                          <Typography
                            variant="body2"
                            color="textSecondary"
                            component="p"
                          >
                            {product.calorie} Cal
                          </Typography>
                          <Typography
                            variant="body2"
                            color="textPrimary"
                            component="p"
                          >
                            Rp {product.price.toLocaleString('id-ID')}
                          </Typography>
                        </Box>
                        <Typography
                          variant="body2"
                          color={product.stock > 0 ? "textSecondary" : "error"}
                          component="p"
                          style={{ marginTop: 4 }}
                        >
                          Stock: {product.stock || 0}
                        </Typography>
                      </CardContent>
                    </Card>
                  </Grid>
                ))
              )}
            </Grid>
          </Grid>
        </Grid>
      </Box>
      
      {/* Order summary & action buttons */}
      <Box>
        <Box>
          <Box className={clsx(styles.bordered, styles.space)}>
            My Order - {orderType} | Tax: Rp {(taxPrice || 0).toLocaleString('id-ID')} | Total: Rp {(totalPrice || 0).toLocaleString('id-ID')} | Items: {itemsCount}
          </Box>
          <Box className={clsx(styles.row, styles.around)}>
            <Button
              onClick={() => {
                clearOrder(dispatch);
                props.history.push(`/`);
              }}
              variant="contained"
              color="primary"
              className={styles.largeButton}
            >
              Cancel Order
            </Button>
            <Button
              onClick={previewOrderHandler}
              variant="contained"
              color="primary"
              disabled={orderItems.length === 0}
              className={styles.largeButton}
            >
              Done
            </Button>
          </Box>
        </Box>
      </Box>
    </Box>
  );
}