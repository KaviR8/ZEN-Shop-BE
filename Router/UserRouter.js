
const express = require('express');

const router = express.Router();

const {
    signup,
    login,
    getAllUsers
} = require('../Controller/UserController');
const verifyToken = require('../Middleware/verifyTOken');
const verifyAdmin = require('../Middleware/verifyAdmin');

router.post('/signup', signup);

router.post('/login', login);
router.get('/all',verifyToken, verifyAdmin, getAllUsers);
module.exports = router;
