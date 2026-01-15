import User from '../models/User';
import { UserRole } from '../types';

export const seedAdmin = async (): Promise<void> => {
  try {
    const adminExists = await User.findOne({ role: UserRole.ADMIN });
    
    if (!adminExists) {
      await User.create({
        email: process.env.ADMIN_EMAIL ,
        password: process.env.ADMIN_PASSWORD ,
        name: 'System Administrator',
        role: UserRole.ADMIN
      });
      console.log('Admin user seeded successfully');
    }
  } catch (error) {
    console.error('Error seeding admin:', error);
  }
};
