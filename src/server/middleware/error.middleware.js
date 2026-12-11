import { ZodError } from 'zod';

export function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);

  let statusCode = err.statusCode || err.status || 500;
  let message = err.message || 'Erro interno do servidor.';
  let details;

  if (err instanceof ZodError) {
    statusCode = 400;
    message = 'Verifique os dados informados.';
    details = err.issues.map((issue) => ({
      field: issue.path.join('.') || 'dados',
      message: issue.message,
    }));
  } else if (err.code === '23505') {
    statusCode = 409;
    message = 'Já existe um registro com esses dados.';
  } else if (err.code === '23503') {
    statusCode = 409;
    message = 'Este registro está sendo usado por outro item.';
  } else if (err.code === '23514') {
    statusCode = 400;
    message = 'Os dados informados violam uma regra de validação.';
  } else if (statusCode >= 500) {
    console.error('Erro interno da API:', err);
    message = 'Erro interno do servidor.';
  }

  res.status(statusCode).json({ error: message, ...(details ? { details } : {}) });
}
