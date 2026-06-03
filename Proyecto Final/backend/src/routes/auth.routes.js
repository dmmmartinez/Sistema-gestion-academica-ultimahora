import { Router } from 'express';
import { z } from 'zod';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { supabase } from '../db/supabase.js';
import { HttpError } from '../utils/httpError.js';

export const authRouter = Router();

const loginSchema = z.object({
  username: z.string().min(1),
  password: z.string().min(1),
});

/**
 * @swagger
 * /api/auth/login:
 *   post:
 *     tags: [Autenticación]
 *     summary: Inicia sesión
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               username:
 *                 type: string
 *               password:
 *                 type: string
 *     responses:
 *       200:
 *         description: Login exitoso
 *       401:
 *         description: Credenciales inválidas
 */
authRouter.post('/login', async (req, res) => {
  const body = loginSchema.parse(req.body);

  const { data: usuario, error } = await supabase
    .from('usuarios')
    .select('*')
    .eq('username', body.username)
    .single();

  if (error || !usuario) {
    throw new HttpError(401, 'Credenciales inválidas');
  }

  const passwordMatch = await bcrypt.compare(body.password, usuario.password_hash);

  if (!passwordMatch) {
    throw new HttpError(401, 'Credenciales inválidas');
  }

  const token = jwt.sign(
    { id: usuario.id, username: usuario.username, role: usuario.role },
    process.env.JWT_SECRET,
    { expiresIn: '24h' }
  );

  res.json({ token, role: usuario.role, username: usuario.username });
});
