import * as accountsService from '../services/accountsService.js';

export async function getAccounts(req, res, next) {
  try {
    const data = await accountsService.getAccounts(req.user.id);
    const totalBalance = data.reduce((sum, a) => sum + a.balance, 0);
    res.json({ data: { accounts: data, totalBalance } });
  } catch (err) { next(err); }
}

export async function getAccount(req, res, next) {
  try {
    const data = await accountsService.getAccountById(req.user.id, req.params.id);
    res.json({ data });
  } catch (err) { next(err); }
}

export async function addAccount(req, res, next) {
  try {
    const data = await accountsService.addAccount(req.user.id, req.validated);
    res.status(201).json({ data });
  } catch (err) { next(err); }
}
