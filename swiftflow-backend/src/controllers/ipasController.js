import * as ipasService from '../services/ipasService.js';

export async function getIPAs(req, res, next) {
  try {
    const data = await ipasService.getIPAs(req.user.id);
    res.json({ data });
  } catch (err) { next(err); }
}

export async function createIPA(req, res, next) {
  try {
    const data = await ipasService.createIPA(req.user.id, req.validated);
    res.status(201).json({ data });
  } catch (err) { next(err); }
}

export async function setDefault(req, res, next) {
  try {
    const data = await ipasService.setDefaultIPA(req.user.id, req.params.id);
    res.json({ data });
  } catch (err) { next(err); }
}

export async function deleteIPA(req, res, next) {
  try {
    const data = await ipasService.deleteIPA(req.user.id, req.params.id);
    res.json({ data });
  } catch (err) { next(err); }
}

export async function checkAvailability(req, res, next) {
  try {
    const data = await ipasService.checkAvailability(req.query.handle);
    res.json({ data });
  } catch (err) { next(err); }
}

export async function resolveIPA(req, res, next) {
  try {
    const data = await ipasService.resolveIPA(req.query.address);
    res.json({ data });
  } catch (err) { next(err); }
}
