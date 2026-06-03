import { Router } from 'express';
import { authRouter } from './auth.routes.js';
import { estudiantesRouter } from './estudiantes.routes.js';
import { profesoresRouter } from './profesores.routes.js';
import { asignaturasRouter } from './asignaturas.routes.js';
import { calificacionesRouter } from './calificaciones.routes.js';

export const apiRouter = Router();

apiRouter.use('/auth', authRouter);
apiRouter.use('/estudiantes', estudiantesRouter);
apiRouter.use('/profesores', profesoresRouter);
apiRouter.use('/asignaturas', asignaturasRouter);
apiRouter.use('/calificaciones', calificacionesRouter);
