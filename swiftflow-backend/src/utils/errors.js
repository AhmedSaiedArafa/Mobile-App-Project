export class AppError extends Error {
  constructor(statusCode, code, message, extra) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    if (extra) this.extra = extra;
  }
}

export const badRequest = (code, message) => new AppError(400, code, message);
export const unauthorized = (message = 'Not authenticated') => new AppError(401, 'UNAUTHORIZED', message);
export const forbidden = (message = 'Forbidden') => new AppError(403, 'FORBIDDEN', message);
export const notFound = (message = 'Not found') => new AppError(404, 'NOT_FOUND', message);
export const conflict = (message) => new AppError(409, 'CONFLICT', message);
export const unprocessable = (code, message) => new AppError(422, code, message);
export const wrongPin = (attemptsLeft) => new AppError(422, 'WRONG_PIN', 'Wrong PIN', { attemptsLeft });
export const pinLocked = (minutesRemaining) => new AppError(423, 'PIN_LOCKED', `PIN locked. Try again in ${minutesRemaining} minutes.`, { minutesRemaining });
