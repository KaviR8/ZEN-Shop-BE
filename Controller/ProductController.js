
const mongoose = require('mongoose');
const Product = require('../Model/Product');

// ADD PRODUCT
const addProduct = async (req, res) => {

    try {

        const {
            name,
            description,
            price,
            category,
            brand,
            image,
            stock
        } = req.body;

        if (
            !name ||
            !description ||
            price === undefined ||
            !category ||
            !brand ||
            !image ||
            stock === undefined
        ) {
            return res.status(400).json({
                success: false,
                message: "All fields are required"
            });
        }

        if (
            !Number.isFinite(Number(price)) ||
            !Number.isFinite(Number(stock)) ||
            Number(price) < 0 ||
            Number(stock) < 0
        ) {
            return res.status(400).json({
                success: false,
                message: "Price and stock must be valid non-negative numbers"
            });
        }

        const product = new Product({
            name,
            description,
            price: Number(price),
            category,
            brand,
            image,
            stock: Number(stock)
        });

        await product.save();

        res.status(201).json({
            success: true,
            message: "Product added successfully",
            data: product
        });

    } catch (error) {

        res.status(500).json({
            success: false,
            message: error.message
        });

    }

};


// GET ALL PRODUCTS
const getAllProducts = async (req, res) => {

    try {

        const { category, search } = req.query;

        let filter = {};

        if (category) {
            filter.category = {
                $regex: category,
                $options: 'i'
            };
        }

        if (search) {
            filter.$or = [
                { name: { $regex: search, $options: 'i' } },
                { brand: { $regex: search, $options: 'i' } },
                { category: { $regex: search, $options: 'i' } }
            ];
        }

        const products = await Product.find(filter).sort({
            createdAt: -1
        });

        res.status(200).json({
            success: true,
            count: products.length,
            data: products
        });

    } catch (error) {

        res.status(500).json({
            success: false,
            message: error.message
        });

    }

};


// GET SINGLE PRODUCT
const getProductById = async (req, res) => {

    try {

        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid product ID"
            });
        }

        const product = await Product.findById(id);

        if (!product) {
            return res.status(404).json({
                success: false,
                message: "Product not found"
            });
        }

        res.status(200).json({
            success: true,
            data: product
        });

    } catch (error) {

        res.status(500).json({
            success: false,
            message: error.message
        });

    }

};


// UPDATE PRODUCT
const updateProduct = async (req, res) => {

    try {

        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid product ID"
            });
        }

        const allowedFields = [
            'name',
            'description',
            'price',
            'category',
            'brand',
            'image',
            'stock'
        ];

        const updates = {};

        for (const field of allowedFields) {
            if (req.body[field] !== undefined) {
                updates[field] = req.body[field];
            }
        }

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({
                success: false,
                message: "No fields provided to update"
            });
        }

        if (
            updates.price !== undefined &&
            (!Number.isFinite(Number(updates.price)) ||
            Number(updates.price) < 0)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid price"
            });
        }

        if (
            updates.stock !== undefined &&
            (!Number.isInteger(Number(updates.stock)) ||
            Number(updates.stock) < 0)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid stock"
            });
        }

        if (updates.price !== undefined) {
            updates.price = Number(updates.price);
        }

        if (updates.stock !== undefined) {
            updates.stock = Number(updates.stock);
        }

        const product = await Product.findByIdAndUpdate(
            id,
            updates,
            {
                new: true,
                runValidators: true
            }
        );

        if (!product) {
            return res.status(404).json({
                success: false,
                message: "Product not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Product updated successfully",
            data: product
        });

    } catch (error) {

        res.status(500).json({
            success: false,
            message: error.message
        });

    }

};


// DELETE PRODUCT
const deleteProduct = async (req, res) => {

    try {

        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid product ID"
            });
        }

        const product = await Product.findByIdAndDelete(id);

        if (!product) {
            return res.status(404).json({
                success: false,
                message: "Product not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Product deleted successfully"
        });

    } catch (error) {

        res.status(500).json({
            success: false,
            message: error.message
        });

    }

};


module.exports = {
    addProduct,
    getAllProducts,
    getProductById,
    updateProduct,
    deleteProduct
};
