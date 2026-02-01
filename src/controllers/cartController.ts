import { Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import Cart from '../models/Cart';
import Product from '../models/Product';
import { AuthRequest } from '../types';

export const getCart = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const cart = await Cart.findOne({ userId: req.user!.id });
    if (!cart) {
      res.status(200).json({ cart: { items: [] } });
      return;
    }

    // Populate cart items with product details
    const populatedItems = await Promise.all(
      cart.items.map(async (item) => {
        const product = await Product.findOne({ id: item.productId });
        return {
          id: item.id,
          productId: item.productId,
          name: product?.name || 'Unknown Product',
          price: item.price,
          image: product?.images?.[0] || '',
          quantity: item.quantity
        };
      })
    );

    res.status(200).json({ cart: { ...cart.toObject(), items: populatedItems } });
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const addToCart = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { productId, quantity } = req.body;

    if (!productId || !quantity) {
      res.status(400).json({ error: 'Product ID and quantity are required' });
      return;
    }

    // Try to find product by id (UUID) or _id (MongoDB ObjectId)
    let product;
    try {
      // First try as UUID
      product = await Product.findOne({ id: productId });
      if (!product) {
        // If not found as UUID, try as ObjectId
        const mongoose = require('mongoose');
        if (mongoose.Types.ObjectId.isValid(productId)) {
          product = await Product.findById(productId);
        }
      }
    } catch (error) {
      // If there's an error with ObjectId casting, just search by id
      product = await Product.findOne({ id: productId });
    }
    if (!product) {
      res.status(404).json({ error: 'Product not found' });
      return;
    }

    if (!product.inStock || product.quantity < quantity) {
      res.status(400).json({ error: 'Product not available in requested quantity' });
      return;
    }

    let cart = await Cart.findOne({ userId: req.user!.id });
    if (!cart) {
      cart = await Cart.create({
        userId: req.user!.id,
        items: [{ id: uuidv4(), productId, quantity, price: product.price }]
      });
    } else {
      const existingItem = cart.items.find(i => i.productId === productId);
      if (existingItem) {
        existingItem.quantity += quantity;
      } else {
        cart.items.push({ id: uuidv4(), productId, quantity, price: product.price });
      }
      cart.updatedAt = new Date();
      await cart.save();
    }

    res.status(200).json({
      Message: 'Product added to cart' });
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const updateCartItem = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { quantity } = req.body;

    if (quantity === undefined) {
      res.status(400).json({ error: 'Quantity is required' });
      return;
    }

    const cart = await Cart.findOne({ userId: req.user!.id });
    if (!cart) {
      res.status(404).json({ error: 'Cart or item not found' });
      return;
    }

    const item = cart.items.find(i => i.id === req.params.itemId);
    if (!item) {
      res.status(404).json({ error: 'Cart or item not found' });
      return;
    }

    item.quantity = quantity;
    cart.updatedAt = new Date();
    await cart.save();

    res.status(200).json({ cart });
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const removeFromCart = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const cart = await Cart.findOne({ userId: req.user!.id });
    if (!cart) {
      res.status(404).json({ error: 'Cart or item not found' });
      return;
    }

    const index = cart.items.findIndex(i => i.id === req.params.itemId);
    if (index === -1) {
      res.status(404).json({ error: 'Cart or item not found' });
      return;
    }

    cart.items.splice(index, 1);
    cart.updatedAt = new Date();
    await cart.save();

    res.status(200).json({ cart });
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const clearCart = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const cart = await Cart.findOneAndDelete({ userId: req.user!.id });
    if (!cart) {
      res.status(404).json({ error: 'Cart not found' });
      return;
    }

    res.status(200).json({ message: 'Cart cleared successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};
