import * as recipientsService from '../services/recipientsService.js';

export async function getRecipients(req, res, next) {
  try {
    const data = await recipientsService.getRecipients(req.user.id, req.query.q);
    res.json({ data });
  } catch (err) { next(err); }
}

export async function addRecipient(req, res, next) {
  try {
    const data = await recipientsService.addRecipient(req.user.id, req.validated);
    res.status(201).json({ data });
  } catch (err) { next(err); }
}

export async function updateFavorite(req, res, next) {
  try {
    const data = await recipientsService.updateFavorite(req.user.id, req.params.id, req.validated.favorite);
    res.json({ data });
  } catch (err) { next(err); }
}
