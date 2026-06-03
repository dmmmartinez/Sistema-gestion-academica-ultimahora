import { Router } from 'express';
import { z } from 'zod';
import bcrypt from 'bcryptjs';
import { supabase } from '../db/supabase.js';
import { requireAuth, requireRole } from '../middlewares/authJwt.js';
import { HttpError } from '../utils/httpError.js';

export const profesoresRouter = Router();

const profesorCreateSchema = z.object({
  nombres: z.string().min(1),
  apellidos: z.string().min(1),
  documento: z.string().min(1),
  correo: z.string().email().optional().nullable(),
});

/**
 * @swagger
 * tags:
 *   - name: Profesores
 */

/**
 * @swagger
 * /api/profesores:
 *   get:
 *     tags: [Profesores]
 *     summary: Obtiene todos los profesores
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Lista de profesores
 */
profesoresRouter.get('/', requireAuth, requireRole('Administrador', 'Profesor', 'Estudiante'), async (req, res) => {
  const { data, error } = await supabase
    .from('profesores')
    .select('*')
    .order('id', { ascending: false });

  if (error) throw new HttpError(500, error.message);
  res.json(data);
});

/**
 * @swagger
 * /api/profesores:
 *   post:
 *     tags: [Profesores]
 *     summary: Crea un nuevo profesor
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               nombres:
 *                 type: string
 *               apellidos:
 *                 type: string
 *               documento:
 *                 type: string
 *               correo:
 *                 type: string
 *     responses:
 *       201:
 *         description: Profesor creado
 */
profesoresRouter.post('/', requireAuth, requireRole('Administrador'), async (req, res) => {
  const body = profesorCreateSchema.parse(req.body);

  // 1. Crear el profesor
  const { data: profesorData, error: profesorError } = await supabase
    .from('profesores')
    .insert([body])
    .select();

  if (profesorError) throw new HttpError(500, profesorError.message);

  // 2. Crear el usuario de autenticación
  const username = `${body.nombres.trim().toLowerCase().replace(/\s+/g, '.')}.${body.documento}`;
  const passwordHash = await bcrypt.hash(body.documento, 10);

  const { error: userError } = await supabase
    .from('usuarios')
    .insert([{
      username,
      password_hash: passwordHash,
      role: 'Profesor'
    }]);

  if (userError) throw new HttpError(500, 'Error al crear el usuario: ' + userError.message);

  res.status(201).json({ id: profesorData[0].id });
});

/**
 * @swagger
 * /api/profesores/{id}:
 *   get:
 *     tags: [Profesores]
 *     summary: Obtiene un profesor por ID
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Datos del profesor
 */
profesoresRouter.get('/:id', requireAuth, async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isFinite(id)) throw new HttpError(400, 'ID inválido');

  const { data, error } = await supabase
    .from('profesores')
    .select('*')
    .eq('id', id)
    .single();

  if (error || !data) throw new HttpError(404, 'Profesor no encontrado');
  res.json(data);
});

/**
 * @swagger
 * /api/profesores/{id}:
 *   put:
 *     tags: [Profesores]
 *     summary: Actualiza un profesor
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *     responses:
 *       200:
 *         description: Profesor actualizado
 */
profesoresRouter.put('/:id', requireAuth, requireRole('Administrador'), async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isFinite(id)) throw new HttpError(400, 'ID inválido');

  const body = profesorCreateSchema.partial().parse(req.body);
  const { data, error } = await supabase
    .from('profesores')
    .update(body)
    .eq('id', id)
    .select();

  if (error) throw new HttpError(500, error.message);
  if (!data.length) throw new HttpError(404, 'Profesor no encontrado');
  
  res.json({ ok: true });
});

/**
 * @swagger
 * /api/profesores/{id}:
 *   delete:
 *     tags: [Profesores]
 *     summary: Elimina un profesor
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Profesor eliminado
 */
profesoresRouter.delete('/:id', requireAuth, requireRole('Administrador'), async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isFinite(id)) throw new HttpError(400, 'ID inválido');

  const { error } = await supabase
    .from('profesores')
    .delete()
    .eq('id', id);

  if (error) throw new HttpError(500, error.message);
  res.json({ ok: true });
});
