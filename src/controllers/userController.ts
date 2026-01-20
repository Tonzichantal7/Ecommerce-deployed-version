import { Response } from 'express';
import fs from 'fs';
import path from 'path';
import User from '../models/User';
import { AuthRequest } from '../types';

export const getAllUsers = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const users = await User.find().select('-password');
    res.status(200).json({ users });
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
    // Find user first to clean up related files
    const userToDelete = await User.findOne({ id: req.params.id });
    const user = await User.findOneAndDelete({ id: req.params.id });
    if (!user) {
      res.status(404).json({ error: 'User not found' });
      return;
    }

    // Delete profile picture file if exists
    if (userToDelete && userToDelete.profilePicture) {
      const profilePath = path.join(__dirname, '../../uploads', userToDelete.profilePicture);
      if (fs.existsSync(profilePath)) {
        try {
          fs.unlinkSync(profilePath);
        } catch (_) {
          // ignore cleanup errors
        }
      }
    }

    res.status(200).json({ message: 'User deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};
