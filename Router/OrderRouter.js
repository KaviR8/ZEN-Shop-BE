
const express = require('express');
const router = express.Router();

const {
    createOrder,
    getMyOrders,
    getAllOrders,
    updateOrderStatus
} = require('../Controller/OrderController');

const verifyToken = require('../Middleware/verifyToken');
const verifyAdmin = require('../Middleware/verifyAdmin');

router.post('/create', verifyToken, createOrder);
router.get('/myOrders', verifyToken, getMyOrders);

router.get('/all', verifyToken, verifyAdmin, getAllOrders);
router.put('/status/:id', verifyToken, verifyAdmin, updateOrderStatus);

module.exports = router;
