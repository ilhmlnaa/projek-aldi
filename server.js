const express = require("express");
const path = require("path");
const mongoose = require("mongoose");
const dotenv = require("dotenv");
const multer = require("multer");
const fs = require("fs");
const data = require("./data");
const cors = require("cors");
const midtransClient = require('midtrans-client');

// Load environment variables
dotenv.config();

// Initialize Midtrans
const snap = new midtransClient.Snap({
  isProduction: process.env.MIDTRANS_IS_PRODUCTION === 'true',
  serverKey: process.env.MIDTRANS_SERVER_KEY
});

const app = express();

// CORS middleware - allow all origins for now, configure as needed
app.use(cors());

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Ensure upload directory exists
const uploadDir = path.join(__dirname, "./public/images/products");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Configure multer for file upload
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  },
});

const upload = multer({
  storage: storage,
  fileFilter: function (req, file, cb) {
    if (file.mimetype.startsWith("image/")) {
      cb(null, true);
    } else {
      cb(new Error("Only image files are allowed"), false);
    }
  },
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
  },
});

dotenv.config();

// Health check endpoint for Render
app.get("/api/health", (req, res) => {
  res.status(200).json({
    status: "OK",
    message: "Server is running",
    timestamp: new Date().toISOString(),
  });
});

mongoose.connect(process.env.MONGODB_URI, {
  useNewUrlParser: true,
  useCreateIndex: true,
  useUnifiedTopology: true,
});

const Product = mongoose.model(
  'products',
  new mongoose.Schema({
    name: String,
    image: String,
    price: Number,
    calorie: Number,
    category: String,
    temperature: String, // Tambahkan field temperature
    stock: { type: Number, default: 100 }, // Tambahkan field stok
  })
);

app.get('/api/products/seed', async (req, res) => {
  try {
    await Product.deleteMany({});
    const products = await Product.insertMany(data.products);
    res.send({ message: 'Products seeded successfully', count: products.length });
  } catch (error) {
    res.status(500).send({ error: error.message });
  }
});

app.get("/api/products", async (req, res) => {
  try {
    const { category } = req.query;
    const products = await Product.find(category ? { category } : {});
    res.send(products);
  } catch (error) {
    res.status(500).send({ error: error.message });
  }
});

app.post("/api/products", async (req, res) => {
  const newProduct = new Product(req.body);
  const savedProduct = await newProduct.save();
  res.send(savedProduct);
});

// Upload image endpoint
app.post("/api/upload", upload.single("image"), (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).send({ message: "No file uploaded" });
    }
    const imagePath = `/images/products/${req.file.filename}`;
    res.send({
      message: "File uploaded successfully",
      imagePath: imagePath,
    });
  } catch (error) {
    res.status(500).send({ message: "Upload failed", error: error.message });
  }
});

// Hapus produk
app.delete("/api/products/:id", async (req, res) => {
  const deleted = await Product.findByIdAndDelete(req.params.id);
  if (deleted) {
    res.send({ message: "Product deleted" });
  } else {
    res.status(404).send({ message: "Product not found" });
  }
});

// Update produk
app.put("/api/products/:id", async (req, res) => {
  try {
    const updated = await Product.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );
    if (updated) {
      res.send(updated);
    } else {
      res.status(404).send({ message: "Product not found" });
    }
  } catch (error) {
    res.status(500).send({ message: "Update failed", error: error.message });
  }
});

app.get("/api/categories", (req, res) => {
  res.send(data.categories);
});

const Order = mongoose.model(
  "Order",
  new mongoose.Schema(
    {
      number: { type: Number, default: 0 },
      orderType: String,
      paymentType: String,
      isPaid: { type: Boolean, default: false },
      isReady: { type: Boolean, default: false },
      inProgress: { type: Boolean, default: true },
      isCanceled: { type: Boolean, default: false },
      isDelivered: { type: Boolean, default: false },
      itemsPrice: Number,
      taxPrice: Number,
      totalPrice: Number,
      // Midtrans fields
      snapToken: String,
      transactionId: String,
      transactionStatus: String,
      orderItems: [
        {
          name: String,
          price: Number,
          quantity: Number,
        },
      ],
    },
    {
      timestamps: true,
    }
  )
);

app.get("/api/orders", async (req, res) => {
  const orders = await Order.find({ isDelivered: false, isCanceled: false });
  res.send(orders);
});

// Create Midtrans Snap Token
app.post("/api/payment/snap-token", async (req, res) => {
  try {
    const { orderId, totalPrice, customerDetails, itemDetails } = req.body;
    
    const parameter = {
      transaction_details: {
        order_id: orderId,
        gross_amount: totalPrice
      },
      customer_details: customerDetails,
      item_details: itemDetails,
      callbacks: {
        finish: `${req.protocol}://${req.get('host')}/payment-success`
      },
      // Custom expiry time
      custom_expiry: {
        order_time: new Date().toISOString().replace(/T/, ' ').replace(/\..+/, '') + ' +0700',
        expiry_duration: 30,
        unit: 'minute'
      }
    };

    const transaction = await snap.createTransaction(parameter);
    res.json({
      token: transaction.token,
      redirect_url: transaction.redirect_url
    });
  } catch (error) {
    console.error('Error creating snap token:', error);
    res.status(500).json({ 
      message: 'Failed to create payment token',
      error: error.message 
    });
  }
});

