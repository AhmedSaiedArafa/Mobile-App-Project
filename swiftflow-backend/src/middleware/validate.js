import { AppError } from '../utils/errors.js';

export function validate(schema) {
  return (req, _res, next) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      const messages = result.error.issues.map(
        (i) => `${i.path.join('.')}: ${i.message}`
      );
      return next(new AppError(400, 'VALIDATION_ERROR', messages.join('; ')));
    }
    req.validated = result.data;
    next();
  };
}

export function validateQuery(schema) {
  return (req, _res, next) => {
    const result = schema.safeParse(req.query);
    if (!result.success) {
      const messages = result.error.issues.map(
        (i) => `${i.path.join('.')}: ${i.message}`
      );
      return next(new AppError(400, 'VALIDATION_ERROR', messages.join('; ')));
    }
    req.validatedQuery = result.data;
    next();
  };
}
