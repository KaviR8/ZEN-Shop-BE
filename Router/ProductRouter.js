
const express = require('express');

const router = express.Router();

const {
    addProduct,
    getAllProducts,
    getProductById,
    updateProduct,
    deleteProduct
} = require('../Controller/ProductController');

// const verifyToken = require('../Middleware/verifyToken');
const verifyAdmin = require('../Middleware/verifyAdmin');
const verifyToken = require("../Middleware/verifyToken")

// PUBLIC ROUTES
router.get('/getAll', getAllProducts);

router.get('/get/:id', getProductById);

// ADMIN ROUTES
router.post('/add', verifyToken, verifyAdmin, addProduct);

router.put('/update/:id', verifyToken, verifyAdmin, updateProduct);

router.delete('/delete/:id', verifyToken, verifyAdmin, deleteProduct);

module.exports = router;
