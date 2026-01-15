import { Response, NextFunction } from 'express';
import { AuthRequest } from '../types';

export const validateProduct = (req: AuthRequest, res: Response, next: NextFunction): void => {
  const { price, quantity } = req.body;

  if (price !== undefined && price < 0) {
    res.status(400).json({ error: 'Price cannot be negative' });
    return;
  }

  if (quantity !== undefined && quantity < 0) {
    res.status(400).json({ error: 'Quantity cannot be negative' });
    return;
  }

  next();
};

export const validateCartItem = (req: AuthRequest, res: Response, next: NextFunction): void => {
  const { quantity } = req.body;

  if (quantity !== undefined && quantity < 0) {
    res.status(400).json({ error: 'Quantity cannot be negative' });
    return;
  }

  if (quantity !== undefined && quantity === 0) {
    res.status(400).json({ error: 'Quantity must be greater than zero' });
    return;
  }

  next();
};
