import * as authService from '../services/authService.js';

export async function login(req, res, next) {
  try {
    const data = await authService.login(req.validated);
    res.json({ data });
  } catch (err) { next(err); }
}

export async function signup(req, res, next) {
  try {
    const data = await authService.signup(req.validated);
    res.json({ data });
  } catch (err) { next(err); }
}

export async function verifyOtp(req, res, next) {
  try {
    const data = await authService.verifyOtp(req.validated);
    res.json({ data });
  } catch (err) { next(err); }
}

export async function setPin(req, res, next) {
  try {
    const data = await authService.setPin(req.validated);
    res.json({ data });
  } catch (err) { next(err); }
}

export async function refresh(req, res, next) {
  try {
    const data = await authService.refreshToken(req.validated.refreshToken);
    res.json({ data });
  } catch (err) { next(err); }
}

export async function logout(req, res, next) {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '');
    const data = await authService.logout(token);
    res.json({ data });
  } catch (err) { next(err); }
}
