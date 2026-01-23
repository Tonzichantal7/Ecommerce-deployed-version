import { Response } from 'express';
import fs from 'fs';
import path from 'path';
import User from '../models/User';
import { AuthRequest } from '../types';
import { parsePagination, createPaginationResponse, parseSortOption } from '../utils/paginationUtils';
import { deleteFileIfExists } from '../utils/fileUtils';

export const getAllUsers = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { page, limit, sort, search } = req.query;
    const pageVal = page as string | number | undefined;
    const limitVal = limit as string | number | undefined;

    const filter: any = {};
    if (search) filter.$text = { $search: search as string };

    const { page: pageNum, limit: limitNum, skip } = parsePagination({ page: pageVal, limit: limitVal });
    const sortOption = parseSortOption(sort as string);
    
    const [users, total] = await Promise.all([
      User.find(filter).select('-password').sort(sortOption).skip(skip).limit(limitNum),
      User.countDocuments(filter)
    ]);
    
    res.status(200).json({ 
      users,
      pagination: createPaginationResponse(pageNum, limitNum, total)
    });
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getUserById = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const user = await User.findOne({ id: req.params.id }).select('-password');
    if (!user) {
      res.status(404).json({ error: 'User not found' });
      return;
    }

    res.status(200).json({ user });
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const updateUser = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { email, name, role } = req.body;
    const updateData: any = {};

    if (email) updateData.email = email;
    if (name) updateData.name = name;
    if (role) updateData.role = role;

    const user = await User.findOneAndUpdate(
      { id: req.params.id },
      updateData,
      { new: true }
    ).select('-password');

    if (!user) {
      res.status(404).json({ error: 'User not found' });
      return;
    }

    res.status(200).json({ user });
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const deleteUser = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userToDelete = await User.findOne({ id: req.params.id });
    const user = await User.findOneAndDelete({ id: req.params.id });
    if (!user) {
      res.status(404).json({ error: 'User not found' });
      return;
    }

    // Delete profile picture file if exists
    if (userToDelete?.profilePicture) {
      const profilePath = path.join(__dirname, '../../uploads', userToDelete.profilePicture);
      deleteFileIfExists(profilePath);
    }

    res.status(200).json({ message: 'User deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};
