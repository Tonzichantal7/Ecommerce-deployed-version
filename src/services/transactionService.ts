import mongoose from 'mongoose';
import Order from '../models/Order';
import Product from '../models/Product';
import Cart from '../models/Cart';
import User from '../models/User';
import { sendOrderPlacedEmail } from './emailService';

export class TransactionService {
  static async createOrder(userId: string, cartItems: any[]) {
    const session = await mongoose.startSession();
    
    try {
      session.startTransaction();
      
      // Validate stock and calculate total
      let totalAmount = 0;
      const orderItems = [];
      
      for (const item of cartItems) {
        const product = await Product.findOne({ id: item.productId }).session(session);
        if (!product || product.quantity < item.quantity) {
          throw new Error(`Insufficient stock for ${product?.name || 'product'}`);
        }
        
        // Update product stock
        await Product.updateOne(
          { id: item.productId },
          { $inc: { quantity: -item.quantity } },
          { session }
        );
        
        orderItems.push({
          productId: item.productId,
          name: product.name,
          price: product.price,
          quantity: item.quantity
        });
        
        totalAmount += product.price * item.quantity;
      }
      
      // Create order
      const order = new Order({
        userId,
        items: orderItems,
        totalAmount,
        status: 'pending'
      });
      
      await order.save({ session });
      
      // Clear cart
      await Cart.deleteOne({ userId }, { session });
      
      await session.commitTransaction();
      
      // Send email notification (outside transaction)
      try {
        const user = await User.findOne({ id: userId });
        if (user) {
          await sendOrderPlacedEmail(user.email, order.id, order.totalAmount);
        }
      } catch (emailError) {
        console.error('Email notification failed:', emailError);
      }
      
      return order;
    } catch (error) {
      await session.abortTransaction();
      throw error;
    } finally {
      session.endSession();
    }
  }
  
  static async cancelOrder(orderId: string) {
    const session = await mongoose.startSession();
    
    try {
      session.startTransaction();
      
      const order = await Order.findOne({ id: orderId }).session(session);
      if (!order) throw new Error('Order not found');
      if (order.status !== 'pending') throw new Error('Cannot cancel order');
      
      // Restore product stock
      for (const item of order.items) {
        await Product.updateOne(
          { id: item.productId },
          { $inc: { quantity: item.quantity } },
          { session }
        );
      }
      
      // Update order status
      order.status = 'cancelled';
      order.updatedAt = new Date();
      await order.save({ session });
      
      await session.commitTransaction();
      return order;
    } catch (error) {
      await session.abortTransaction();
      throw error;
    } finally {
      session.endSession();
    }
  }
}