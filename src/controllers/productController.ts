// controllers/productController.ts
import { Response } from 'express';
import fs from 'fs';
import path from 'path';
import Product from '../models/Product';
import Category from '../models/Category';
import { AuthRequest, UserRole } from '../types';
import mongoose from 'mongoose';
import { parsePagination, createPaginationResponse, parseSortOption } from '../utils/paginationUtils';
import { cleanupUploadedFiles, deleteFileIfExists } from '../utils/fileUtils';

export const getAllProducts = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { page, limit, category, minPrice, maxPrice, inStock, sort, search, isFeatured } = req.query;
    const { categoryId } = req.params; // For category route
    
    const filter: any = {};
    
    // Filtering
    if (category || categoryId) filter.categoryId = category || categoryId;
    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = Number(minPrice);
      if (maxPrice) filter.price.$lte = Number(maxPrice);
    }
    if (inStock !== undefined) filter.inStock = inStock === 'true';
    if (isFeatured !== undefined) filter.isFeatured = isFeatured === 'true';
    if (search) filter.$text = { $search: search as string };
    
    const { page: pageNum, limit: limitNum, skip } = parsePagination({ 
      page: page as string | number, 
      limit: limit as string | number 
    });
    const sortOption = parseSortOption(sort as string);
    
    const [products, total] = await Promise.all([
      Product.find(filter).sort(sortOption).skip(skip).limit(limitNum),
      Product.countDocuments(filter)
    ]);
    
    res.status(200).json({ 
      products,
      pagination: createPaginationResponse(pageNum, limitNum, total)
    });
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
    const { name, price, description, categoryId, inStock, quantity, isFeatured } = req.body;

    if (!name || price === undefined || !categoryId || inStock === undefined || quantity === undefined) {
      cleanupUploadedFiles(req.files as Express.Multer.File[]);
      res.status(400).json({ error: 'Name, price, categoryId, inStock, and quantity are required' });
      return;
    }

    const category = await Category.findOne({ id: categoryId });
    if (!category) {
      cleanupUploadedFiles(req.files as Express.Multer.File[]);
      res.status(404).json({ error: 'Category not found' });
      return;
    }

    // Process uploaded images
    const images: string[] = [];
    if (req.files && Array.isArray(req.files)) {
      req.files.forEach((file: Express.Multer.File) => {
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
      images,
      isFeatured: isFeatured === 'true' || isFeatured === true
    });

    res.status(201).json({ product });
  } catch (error) {
    cleanupUploadedFiles(req.files as Express.Multer.File[]);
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

    const { name, price, description, categoryId, inStock, quantity, deleteImages, isFeatured } = req.body;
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
    if (isFeatured !== undefined) updateData.isFeatured = isFeatured === 'true' || isFeatured === true;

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

// Aggregation endpoints
export const getProductStats = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const stats = await Product.aggregate([
      {
        $group: {
          _id: '$categoryId',
          totalProducts: { $sum: 1 },
          avgPrice: { $avg: '$price' },
          minPrice: { $min: '$price' },
          maxPrice: { $max: '$price' },
          totalStock: { $sum: '$quantity' }
        }
      },
      {
        $lookup: {
          from: 'categories',
          localField: '_id',
          foreignField: 'id',
          as: 'category'
        }
      },
      {
        $project: {
          categoryId: '$_id',
          categoryName: { $arrayElemAt: ['$category.name', 0] },
          totalProducts: 1,
          avgPrice: { $round: ['$avgPrice', 2] },
          minPrice: 1,
          maxPrice: 1,
          totalStock: 1
        }
      }
    ]);
    
    res.status(200).json({ stats });
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getTopProducts = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { limit = 10, sortBy = 'price' } = req.query;
    
    const sortOption = sortBy === 'rating' ? { averageRating: -1 } : { price: -1 };
    
    const products = await Product.find({ inStock: true })
      .sort(sortOption as any)
      .limit(Number(limit));
    
    res.status(200).json({ products });
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getLowStockProducts = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { threshold = 10 } = req.query;
    
    const products = await Product.find({
      quantity: { $lte: Number(threshold) },
      inStock: true
    }).sort({ quantity: 1 });
    
    res.status(200).json({ products });
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getPriceDistribution = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const distribution = await Product.aggregate([
      {
        $bucket: {
          groupBy: '$price',
          boundaries: [0, 50, 100, 250, 500, 1000, Infinity],
          default: 'Other',
          output: {
            count: { $sum: 1 },
            avgPrice: { $avg: '$price' },
            products: { $push: { name: '$name', price: '$price' } }
          }
        }
      }
    ]);
    
    res.status(200).json({ distribution });
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};