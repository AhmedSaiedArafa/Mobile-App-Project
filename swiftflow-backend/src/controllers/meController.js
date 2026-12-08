import * as meService from '../services/meService.js';

export async function getProfile(req, res, next) {
  try {
    const data = await meService.getProfile(req.user.id);
    res.json({ data });
  } catch (err) { next(err); }
}

export async function updateSettings(req, res, next) {
  try {
    const data = await meService.updateSettings(req.user.id, req.validated);
    res.json({ data });
  } catch (err) { next(err); }
}

export async function changePin(req, res, next) {
  try {
    const data = await meService.changePin(req.user.id, req.validated);
    res.json({ data });
  } catch (err) { next(err); }
}
