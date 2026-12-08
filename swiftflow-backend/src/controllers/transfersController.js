import * as transfersService from '../services/transfersService.js';

export async function transfer(req, res, next) {
  try {
    const data = await transfersService.executeTransfer(req.user.id, req.validated);
    res.status(201).json({ data });
  } catch (err) { next(err); }
}

export async function resolveMobile(req, res, next) {
  try {
    const data = await transfersService.resolveMobile(req.query.mobile);
    res.json({ data });
  } catch (err) { next(err); }
}

export async function ownTransfer(req, res, next) {
  try {
    const data = await transfersService.executeOwnTransfer(req.user.id, req.validated);
    res.status(201).json({ data });
  } catch (err) { next(err); }
}
