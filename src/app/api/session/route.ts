import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';

export const dynamic = 'force-dynamic';

export async function GET() {
  const c = await cookies();
  return NextResponse.json({
    plan: c.get('pt_plan')?.value === 'pro' ? 'pro' : 'free',
    sessionId: c.get('pt_sid')?.value ?? null,
  });
}
