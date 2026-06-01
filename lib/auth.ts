import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'luxury_jewelry_shop_secret_key_2026';

export interface IDecodedToken {
  id: string;
  username: string;
  email: string;
  role: 'user' | 'admin';
}

export function signToken(payload: IDecodedToken): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: '1d' });
}

export function verifyToken(token: string): IDecodedToken | null {
  try {
    return jwt.verify(token, JWT_SECRET) as IDecodedToken;
  } catch (error) {
    return null;
  }
}