// Handle Midtrans notification
app.post("/api/payment/notification", async (req, res) => {
  try {
    const notification = req.body;
    const orderId = notification.order_id;
    const transactionStatus = notification.transaction_status;
    const fraudStatus = notification.fraud_status;

    console.log('Received notification:', notification);

    // Find the order
    const order = await Order.findOne({ 
      $or: [
        { transactionId: orderId },
        { _id: orderId.replace('ORDER-', '') }
      ]
    });

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    // Update order status based on transaction status
    if (transactionStatus === 'capture') {
      if (fraudStatus === 'challenge') {
        order.transactionStatus = 'challenge';
      } else if (fraudStatus === 'accept') {
        order.isPaid = true;
        order.transactionStatus = 'success';
      }
    } else if (transactionStatus === 'settlement') {
      order.isPaid = true;
      order.transactionStatus = 'success';
    } else if (transactionStatus === 'cancel' || 
               transactionStatus === 'deny' || 
               transactionStatus === 'expire') {
      order.transactionStatus = 'failed';
      order.isCanceled = true;
    } else if (transactionStatus === 'pending') {
      order.transactionStatus = 'pending';
    }

    await order.save();
    res.status(200).json({ message: 'OK' });
  } catch (error) {
    console.error('Error handling notification:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

app.put("/api/orders/:id", async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (order) {
    if (req.body.action === "ready") {
      order.isReady = true;
      order.inProgress = false;
    } else if (req.body.action === "deliver") {
      order.isDelivered = true;
    } else if (req.body.action === "cancel") {
      order.isCanceled = true;
    }
    await order.save();

    res.send({ message: "Done" });
  } else {
    req.status(404).message({ message: "Order not found" });
  }
});
app.post('/api/orders', async (req, res) => {
  // Ambil tanggal hari ini (tanpa jam)
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(today.getDate() + 1);
  // Cari order terakhir di hari ini
  const lastOrderToday = await Order.find({
    createdAt: {
      $gte: today,
      $lt: tomorrow
    }
  }).sort({ number: -1 }).limit(1);
  const lastNumber = lastOrderToday.length === 0 ? 0 : lastOrderToday[0].number;
  if (
    !req.body.orderType ||
    !req.body.paymentType ||
    !req.body.orderItems ||
    req.body.orderItems.length === 0
  ) {
    return res.send({ message: 'Data is required.' });
  }
  // Kurangi stok produk sesuai pesanan, validasi stok cukup
  for (const item of req.body.orderItems) {
    const qty = typeof item.quantity === 'number' && item.quantity > 0 ? item.quantity : 1;
    let productDoc;
    if (item._id) {
      productDoc = await Product.findById(item._id);
    } else {
      productDoc = await Product.findOne({ name: item.name });
    }
    if (!productDoc || typeof productDoc.stock !== 'number' || productDoc.stock < qty) {
      return res.status(400).send({ message: `Stok produk ${item.name} tidak cukup.` });
    }
    await Product.updateOne(
      { _id: productDoc._id },
      { $inc: { stock: -qty } }
    );
  }
    // Nomor antrian direset per hari
  const orderData = { ...req.body, number: lastNumber + 1 };
  
  // Jika payment type adalah QRIS dan menggunakan Midtrans, buat Snap token
  if (req.body.paymentType === 'QRIS' && req.body.useMidtrans) {
    try {
      const orderId = `ORDER-${Date.now()}`;
      const itemDetails = req.body.orderItems.map(item => ({
        id: item._id || item.name.replace(/\s+/g, '-').toLowerCase(),
        price: item.price,
        quantity: item.quantity,
        name: item.name
      }));

      // Tambahkan pajak sebagai item terpisah
      itemDetails.push({
        id: 'tax',
        price: 2000,
        quantity: 1,
        name: 'Tax'
      });

      // Calculate correct gross amount from item details (sudah termasuk pajak)
      const calculatedGrossAmount = itemDetails.reduce((total, item) => {
        return total + (item.price * item.quantity);
      }, 0);

      console.log('Order items:', req.body.orderItems);
      console.log('Item details (with tax):', itemDetails);
      console.log('Received totalPrice from frontend:', req.body.totalPrice);
      console.log('Calculated gross amount (with tax):', calculatedGrossAmount);

      const parameter = {
        transaction_details: {
          order_id: orderId,
          gross_amount: calculatedGrossAmount // Use calculated amount yang sudah include pajak
        },
        item_details: itemDetails, // Ini sudah include pajak sebagai item terpisah
        customer_details: {
          first_name: "Coffee Shop",
          email: "customer@coffeeshop.com",
          phone: "08123456789"
        },
        // Custom expiry time
        custom_expiry: {
          order_time: new Date().toISOString().replace(/T/, ' ').replace(/\..+/, '') + ' +0700',
          expiry_duration: 30,
          unit: 'minute'
        }
      };

      const transaction = await snap.createTransaction(parameter);
      orderData.snapToken = transaction.token;
      orderData.transactionId = orderId;
      orderData.transactionStatus = 'pending';
      
      // Remove useMidtrans flag from saved data
      delete orderData.useMidtrans;
    } catch (error) {
      console.error('Error creating snap token:', error);
      return res.status(500).send({ message: 'Failed to create payment token' });
    }
  }
  
  const order = await Order(orderData).save();
  res.send(order);
});

app.get("/api/orders/queue", async (req, res) => {
  const inProgressOrders = await Order.find(
    { inProgress: true, isCanceled: false },
    "number"
  );
  const servingOrders = await Order.find(
    { isReady: true, isDelivered: false },
    "number"
  );

  res.send({ inProgressOrders, servingOrders });
});

app.use("/images", express.static(path.join(__dirname, "public/images")));

app.use(express.static(path.join(__dirname, "/build")));

app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "/build/index.html"));
});

const port = process.env.PORT || 5000;

app.listen(port, () => {
  console.log(`serve at http://localhost:${port}`);
});
