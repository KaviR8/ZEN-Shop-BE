
const mongoose = require('mongoose');
const Order = require('../Model/Order');
const Product = require('../Model/Product');

// Place Order
exports.createOrder = async (req, res) => {
    try {
        const { items, address, paymentMethod } = req.body;

        if (!items || !Array.isArray(items) || items.length === 0) {
            return res.status(400).json({ message: 'Cart is empty' });
        }

        const requiredFields = [
            'fullName', 'phone', 'addressLine',
            'city', 'state', 'postalCode'
        ];

        if (!address || requiredFields.some(field => !address[field]?.trim())) {
            return res.status(400).json({
                message: 'Please provide complete delivery address'
            });
        }

        // Check products and stock before changing anything
        const orderItems = [];
        let totalAmount = 0;

        for (const item of items) {
            const { productId, quantity } = item;

            if (!mongoose.Types.ObjectId.isValid(productId) ||
                !Number.isInteger(quantity) || quantity < 1) {
                return res.status(400).json({
                    message: 'Invalid product or quantity'
                });
            }

            const product = await Product.findById(productId);

            if (!product) {
                return res.status(404).json({
                    message: 'Product not found'
                });
            }

            if (product.stock < quantity) {
                return res.status(400).json({
                    message: `${product.name} has insufficient stock`
                });
            }

            orderItems.push({
                product: product._id,
                name: product.name,
                image: product.image,
                price: product.price,
                quantity
            });

            totalAmount += product.price * quantity;
        }

        // Reduce stock only after all items have passed validation
        for (const item of orderItems) {
            const result = await Product.updateOne(
                {
                    _id: item.product,
                    stock: { $gte: item.quantity }
                },
                {
                    $inc: { stock: -item.quantity }
                }
            );

            if (result.modifiedCount !== 1) {
                return res.status(409).json({
                    message: 'Stock changed. Please refresh your cart and try again.'
                });
            }
        }

        const order = new Order({
            user: req.user.id,
            items: orderItems,
            address,
            totalAmount,
            paymentMethod: paymentMethod === 'COD' ? 'COD' : 'COD'
        });

        await order.save();

        res.status(201).json({
            message: 'Order placed successfully',
            order
        });

    } catch (error) {
        res.status(500).json({
            message: 'Order creation failed',
            error: error.message
        });
    }
};

// Get logged-in user's orders
exports.getMyOrders = async (req, res) => {
    try {
        const orders = await Order.find({ user: req.user.id })
            .sort({ createdAt: -1 });

        res.status(200).json(orders);

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Admin: Get all orders
exports.getAllOrders = async (req, res) => {
    try {
        const orders = await Order.find()
            .populate('user', 'name email')
            .sort({ createdAt: -1 });

        res.status(200).json(orders);

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Admin: Update order status
exports.updateOrderStatus = async (req, res) => {
    try {
        const { status } = req.body;

        const allowedStatuses = [
            'Pending', 'Processing', 'Shipped',
            'Delivered', 'Cancelled'
        ];

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                message: 'Invalid order status'
            });
        }

        const order = await Order.findByIdAndUpdate(
            req.params.id,
            { status },
            { new: true, runValidators: true }
        );

        if (!order) {
            return res.status(404).json({
                message: 'Order not found'
            });
        }

        res.status(200).json({
            message: 'Order status updated',
            order
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
