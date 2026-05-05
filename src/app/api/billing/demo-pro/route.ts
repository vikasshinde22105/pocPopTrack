import { NextResponse } from 'next/server';

/** Dev / demo: unlock Pro features for this browser session. Replace with Stripe webhook later. */
export async function POST() {
  const res = NextResponse.json({ ok: true, plan: 'pro' });
  res.cookies.set('pt_plan', 'pro', {
    path: '/',
    maxAge: 60 * 60 * 24 * 180,
    sameSite: 'lax',
    httpOnly: false,
  });
  return res;
}
