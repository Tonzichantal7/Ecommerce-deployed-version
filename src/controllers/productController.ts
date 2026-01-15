import { Response } from 'express';
import Product from '../models/Product';
import Category from '../models/Category';
import { AuthRequest, UserRole } from '../types';

export const getAllProducts = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const products = await Product.find();
    res.status(200).json({ products });
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getProductById = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const product = await Product.findOne({ id: req.params.id });
    if (!product) {
      res.status(404).json({ error: 'Product not found' });
      return;
    }

    res.status(200).json({ product });
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const createProduct = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { name, price, description, categoryId, inStock, quantity } = req.body;

    if (!name || price === undefined || !categoryId || inStock === undefined || quantity === undefined) {
      res.status(400).json({ error: 'Name, price, categoryId, inStock, and quantity are required' });
      return;
    }

    const category = await Category.findOne({ id: categoryId });
    if (!category) {
      res.status(404).json({ error: 'Category not found' });
      return;
    }

    const product = await Product.create({
      name,
      price,
      description,
      categoryId,
      inStock,
      quantity,
      vendorId: req.user!.id
    });

    res.status(201).json({ product });
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const updateProduct = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const product = await Product.findOne({ id: req.params.id });
    if (!product) {
      res.status(404).json({ error: 'Product not found' });
      return;
    }

    if (req.user!.role === UserRole.VENDOR && product.vendorId !== req.user!.id) {
      res.status(403).json({ error: 'You can only update your own products' });
      return;
    }

    const { name, price, description, categoryId, inStock, quantity } = req.body;
    const updateData: any = {};

    if (name) updateData.name = name;
    if (price !== undefined) updateData.price = price;
    if (description !== undefined) updateData.description = description;
    if (categoryId) {
      const category = await Category.findOne({ id: categoryId });
      if (!category) {
        res.status(404).json({ error: 'Category not found' });
        return;
      }
      updateData.categoryId = categoryId;
    }
    if (inStock !== undefined) updateData.inStock = inStock;
    if (quantity !== undefined) updateData.quantity = quantity;

    const updatedProduct = await Product.findOneAndUpdate(
      { id: req.params.id },
      updateData,
      { new: true }
    );

    res.status(200).json({ product: updatedProduct });
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const deleteProduct = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const product = await Product.findOne({ id: req.params.id });
    if (!product) {
      res.status(404).json({ error: 'Product not found' });
      return;
    }

    if (req.user!.role === UserRole.VENDOR && product.vendorId !== req.user!.id) {
      res.status(403).json({ error: 'You can only delete your own products' });
      return;
    }

    await Product.findOneAndDelete({ id: req.params.id });
    res.status(200).json({ message: 'Product deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};
