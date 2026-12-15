
const express = require('express');
const cors = require('cors');
require('dotenv').config();

const connectDB = require('./db');

const app = express();

app.use(cors());
app.use(express.json());

connectDB();

// User Routes
app.use('/api/user', require('./Router/UserRouter'));

// Product Routes
app.use('/api/product', require('./Router/ProductRouter'));
app.use('/api/order', require('./Router/OrderRouter'));
app.get('/', (req, res) => {
    res.send("E-commerce Backend Running Successfully");
});

const PORT = process.env.PORT || 4500;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
