import React, { useState, useEffect } from 'react';
import axios from 'axios';
import API_BASE_URL from '../config';
import {
  Box,
  Button,
  TextField,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  CircularProgress,
} from '@material-ui/core';
import { Alert } from '@material-ui/lab';
import { useStyles } from '../styles';

export default function AdminProductsScreen() {
  const classes = useStyles();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [form, setForm] = useState({
    name: '',
    image: '',
    price: '',
    calorie: '',
    category: '',
    stock: '',
  });

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const { data } = await axios.get(`${API_BASE_URL}/api/products`);
      setProducts(data);
      setLoading(false);
    } catch (err) {
      setError(err.message || 'Failed to fetch products');
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const deleteHandler = async (id) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      await axios.delete(`${API_BASE_URL}/api/products/${id}`);
      fetchProducts();
    }
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      // Create preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const uploadImage = async () => {
    if (!imageFile) return null;
    
    const formData = new FormData();
    formData.append('image', imageFile);
    
    try {
      setUploading(true);
      const { data } = await axios.post(`${API_BASE_URL}/api/upload`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      setUploading(false);
      return data.imagePath;
    } catch (error) {
      setUploading(false);
      throw error;
    }
  };

  const submitHandler = async (e) => {
    e.preventDefault();
    try {
      let imagePath = form.image;
      
      // Upload image if file is selected
      if (imageFile) {
        imagePath = await uploadImage();
      }
      
      await axios.post(`${API_BASE_URL}/api/products`, {
        ...form,
        image: imagePath,
        price: Number(form.price),
        calorie: Number(form.calorie),
        stock: Number(form.stock),
      });
      
      // Reset form
      setForm({ name: '', image: '', price: '', calorie: '', category: '', stock: '' });
      setImageFile(null);
      setImagePreview('');
      fetchProducts();
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <Box className={classes.adminRoot}>
      <Box className={classes.adminContent}>
        <Box className={classes.adminForm}>
          <h2>Manage Products</h2>
          <form onSubmit={submitHandler}>
            <Box display="flex" flexWrap="wrap" gridGap={16} mb={2}>
              <TextField
                label="Name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
              />
              <Box>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  style={{ marginTop: 16 }}
                />
                {imagePreview && (
                  <Box mt={1}>
                    <img 
                      src={imagePreview} 
                      alt="Preview" 
                      style={{ width: 100, height: 100, objectFit: 'cover' }}
                    />
                  </Box>
                )}
                {uploading && <p>Uploading...</p>}
              </Box>
              <TextField
                label="Price"
                type="number"
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                required
              />
              <TextField
                label="Calories"
                type="number"
                value={form.calorie}
                onChange={(e) => setForm({ ...form, calorie: e.target.value })}
                required
              />
              <TextField
                label="Category"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                required
              />
              <TextField
                label="Stock"
                type="number"
                value={form.stock}
                onChange={(e) => setForm({ ...form, stock: e.target.value })}
                required
              />
            </Box>
            <Button 
              type="submit" 
              variant="contained" 
              color="primary"
              disabled={uploading}
            >
              {uploading ? 'Uploading...' : 'Add Product'}
            </Button>
          </form>
        </Box>

        <Box className={classes.adminTable}>
          {loading ? (
            <CircularProgress />
          ) : error ? (
            <Alert severity="error">{error}</Alert>
          ) : (
            <TableContainer component={Paper} style={{ maxHeight: '60vh' }}>
              <Table stickyHeader>
                <TableHead>
                  <TableRow>
                    <TableCell>Name</TableCell>
                    <TableCell>Image</TableCell>
                    <TableCell>Price</TableCell>
                    <TableCell>Calories</TableCell>
                    <TableCell>Category</TableCell>
                    <TableCell>Stock</TableCell> 
                    <TableCell>Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {products.map((product) => (
                    <TableRow key={product._id}>
                      <TableCell>{product.name}</TableCell>
                      <TableCell>
                        <img src={product.image} alt={product.name} width={50} />
                      </TableCell>
                      <TableCell>Rp {product.price.toLocaleString('id-ID')}</TableCell>
                      <TableCell>{product.calorie}</TableCell>
                      <TableCell>{product.category}</TableCell>
                      <TableCell>{product.stock}</TableCell>
                      <TableCell>
                        <Button
                          variant="contained"
                          color="secondary"
                          onClick={() => deleteHandler(product._id)}
                        >
                          Delete
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </Box>
      </Box>
    </Box>
  );
}
