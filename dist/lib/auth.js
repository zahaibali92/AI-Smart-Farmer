import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { v4 as uuidv4 } from 'uuid';
import { database } from './db.js';
const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret';
export async function hashPassword(password) {
    const saltRounds = 10;
    return bcrypt.hash(password, saltRounds);
}
export async function verifyPassword(password, hash) {
    return bcrypt.compare(password, hash);
}
export function signJwt(payload, expiresIn = '7d') {
    const options = { expiresIn };
    return jwt.sign(payload, JWT_SECRET, options);
}
export function authMiddleware(req, res, next) {
    const header = req.headers.authorization;
    if (!header || !header.startsWith('Bearer ')) {
        return res.status(401).json({ error: 'Unauthorized' });
    }
    const token = header.slice('Bearer '.length);
    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        req.userId = decoded.userId;
        next();
    }
    catch {
        return res.status(401).json({ error: 'Invalid token' });
    }
}
export async function createUser(email, password) {
    const existing = database.db.data.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
    if (existing)
        throw new Error('Email already registered');
    const passwordHash = await hashPassword(password);
    const user = {
        id: uuidv4(),
        email,
        passwordHash,
        createdAt: new Date().toISOString(),
    };
    database.db.data.users.push(user);
    await database.db.write();
    return user;
}
export async function findUserByEmail(email) {
    return database.db.data.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
}
