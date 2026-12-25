import '../_lib/env.js';
import crypto from 'node:crypto';
import type { VercelRequest, VercelResponse } from '@vercel/node';
import { setSessionCookie, signAdminToken } from '../_lib/auth.js';

function timingSafeMatch(a: string, b: string): boolean {
  const hashA = crypto.createHash('sha256').update(a).digest();
  const hashB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const expectedEmail = process.env.ADMIN_EMAIL;
  const expectedPassword = process.env.ADMIN_PASSWORD;

  if (!expectedEmail || !expectedPassword) {
    return res
      .status(500)
      .json({ error: 'Admin credentials are not configured on server' });
  }

  const body =
    typeof req.body === 'string'
      ? (JSON.parse(req.body || '{}') as Record<string, unknown>)
      : ((req.body ?? {}) as Record<string, unknown>);

  const email = typeof body.email === 'string' ? body.email.trim() : '';
  const password = typeof body.password === 'string' ? body.password : '';

  if (!email || !password) {
    return res
      .status(400)
      .json({ error: 'يرجى إدخال البريد الإلكتروني وكلمة المرور' });
  }

  const emailValid = timingSafeMatch(
    email.toLowerCase(),
    expectedEmail.trim().toLowerCase(),
  );
  const passwordValid = timingSafeMatch(password, expectedPassword);

  if (!emailValid || !passwordValid) {
    return res
      .status(401)
      .json({ error: 'بيانات الدخول غير صحيحة، يرجى التحقق والمحاولة مجدداً' });
  }

  try {
    const token = await signAdminToken(expectedEmail.trim());
    setSessionCookie(res, token);
    return res.status(200).json({
      authenticated: true,
      email: expectedEmail.trim(),
    });
  } catch (err) {
    console.error('Login error:', err);
    return res.status(500).json({ error: 'Failed to create session' });
  }
}
