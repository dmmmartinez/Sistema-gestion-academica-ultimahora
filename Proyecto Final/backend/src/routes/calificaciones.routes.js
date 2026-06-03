import { Router } from 'express';
import { z } from 'zod';
import { supabase } from '../db/supabase.js';
import { requireAuth, requireRole } from '../middlewares/authJwt.js';
import { HttpError } from '../utils/httpError.js';

export const calificacionesRouter = Router();

const calificacionCreateSchema = z.object({
  estudiante_id: z.number().int().positive(),
  profesor_id: z.number().int().positive(),
  asignatura_id: z.number().int().positive(),
  nota: z.number().min(0).max(10), // Corregido a escala 0-10
  observacion: z.string().optional().nullable(),
});

/**
 * @swagger
 * tags:
 *   - name: Calificaciones
 */

/**
 * @swagger
 * /api/calificaciones/me:
 *   get:
 *     tags: [Calificaciones]
 *     summary: Obtiene las calificaciones del estudiante logueado
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Lista de calificaciones del estudiante
 */
calificacionesRouter.get('/me', requireAuth, requireRole('Estudiante'), async (req, res) => {
  console.log('🔍 Buscando calificaciones para estudiante:', req.user.username);
  
  // Buscar el estudiante por su username
  const { data: estudiante, error: estudianteError } = await supabase
    .from('estudiantes')
    .select('*')
    .eq('nombres', req.user.username)
    .single();

  if (estudianteError || !estudiante) {
    console.log('❌ Estudiante no encontrado:', req.user.username);
    throw new HttpError(404, 'Estudiante no encontrado');
  }

  console.log('✅ Estudiante encontrado:', estudiante);

  // Obtener todas las asignaturas
  const { data: asignaturas, error: asignaturasError } = await supabase
    .from('asignaturas')
    .select('*');

  if (asignaturasError) {
    console.log('❌ Error al obtener asignaturas:', asignaturasError);
    throw new HttpError(500, asignaturasError.message);
  }

  console.log('📚 Asignaturas cargadas:', asignaturas.length);

  // Obtener las calificaciones del estudiante
  const { data: calificaciones, error: califError } = await supabase
    .from('calificaciones')
    .select(`
      *,
      estudiantes (nombres, apellidos),
      profesores (nombres, apellidos),
      asignaturas (nombre)
    `)
    .eq('estudiante_id', estudiante.id);

  if (califError) {
    console.log('❌ Error al obtener calificaciones:', califError);
    throw new HttpError(500, califError.message);
  }

  console.log('📊 Calificaciones encontradas:', calificaciones.length);

  // Formatear la respuesta: para cada asignatura, mostrar la calificación (si existe) o "Sin calificar"
  const result = asignaturas.map(asignatura => {
    const calif = calificaciones.find(c => c.asignatura_id === asignatura.id);
    return {
      id: calif?.id || null,
      asignatura_id: asignatura.id,
      asignatura_nombre: asignatura.nombre,
      nota: calif?.nota || null,
      observacion: calif?.observacion || null,
      profesor_nombres: calif?.profesores ? `${calif.profesores.nombres} ${calif.profesores.apellidos}` : null,
      created_at: calif?.created_at || null
    };
  });

  res.json(result);
});

/**
 * @swagger
 * /api/calificaciones:
 *   get:
 *     tags: [Calificaciones]
 *     summary: Obtiene todas las calificaciones
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Lista de calificaciones
 */
calificacionesRouter.get('/', requireAuth, requireRole('Administrador', 'Profesor', 'Estudiante'), async (req, res) => {
  console.log('📋 Obteniendo calificaciones para usuario:', req.user.username, '(Rol:', req.user.role, ')');
  
  let query = supabase
    .from('calificaciones')
    .select(`
      *,
      estudiantes (nombres, apellidos),
      profesores (nombres, apellidos),
      asignaturas (nombre)
    `)
    .order('id', { ascending: false });

  // Si es estudiante, filtrar solo sus calificaciones
  if (req.user.role === 'Estudiante') {
    console.log('🔒 Filtrando solo calificaciones del estudiante');
    const { data: estudiante } = await supabase
      .from('estudiantes')
      .select('id')
      .eq('nombres', req.user.username)
      .single();

    if (estudiante) {
      query = query.eq('estudiante_id', estudiante.id);
    }
  }

  const { data: calificaciones, error } = await query;

  if (error) {
    console.log('❌ Error al obtener calificaciones:', error);
    throw new HttpError(500, error.message);
  }

  console.log('✅ Calificaciones obtenidas:', calificaciones.length);

  const formatted = calificaciones.map(c => ({
    id: c.id,
    estudiante_id: c.estudiante_id,
    profesor_id: c.profesor_id,
    asignatura_id: c.asignatura_id,
    nota: c.nota,
    observacion: c.observacion,
    created_at: c.created_at,
    estudiante_nombres: c.estudiantes ? `${c.estudiantes.nombres} ${c.estudiantes.apellidos}` : null,
    profesor_nombres: c.profesores ? `${c.profesores.nombres} ${c.profesores.apellidos}` : null,
    asignatura_nombre: c.asignaturas?.nombre || null,
  }));

  res.json(formatted);
});

