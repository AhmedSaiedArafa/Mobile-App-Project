import * as billsService from '../services/billsService.js';

export async function inquire(req, res, next) {
  try {
    const data = await billsService.inquireBill(req.validated);
    res.json({ data });
  } catch (err) { next(err); }
}

export async function pay(req, res, next) {
  try {
    const data = await billsService.payBill(req.user.id, req.validated);
    res.status(201).json({ data });
  } catch (err) { next(err); }
}
