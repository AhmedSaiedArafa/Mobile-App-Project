import * as transactionsService from '../services/transactionsService.js';
import * as receiptsService from '../services/receiptsService.js';

export async function saveReceipt(req, res, next) {
  try {
    res.status(201).json({ data: await receiptsService.saveReceipt(req.user.id, req.params.id) });
  } catch (err) { next(err); }
}

export async function getReceipt(req, res, next) {
  try {
    res.json({ data: await receiptsService.getReceipt(req.user.id, req.params.id) });
  } catch (err) { next(err); }
}

export async function getTransactions(req, res, next) {
  try {
    const data = await transactionsService.getTransactions(req.user.id, req.validatedQuery || {});
    res.json({ data: data.data, nextCursor: data.nextCursor });
  } catch (err) { next(err); }
}

export async function getTransaction(req, res, next) {
  try {
    const data = await transactionsService.getTransactionById(req.user.id, req.params.id);
    res.json({ data });
  } catch (err) { next(err); }
}
