import jwt, { Secret, SignOptions, JwtPayload } from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { Request, Response, NextFunction } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { database } from './db.js';
import { User } from '../types.js';

const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret';

export async function hashPassword(password: string): Promise<string> {
  const saltRounds = 10;
  return bcrypt.hash(password, saltRounds);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export function signJwt(
  payload: object,
  expiresIn: SignOptions['expiresIn'] = '7d'
): string {
  const options: SignOptions = { expiresIn };
  return jwt.sign(payload as any, JWT_SECRET as Secret, options);
}

export function authMiddleware(req: Request, res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  const token = header.slice('Bearer '.length);
  try {
    const decoded = jwt.verify(token, JWT_SECRET as Secret) as JwtPayload & { userId?: string };
    (req as any).userId = decoded.userId;
    next();
  } catch {
    return res.status(401).json({ error: 'Invalid token' });
  }
}

export async function createUser(email: string, password: string): Promise<User> {
  const existing = database.db.data.users.find((u: User) => u.email.toLowerCase() === email.toLowerCase());
  if (existing) throw new Error('Email already registered');
  const passwordHash = await hashPassword(password);
  const user: User = {
    id: uuidv4(),
    email,
    passwordHash,
    createdAt: new Date().toISOString(),
  };
  database.db.data.users.push(user);
  await database.db.write();
  return user;
}

export async function findUserByEmail(email: string): Promise<User | undefined> {
  return database.db.data.users.find((u: User) => u.email.toLowerCase() === email.toLowerCase());
}
