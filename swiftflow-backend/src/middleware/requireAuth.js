import { supabase } from '../config/supabase.js';
import { unauthorized } from '../utils/errors.js';

export async function requireAuth(req, _res, next) {
  try {
    const header = req.headers.authorization;
    if (!header?.startsWith('Bearer ')) throw unauthorized();

    const token = header.slice(7);
    const { data: { user: authUser }, error } = await supabase.auth.getUser(token);
    if (error || !authUser) throw unauthorized('Invalid or expired token');

    const { data: appUser, error: dbErr } = await supabase
      .from('users')
      .select('id, full_name, full_name_ar, phone, email, pin_hash, pin_attempts, pin_locked_until, verified, lang')
      .eq('auth_id', authUser.id)
      .single();

    if (dbErr || !appUser) throw unauthorized('User profile not found');

    req.user = appUser;
    req.authUser = authUser;
    next();
  } catch (err) {
    next(err);
  }
}
