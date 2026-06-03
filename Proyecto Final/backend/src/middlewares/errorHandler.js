export function errorHandler(err, req, res, next) {
  console.error(err);
  
  if (err.name === 'ZodError') {
    return res.status(400).json({
      message: 'Error de validación',
      errors: err.issues,
    });
  }
  
  if (err.status) {
    return res.status(err.status).json({ message: err.message });
  }
  
  res.status(500).json({ message: 'Error interno del servidor' });
}
