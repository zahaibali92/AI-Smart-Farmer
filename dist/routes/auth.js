import { Router } from 'express';
import { createUser, findUserByEmail, verifyPassword, signJwt } from '../lib/auth.js';
export const authRouter = Router();
authRouter.post('/signup', async (req, res) => {
    const { email, password } = req.body || {};
    if (!email || !password)
        return res.status(400).json({ error: 'email and password required' });
    try {
        const user = await createUser(email, password);
        const token = signJwt({ userId: user.id });
        res.json({ token, user: { id: user.id, email: user.email } });
    }
    catch (e) {
        res.status(400).json({ error: e.message || 'Failed to signup' });
    }
});
authRouter.post('/login', async (req, res) => {
    const { email, password } = req.body || {};
    if (!email || !password)
        return res.status(400).json({ error: 'email and password required' });
    const user = await findUserByEmail(email);
    if (!user)
        return res.status(401).json({ error: 'Invalid credentials' });
    const ok = await verifyPassword(password, user.passwordHash);
    if (!ok)
        return res.status(401).json({ error: 'Invalid credentials' });
    const token = signJwt({ userId: user.id });
    res.json({ token, user: { id: user.id, email: user.email } });
});
