import * as catalogService from '../services/catalogService.js';

export async function getBanks(req, res, next) {
  try {
    const data = await catalogService.getBanks();
    res.json({ data });
  } catch (err) { next(err); }
}

export async function getBillCategories(req, res, next) {
  try {
    const data = await catalogService.getBillCategories();
    res.json({ data });
  } catch (err) { next(err); }
}

export async function getProviders(req, res, next) {
  try {
    const data = await catalogService.getProvidersByCategory(req.params.categoryId);
    res.json({ data });
  } catch (err) { next(err); }
}

export async function getFAQs(req, res, next) {
  try {
    const data = await catalogService.getFAQs();
    res.json({ data });
  } catch (err) { next(err); }
}

export async function getConfig(req, res, next) {
  try {
    const data = catalogService.getConfig();
    res.json({ data });
  } catch (err) { next(err); }
}

export async function getSavedBillers(req, res, next) {
  try {
    const data = await catalogService.getSavedBillers(req.user.id);
    res.json({ data });
  } catch (err) { next(err); }
}

export async function addSavedBiller(req, res, next) {
  try {
    const data = await catalogService.addSavedBiller(req.user.id, req.validated);
    res.status(201).json({ data });
  } catch (err) { next(err); }
}

export async function deleteSavedBiller(req, res, next) {
  try {
    const data = await catalogService.deleteSavedBiller(req.user.id, req.params.id);
    res.json({ data });
  } catch (err) { next(err); }
}

export async function createTicket(req, res, next) {
  try {
    const data = await catalogService.createTicket(req.user.id, req.validated);
    res.status(201).json({ data });
  } catch (err) { next(err); }
}
