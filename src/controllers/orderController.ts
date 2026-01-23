import { Response } from 'express';
import Order from '../models/Order';
import Cart from '../models/Cart';
import Product from '../models/Product';
import User from '../models/User';
import { AuthRequest, UserRole } from '../types';
import { sendOrderPlacedEmail, sendOrderStatusUpdateEmail } from '../services/emailService';
import { TransactionService } from '../services/transactionService';

// Customer endpoints
export const createOrder = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const cart = await Cart.findOne({ userId: req.user!.id });
    if (!cart || cart.items.length === 0) {
      res.status(400).json({ error: 'Cart is empty' });
      return;
    }
    
    const order = await TransactionService.createOrder(req.user!.id, cart.items);
    res.status(201).json({ order });
  } catch (error: any) {
    res.status(400).json({ error: error.message || 'Failed to create order' });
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

    const cancelledOrder = await TransactionService.cancelOrder(req.params.id as string);
    res.status(200).json({ order: cancelledOrder });
  } catch (error: any) {
    res.status(400).json({ error: error.message || 'Failed to cancel order' });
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