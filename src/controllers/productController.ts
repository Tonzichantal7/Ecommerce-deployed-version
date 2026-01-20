// controllers/productController.ts
import { Response } from 'express';
import fs from 'fs';
import path from 'path';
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
      // If there are uploaded files but validation fails, delete them
      if (req.files && Array.isArray(req.files)) {
        req.files.forEach((file: Express.Multer.File) => {
          fs.unlinkSync(file.path);
        });
      }
      
      res.status(400).json({ error: 'Name, price, categoryId, inStock, and quantity are required' });
      return;
    }

    const category = await Category.findOne({ id: categoryId });
    if (!category) {
      // Delete uploaded files if category not found
      if (req.files && Array.isArray(req.files)) {
        req.files.forEach((file: Express.Multer.File) => {
          fs.unlinkSync(file.path);
        });
      }
      
      res.status(404).json({ error: 'Category not found' });
      return;
    }

    // Process uploaded images
    const images: string[] = [];
    if (req.files && Array.isArray(req.files)) {
      req.files.forEach((file: Express.Multer.File) => {
        // Convert to relative path for frontend access
        const relativePath = `/uploads/products/${path.basename(file.filename)}`;
        images.push(relativePath);
      });
    }

    const product = await Product.create({
      name,
      price,
      description,
      categoryId,
      inStock,
      quantity,
      vendorId: req.user!.id,
      images
    });

    res.status(201).json({ product });
  } catch (error) {
    // Clean up uploaded files on error
    if (req.files && Array.isArray(req.files)) {
      req.files.forEach((file: Express.Multer.File) => {
        if (fs.existsSync(file.path)) {
          fs.unlinkSync(file.path);
        }
      });
    }
    
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const updateProduct = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const product = await Product.findOne({ id: req.params.id });
    if (!product) {
      // Clean up uploaded files if product not found
      if (req.files && Array.isArray(req.files)) {
        req.files.forEach((file: Express.Multer.File) => {
          fs.unlinkSync(file.path);
        });
      }
      
      res.status(404).json({ error: 'Product not found' });
      return;
    }

    if (req.user!.role === UserRole.VENDOR && product.vendorId !== req.user!.id) {
      // Clean up uploaded files if not authorized
      if (req.files && Array.isArray(req.files)) {
        req.files.forEach((file: Express.Multer.File) => {
          fs.unlinkSync(file.path);
        });
      }
      
      res.status(403).json({ error: 'You can only update your own products' });
      return;
    }

    const { name, price, description, categoryId, inStock, quantity, deleteImages } = req.body;
    const updateData: any = {};

    if (name) updateData.name = name;
    if (price !== undefined) updateData.price = price;
    if (description !== undefined) updateData.description = description;
    if (categoryId) {
      const category = await Category.findOne({ id: categoryId });
      if (!category) {
        // Clean up uploaded files if category not found
        if (req.files && Array.isArray(req.files)) {
          req.files.forEach((file: Express.Multer.File) => {
            fs.unlinkSync(file.path);
          });
        }
        
        res.status(404).json({ error: 'Category not found' });
        return;
      }
      updateData.categoryId = categoryId;
    }
    if (inStock !== undefined) updateData.inStock = inStock;
    if (quantity !== undefined) updateData.quantity = quantity;

    // Handle new images
    if (req.files && Array.isArray(req.files) && req.files.length > 0) {
      const newImages: string[] = product.images || [];
      req.files.forEach((file: Express.Multer.File) => {
        const relativePath = `/uploads/products/${path.basename(file.filename)}`;
        newImages.push(relativePath);
      });
      updateData.images = newImages;
    }

    // Handle image deletion
    if (deleteImages) {
      const imagesToDelete = Array.isArray(deleteImages) ? deleteImages : [deleteImages];
      const currentImages = product.images || [];
      
      // Filter out images to delete
      updateData.images = currentImages.filter((img: string) => !imagesToDelete.includes(img));
      
      // Delete image files from server
      imagesToDelete.forEach((imagePath: string) => {
        const filename = path.basename(imagePath);
        const filePath = path.join(__dirname, '..', 'uploads', 'products', filename);
        if (fs.existsSync(filePath)) {
          fs.unlinkSync(filePath);
        }
      });
    }

    const updatedProduct = await Product.findOneAndUpdate(
      { id: req.params.id },
      updateData,
      { new: true }
    );

    res.status(200).json({ product: updatedProduct });
  } catch (error) {
    // Clean up uploaded files on error
    if (req.files && Array.isArray(req.files)) {
      req.files.forEach((file: Express.Multer.File) => {
        if (fs.existsSync(file.path)) {
          fs.unlinkSync(file.path);
        }
      });
    }
    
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

    // Delete associated image files
    if (product.images && product.images.length > 0) {
      product.images.forEach((imagePath: string) => {
        const filename = path.basename(imagePath);
        // controllers are under src/controllers, uploads is at projectRoot/uploads
        const filePath = path.join(__dirname, '../../uploads/products', filename);
        if (fs.existsSync(filePath)) {
          fs.unlinkSync(filePath);
        }
      });
    }

    await Product.findOneAndDelete({ id: req.params.id });
    res.status(200).json({ message: 'Product deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

// New function to upload multiple images for a product
export const uploadProductImages = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const product = await Product.findOne({ id: req.params.id });
    if (!product) {
      // Clean up uploaded files if product not found
      if (req.files && Array.isArray(req.files)) {
        req.files.forEach((file: Express.Multer.File) => {
          fs.unlinkSync(file.path);
        });
      }
      
      res.status(404).json({ error: 'Product not found' });
      return;
    }

    if (req.user!.role === UserRole.VENDOR && product.vendorId !== req.user!.id) {
      // Clean up uploaded files if not authorized
      if (req.files && Array.isArray(req.files)) {
        req.files.forEach((file: Express.Multer.File) => {
          fs.unlinkSync(file.path);
        });
      }
      
      res.status(403).json({ error: 'You can only update your own products' });
      return;
    }

    // Process uploaded images
    const newImages: string[] = product.images || [];
    if (req.files && Array.isArray(req.files)) {
      req.files.forEach((file: Express.Multer.File) => {
        const relativePath = `/uploads/products/${path.basename(file.filename)}`;
        newImages.push(relativePath);
      });
    }

    const updatedProduct = await Product.findOneAndUpdate(
      { id: req.params.id },
      { images: newImages },
      { new: true }
    );

    res.status(200).json({ 
      message: 'Images uploaded successfully',
      product: updatedProduct 
    });
  } catch (error) {
    // Clean up uploaded files on error
    if (req.files && Array.isArray(req.files)) {
      req.files.forEach((file: Express.Multer.File) => {
        if (fs.existsSync(file.path)) {
          fs.unlinkSync(file.path);
        }
      });
    }
    
    res.status(500).json({ error: 'Internal server error' });
  }
};

// New function to delete specific images
export const deleteProductImages = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { images } = req.body;
    
    if (!images || !Array.isArray(images) || images.length === 0) {
      res.status(400).json({ error: 'Images array is required' });
      return;
    }

    const product = await Product.findOne({ id: req.params.id });
    if (!product) {
      res.status(404).json({ error: 'Product not found' });
      return;
    }

    if (req.user!.role === UserRole.VENDOR && product.vendorId !== req.user!.id) {
      res.status(403).json({ error: 'You can only update your own products' });
      return;
    }

    const currentImages = product.images || [];
    const updatedImages = currentImages.filter((img: string) => !images.includes(img));

    // Delete image files from server
    images.forEach((imagePath: string) => {
      const filename = path.basename(imagePath);
      const filePath = path.join(__dirname, '../../uploads/products', filename);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    });

    const updatedProduct = await Product.findOneAndUpdate(
      { id: req.params.id },
      { images: updatedImages },
      { new: true }
    );

    res.status(200).json({ 
      message: 'Images deleted successfully',
      product: updatedProduct 
    });
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};