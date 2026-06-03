import { Router } from 'express';
import { z } from 'zod';
import bcrypt from 'bcryptjs';
import { supabase } from '../db/supabase.js';
import { requireAuth, requireRole } from '../middlewares/authJwt.js';
import { HttpError } from '../utils/httpError.js';

export const estudiantesRouter = Router();

const estudianteCreateSchema = z.object({
  nombres: z.string().min(1),
  apellidos: z.string().min(1),
  documento: z.string().min(1),
  correo: z.string().email().optional().nullable(),
});

/**
 * @swagger
 * tags:
 *   - name: Estudiantes
 */

/**
 * @swagger
 * /api/estudiantes:
 *   get:
 *     tags: [Estudiantes]
 *     summary: Obtiene todos los estudiantes
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Lista de estudiantes
 */
estudiantesRouter.get('/', requireAuth, requireRole('Administrador', 'Profesor', 'Estudiante'), async (req, res) => {
  console.log('📋 Obteniendo lista de estudiantes...');
  const { data, error } = await supabase
    .from('estudiantes')
    .select('*')
    .order('id', { ascending: false });

  if (error) {
    console.log('❌ Error al obtener estudiantes:', error);
    throw new HttpError(500, error.message);
  }
  console.log(`✅ ${data.length} estudiantes obtenidos`);
  res.json(data);
});

/**
 * @swagger
 * /api/estudiantes:
 *   post:
 *     tags: [Estudiantes]
 *     summary: Crea un nuevo estudiante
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
 *         description: Estudiante creado
 */
estudiantesRouter.post('/', requireAuth, requireRole('Administrador'), async (req, res) => {
  console.log('📝 Creando nuevo estudiante:', req.body);
  const body = estudianteCreateSchema.parse(req.body);

  // 1. Crear el estudiante
  const { data: estudianteData, error: estudianteError } = await supabase
    .from('estudiantes')
    .insert([body])
    .select();

  if (estudianteError) {
    console.log('❌ Error al crear estudiante:', estudianteError);
    throw new HttpError(500, estudianteError.message);
  }
  console.log('✅ Estudiante creado con ID:', estudianteData[0].id);

  // 2. Crear el usuario de autenticación
  const username = `${body.nombres.trim().toLowerCase().replace(/\s+/g, '.')}.${body.documento}`;
  const passwordHash = await bcrypt.hash(body.documento, 10);

  console.log('🔐 Creando usuario para estudiante:', username);
  const { error: userError } = await supabase
    .from('usuarios')
    .insert([{
      username,
      password_hash: passwordHash,
      role: 'Estudiante'
    }]);

  if (userError) {
    console.log('❌ Error al crear usuario:', userError);
    throw new HttpError(500, 'Error al crear el usuario: ' + userError.message);
  }
  console.log('✅ Usuario creado exitosamente');

  res.status(201).json({ id: estudianteData[0].id });
});

/**
 * @swagger
 * /api/estudiantes/{id}:
 *   get:
 *     tags: [Estudiantes]
 *     summary: Obtiene un estudiante por ID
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
 *         description: Datos del estudiante
 */
estudiantesRouter.get('/:id', requireAuth, async (req, res) => {
  const id = Number(req.params.id);
  console.log('🔍 Buscando estudiante con ID:', id);
  if (!Number.isFinite(id)) throw new HttpError(400, 'ID inválido');

  const { data, error } = await supabase
    .from('estudiantes')
    .select('*')
    .eq('id', id)
    .single();

  if (error || !data) {
    console.log('❌ Estudiante no encontrado');
    throw new HttpError(404, 'Estudiante no encontrado');
  }
  console.log('✅ Estudiante encontrado:', data.nombres);
  res.json(data);
});

/**
 * @swagger
 * /api/estudiantes/{id}:
 *   put:
 *     tags: [Estudiantes]
 *     summary: Actualiza un estudiante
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
 *         description: Estudiante actualizado
 */
estudiantesRouter.put('/:id', requireAuth, requireRole('Administrador'), async (req, res) => {
  const id = Number(req.params.id);
  console.log('✏️ Actualizando estudiante con ID:', id);
  if (!Number.isFinite(id)) throw new HttpError(400, 'ID inválido');

  const body = estudianteCreateSchema.partial().parse(req.body);
  const { data, error } = await supabase
    .from('estudiantes')
    .update(body)
    .eq('id', id)
    .select();

  if (error) {
    console.log('❌ Error al actualizar estudiante:', error);
    throw new HttpError(500, error.message);
  }
  if (!data.length) {
    console.log('❌ Estudiante no encontrado para actualizar');
    throw new HttpError(404, 'Estudiante no encontrado');
  }
  console.log('✅ Estudiante actualizado exitosamente');
  
  res.json({ ok: true });
});

/**
 * @swagger
 * /api/estudiantes/{id}:
 *   delete:
 *     tags: [Estudiantes]
 *     summary: Elimina un estudiante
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
 *         description: Estudiante eliminado
 */
estudiantesRouter.delete('/:id', requireAuth, requireRole('Administrador'), async (req, res) => {
  const id = Number(req.params.id);
  console.log('🗑️ Eliminando estudiante con ID:', id);
  if (!Number.isFinite(id)) throw new HttpError(400, 'ID inválido');

  const { error } = await supabase
    .from('estudiantes')
    .delete()
    .eq('id', id);

  if (error) {
    console.log('❌ Error al eliminar estudiante:', error);
    throw new HttpError(500, error.message);
  }
  console.log('✅ Estudiante eliminado exitosamente');
  res.json({ ok: true });
});
