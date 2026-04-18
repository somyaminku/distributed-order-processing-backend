const express = require('express');
const multer = require('multer');
const { uploadOrders } = require('../controllers/orderController');

const router = express.Router();
const upload = multer({ dest: 'uploads/' });

router.post('/upload-orders', upload.single('file'), uploadOrders);

module.exports = router;