import { Response } from 'express';
import Order from '../models/Order';
import Cart from '../models/Cart';
import Product from '../models/Product';
import User from '../models/User';
import { AuthRequest, UserRole } from '../types';
import { sendOrderPlacedEmail, sendOrderStatusUpdateEmail } from '../services/emailService';

// Customer endpoints
export const createOrder = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    // Get user's cart
    const cart = await Cart.findOne({ userId: req.user!.id });
    if (!cart || cart.items.length === 0) {
      res.status(400).json({ error: 'Cart is empty' });
      return;
    }

    // Get product details and calculate total
    let totalAmount = 0;
    const orderItems = [];

    for (const item of cart.items) {
      // Try to find product by id (UUID) or _id (MongoDB ObjectId)
      let product;
      try {
        // First try as UUID
        product = await Product.findOne({ id: item.productId });
        if (!product) {
          // If not found as UUID, try as ObjectId
          const mongoose = require('mongoose');
          if (mongoose.Types.ObjectId.isValid(item.productId)) {
            product = await Product.findById(item.productId);
          }
        }
      } catch (error) {
        // If there's an error with ObjectId casting, just search by id
        product = await Product.findOne({ id: item.productId });
      }
      if (!product) {
        res.status(404).json({ error: `Product ${item.productId} not found` });
        return;
      }

      // Check stock availability
      if (!product.inStock || product.quantity < item.quantity) {
        res.status(400).json({ error: `Product ${product.name} not available in requested quantity` });
        return;
      }

      orderItems.push({
        productId: item.productId,
        name: product.name,
        price: item.price,
        quantity: item.quantity
      });

      totalAmount += item.price * item.quantity;
    }

    // Create order
    const order = await Order.create({
      userId: req.user!.id,
      items: orderItems,
      totalAmount,
      status: 'pending'
    });

    // Update product stock
    for (const item of cart.items) {
      await Product.findOneAndUpdate(
        { id: item.productId },
        { $inc: { quantity: -item.quantity } }
      );
    }

    // Clear cart after order
    await Cart.findOneAndDelete({ userId: req.user!.id });

    // Send order confirmation email
    const user = await User.findOne({ id: req.user!.id });
    if (user) {
      await sendOrderPlacedEmail(user.email, order.id, totalAmount);
    }

    res.status(201).json({ order });
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getMyOrders = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const orders = await Order.find({ userId: req.user!.id }).sort({ createdAt: -1 });
    res.status(200).json({ orders });
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getMyOrderById = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const order = await Order.findOne({ id: req.params.id });
    if (!order) {
      res.status(404).json({ error: 'Order not found' });
      return;
    }

    // Check ownership
    if (order.userId !== req.user!.id) {
      res.status(403).json({ error: 'Access denied' });
      return;
    }

    res.status(200).json({ order });
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const cancelMyOrder = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const order = await Order.findOne({ id: req.params.id });
    if (!order) {
      res.status(404).json({ error: 'Order not found' });
      return;
    }

    // Check ownership
    if (order.userId !== req.user!.id) {
      res.status(403).json({ error: 'Access denied' });
      return;
    }

    // Can only cancel pending orders
    if (order.status !== 'pending') {
      res.status(400).json({ error: 'Can only cancel pending orders' });
      return;
    }

    order.status = 'cancelled';
    order.updatedAt = new Date();
    await order.save();

    res.status(200).json({ order });
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Admin endpoints
export const getAllOrders = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const orders = await Order.find().sort({ createdAt: -1 });
    res.status(200).json({ orders });
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const updateOrderStatus = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { status } = req.body;

    if (!status) {
      res.status(400).json({ error: 'Status is required' });
      return;
    }

    const validStatuses = ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'];
    if (!validStatuses.includes(status)) {
      res.status(400).json({ error: 'Invalid status' });
      return;
    }

    const order = await Order.findOne({ id: req.params.id });
    if (!order) {
      res.status(404).json({ error: 'Order not found' });
      return;
    }

    // Prevent updating delivered or cancelled orders
    if (order.status === 'delivered' || order.status === 'cancelled') {
      res.status(400).json({ error: 'Cannot update completed orders' });
      return;
    }

    order.status = status;
    order.updatedAt = new Date();
    await order.save();

    // Send order status update email
    const user = await User.findOne({ id: order.userId });
    if (user) {
      await sendOrderStatusUpdateEmail(user.email, order.id, status);
    }

    res.status(200).json({ order });
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};