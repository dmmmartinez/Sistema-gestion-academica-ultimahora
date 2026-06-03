import { Router } from 'express';
import { z } from 'zod';
import { supabase } from '../db/supabase.js';
import { requireAuth, requireRole } from '../middlewares/authJwt.js';
import { HttpError } from '../utils/httpError.js';

export const asignaturasRouter = Router();

const asignaturaCreateSchema = z.object({
  nombre: z.string().min(1),
  creditos: z.number().int().positive().optional().nullable(),
});

/**
 * @swagger
 * tags:
 *   - name: Asignaturas
 */

/**
 * @swagger
 * /api/asignaturas:
 *   get:
 *     tags: [Asignaturas]
 *     summary: Obtiene todas las asignaturas
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Lista de asignaturas
 */
asignaturasRouter.get('/', requireAuth, requireRole('Administrador', 'Profesor', 'Estudiante'), async (req, res) => {
  const { data, error } = await supabase
    .from('asignaturas')
    .select('*')
    .order('id', { ascending: false });

  if (error) throw new HttpError(500, error.message);
  res.json(data);
});

/**
 * @swagger
 * /api/asignaturas:
 *   post:
 *     tags: [Asignaturas]
 *     summary: Crea una nueva asignatura
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               nombre:
 *                 type: string
 *               creditos:
 *                 type: integer
 *     responses:
 *       201:
 *         description: Asignatura creada
 */
asignaturasRouter.post('/', requireAuth, requireRole('Administrador'), async (req, res) => {
  const body = asignaturaCreateSchema.parse(req.body);
  const { data, error } = await supabase
    .from('asignaturas')
    .insert([body])
    .select();

  if (error) throw new HttpError(500, error.message);
  res.status(201).json({ id: data[0].id });
});

/**
 * @swagger
 * /api/asignaturas/{id}:
 *   get:
 *     tags: [Asignaturas]
 *     summary: Obtiene una asignatura por ID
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
 *         description: Datos de la asignatura
 */
asignaturasRouter.get('/:id', requireAuth, async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isFinite(id)) throw new HttpError(400, 'ID inválido');

  const { data, error } = await supabase
    .from('asignaturas')
    .select('*')
    .eq('id', id)
    .single();

  if (error || !data) throw new HttpError(404, 'Asignatura no encontrada');
  res.json(data);
});

/**
 * @swagger
 * /api/asignaturas/{id}:
 *   put:
 *     tags: [Asignaturas]
 *     summary: Actualiza una asignatura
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
 *         description: Asignatura actualizada
 */
asignaturasRouter.put('/:id', requireAuth, requireRole('Administrador'), async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isFinite(id)) throw new HttpError(400, 'ID inválido');

  const body = asignaturaCreateSchema.partial().parse(req.body);
  const { data, error } = await supabase
    .from('asignaturas')
    .update(body)
    .eq('id', id)
    .select();

  if (error) throw new HttpError(500, error.message);
  if (!data.length) throw new HttpError(404, 'Asignatura no encontrada');
  
  res.json({ ok: true });
});

/**
 * @swagger
 * /api/asignaturas/{id}:
 *   delete:
 *     tags: [Asignaturas]
 *     summary: Elimina una asignatura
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
 *         description: Asignatura eliminada
 */
asignaturasRouter.delete('/:id', requireAuth, requireRole('Administrador'), async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isFinite(id)) throw new HttpError(400, 'ID inválido');

  const { error } = await supabase
    .from('asignaturas')
    .delete()
    .eq('id', id);

  if (error) throw new HttpError(500, error.message);
  res.json({ ok: true });
});
