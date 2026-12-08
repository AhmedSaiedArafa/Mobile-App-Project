import { AppError } from '../utils/errors.js';

export function errorHandler(err, _req, res, _next) {
  if (err instanceof AppError) {
    const body = { code: err.code, message: err.message };
    if (err.extra) Object.assign(body, err.extra);
    return res.status(err.statusCode).json({ error: body });
  }

  const message = err.message || 'Internal server error';
  const pgCode = message.match(/^[A-Z_]+$/);
  if (pgCode) {
    const map = {
      INSUFFICIENT_BALANCE: { status: 422, code: 'INSUFFICIENT_BALANCE', msg: 'Insufficient balance for this transaction' },
      ACCOUNT_NOT_FOUND: { status: 404, code: 'ACCOUNT_NOT_FOUND', msg: 'Account not found' },
    };
    const mapped = map[message];
    if (mapped) {
      return res.status(mapped.status).json({
        error: { code: mapped.code, message: mapped.msg },
      });
    }
  }

  console.error('Unhandled error:', err?.message || err);
  if (err?.code) console.error('  code:', err.code);
  if (err?.details) console.error('  details:', err.details);
  if (err?.hint) console.error('  hint:', err.hint);
  if (err?.stack) console.error('  stack:', err.stack);
  res.status(500).json({
    error: { code: 'INTERNAL_ERROR', message: 'Something went wrong' },
  });
}

export function notFoundHandler(_req, res) {
  res.status(404).json({
    error: { code: 'NOT_FOUND', message: 'Endpoint not found' },
  });
}
