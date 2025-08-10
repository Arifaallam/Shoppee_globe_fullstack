const express = require('express');
const router = express.Router();
const Order = require('../models/Order');
const Product = require('../models/Product');
const User = require('../models/User');
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');

// Get all orders (admin)
router.get('/', async (req, res) => {
  try {
    const orders = await Order.find().populate('user', 'username').populate('items.product');
    res.json(orders);
  } catch (error) {
    console.error('Error fetching orders:', error);
    res.status(500).json({ message: 'Error fetching orders', error: error.message });
  }
});

// Get orders for a specific user
router.get('/user/:userId', async (req, res) => {
  try {
    const orders = await Order.find({ user: req.params.userId }).populate('items.product');
    res.json(orders);
  } catch (error) {
    console.error('Error fetching user orders:', error);
    res.status(500).json({ message: 'Error fetching user orders', error: error.message });
  }
});

// Create new order (checkout)
router.post('/', async (req, res) => {
  try {
    let {
      userId,
      username,
      items,
      shippingAddress,
      paymentMethod
    } = req.body;

    console.log('Creating order with data:', req.body);

    // Try to extract userId from Authorization token first
    try {
      const authHeader = req.headers.authorization || '';
      const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;
      if (token) {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        if (decoded?.userId) {
          userId = userId || decoded.userId;
        }
      }
    } catch (e) {
      console.warn('JWT decode failed for orders POST:', e.message);
    }

    // Backfill userId from username if still missing
    if (!userId && username) {
      const userDoc = await User.findOne({ username });
      if (userDoc) {
        userId = userDoc._id;
      }
    }

    // Validate required fields
    if (!userId || !username || !items || !items.length) {
      return res.status(400).json({ 
        message: 'Missing required fields: userId, username, items' 
      });
    }

    // Normalize client payment method values to schema enum
    const paymentMap = {
      gpay: 'paypal',
      card: 'credit_card',
      cod: 'cash_on_delivery'
    };
    const normalizedPayment = paymentMap[paymentMethod] || paymentMethod || 'cash_on_delivery';

    // Ensure each item points to a valid Product ObjectId
    const normalizedItems = [];
    for (const item of items) {
      let productIdCandidate = item.product;
      let productDoc = null;

      if (productIdCandidate && mongoose.Types.ObjectId.isValid(productIdCandidate)) {
        productDoc = await Product.findById(productIdCandidate).lean();
      }

      if (!productDoc) {
        // Try to find by title; if not found, create a minimal product
        if (item.title) {
          productDoc = await Product.findOne({ title: item.title });
        }
        if (!productDoc) {
          productDoc = await Product.create({
            title: item.title || 'Untitled Product',
            price: item.price || 0,
            description: item.description || `Auto-created for order by ${username}`,
            category: 'general',
            image: item.image || 'https://via.placeholder.com/300x300?text=No+Image',
            rating: { rate: 0, count: 0 },
            stock: 0,
            brand: ''
          });
        }
      }

      normalizedItems.push({
        title: item.title,
        price: item.price,
        quantity: item.quantity,
        image: item.image,
        product: productDoc._id
      });
    }

    // Calculate total amount from normalized items
    let totalAmount = 0;
    for (const item of normalizedItems) {
      totalAmount += item.price * item.quantity;
    }

    const newOrder = new Order({
      user: userId,
      username,
      items: normalizedItems,
      totalAmount,
      shippingAddress: shippingAddress || {},
      paymentMethod: normalizedPayment
    });

    const savedOrder = await newOrder.save();
    console.log('Order saved successfully:', savedOrder._id);
    
    res.status(201).json({
      message: 'Order created successfully',
      order: savedOrder
    });
  } catch (error) {
    console.error('Error creating order:', error);
    res.status(500).json({ message: 'Error creating order', error: error.message });
  }
});

// Get single order
router.get('/:id', async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('user', 'username')
      .populate('items.product');
    
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }
    
    res.json(order);
  } catch (error) {
    console.error('Error fetching order:', error);
    res.status(500).json({ message: 'Error fetching order', error: error.message });
  }
});

// Update order status
router.put('/:id/status', async (req, res) => {
  try {
    const { status } = req.body;
    
    if (!['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }
    
    const updatedOrder = await Order.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );
    
    if (!updatedOrder) {
      return res.status(404).json({ message: 'Order not found' });
    }
    
    res.json(updatedOrder);
  } catch (error) {
    console.error('Error updating order status:', error);
    res.status(500).json({ message: 'Error updating order status', error: error.message });
  }
});

module.exports = router;
