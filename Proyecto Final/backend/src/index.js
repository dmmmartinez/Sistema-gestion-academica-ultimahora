import 'dotenv/config';
import 'express-async-errors';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import swaggerUi from 'swagger-ui-express';
import { specs } from './utils/swagger.js';
import { apiRouter } from './routes/index.js';
import { errorHandler } from './middlewares/errorHandler.js';
import { notFoundHandler } from './middlewares/notFoundHandler.js';

const app = express();
const PORT = process.env.PORT || 3000;

app.use(helmet());
app.use(cors());
app.use(express.json());

// Middleware de depuración: Log de todas las solicitudes
app.use((req, res, next) => {
  console.log(`📥 [${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

// Rutas
app.use('/docs', swaggerUi.serve, swaggerUi.setup(specs));
app.use('/api', apiRouter);

// Log para rutas no encontradas
app.use((req, res, next) => {
  console.log(`❌ [404] Ruta no encontrada: ${req.method} ${req.url}`);
  next();
});
app.use(notFoundHandler);
app.use(errorHandler);

app.listen(PORT, async () => {
  console.log('='.repeat(60));
  console.log('🚀 Servidor de Sistema Académico');
  console.log('='.repeat(60));
  console.log(`📡 Servidor corriendo en: http://localhost:${PORT}`);
  console.log(`📚 Documentación: http://localhost:${PORT}/docs`);
  console.log(`🔧 Entorno: ${process.env.NODE_ENV || 'development'}`);
  console.log(`🌐 Supabase URL: ${process.env.SUPABASE_URL}`);
  console.log('='.repeat(60));
});