/**
 * @swagger
 * /api/calificaciones:
 *   post:
 *     tags: [Calificaciones]
 *     summary: Crea una nueva calificación
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               estudiante_id:
 *                 type: integer
 *               profesor_id:
 *                 type: integer
 *               asignatura_id:
 *                 type: integer
 *               nota:
 *                 type: number
 *               observacion:
 *                 type: string
 *     responses:
 *       201:
 *         description: Calificación creada
 */
calificacionesRouter.post('/', requireAuth, requireRole('Administrador', 'Profesor'), async (req, res) => {
  console.log('📝 Creando calificación:', req.body);
  const body = calificacionCreateSchema.parse(req.body);
  const { data, error } = await supabase
    .from('calificaciones')
    .insert([body])
    .select();

  if (error) {
    console.log('❌ Error al crear calificación:', error);
    throw new HttpError(500, error.message);
  }
  console.log('✅ Calificación creada con ID:', data[0].id);
  res.status(201).json({ id: data[0].id });
});

/**
 * @swagger
 * /api/calificaciones/{id}:
 *   get:
 *     tags: [Calificaciones]
 *     summary: Obtiene una calificación por ID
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
 *         description: Datos de la calificación
 */
calificacionesRouter.get('/:id', requireAuth, async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isFinite(id)) throw new HttpError(400, 'ID inválido');

  const { data, error } = await supabase
    .from('calificaciones')
    .select(`
      *,
      estudiantes (nombres, apellidos),
      profesores (nombres, apellidos),
      asignaturas (nombre)
    `)
    .eq('id', id)
    .single();

  if (error || !data) throw new HttpError(404, 'Calificación no encontrada');

  const formatted = {
    id: data.id,
    estudiante_id: data.estudiante_id,
    profesor_id: data.profesor_id,
    asignatura_id: data.asignatura_id,
    nota: data.nota,
    observacion: data.observacion,
    created_at: data.created_at,
    estudiante_nombres: data.estudiantes ? `${data.estudiantes.nombres} ${data.estudiantes.apellidos}` : null,
    profesor_nombres: data.profesores ? `${data.profesores.nombres} ${data.profesores.apellidos}` : null,
    asignatura_nombre: data.asignaturas?.nombre || null,
  };

  res.json(formatted);
});

/**
 * @swagger
 * /api/calificaciones/{id}:
 *   put:
 *     tags: [Calificaciones]
 *     summary: Actualiza una calificación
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
 *             properties:
 *               nota:
 *                 type: number
 *               observacion:
 *                 type: string
 *     responses:
 *       200:
 *         description: Calificación actualizada
 */
calificacionesRouter.put('/:id', requireAuth, requireRole('Administrador', 'Profesor'), async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isFinite(id)) throw new HttpError(400, 'ID inválido');

  const body = calificacionCreateSchema.partial().parse(req.body);
  const { data, error } = await supabase
    .from('calificaciones')
    .update(body)
    .eq('id', id)
    .select();

  if (error) throw new HttpError(500, error.message);
  if (!data.length) throw new HttpError(404, 'Calificación no encontrada');
  
  res.json({ ok: true });
});

/**
 * @swagger
 * /api/calificaciones/{id}:
 *   delete:
 *     tags: [Calificaciones]
 *     summary: Elimina una calificación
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
 *         description: Calificación eliminada
 */
calificacionesRouter.delete('/:id', requireAuth, requireRole('Administrador'), async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isFinite(id)) throw new HttpError(400, 'ID inválido');

  const { error } = await supabase
    .from('calificaciones')
    .delete()
    .eq('id', id);

  if (error) throw new HttpError(500, error.message);
  res.json({ ok: true });
});
