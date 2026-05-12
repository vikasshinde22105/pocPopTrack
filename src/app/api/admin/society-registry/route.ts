import { NextResponse } from 'next/server';
import { isValidToken } from '../login/route';
import { handleSocietyRegistryPost } from '@/lib/societyRegistryPostHandler';

async function verifyAuth(request: Request): Promise<boolean> {
  const auth = request.headers.get('authorization');
  if (!auth?.startsWith('Bearer ')) return false;
  const token = auth.slice(7);
  return isValidToken(token);
}

export async function POST(request: Request) {
  const ok = await verifyAuth(request);
  if (!ok) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  return handleSocietyRegistryPost(request);
}
