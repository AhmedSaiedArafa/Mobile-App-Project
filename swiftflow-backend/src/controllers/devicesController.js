import * as devicesService from '../services/devicesService.js';

export async function getDevices(req, res, next) {
  try {
    const data = await devicesService.getDevices(req.user.id);
    res.json({ data });
  } catch (err) { next(err); }
}

export async function removeDevice(req, res, next) {
  try {
    const data = await devicesService.removeDevice(req.user.id, req.params.id);
    res.json({ data });
  } catch (err) { next(err); }
}

export async function removeOtherDevices(req, res, next) {
  try {
    const data = await devicesService.removeOtherDevices(req.user.id);
    res.json({ data });
  } catch (err) { next(err); }
}
