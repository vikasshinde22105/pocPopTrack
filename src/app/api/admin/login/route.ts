import { NextResponse } from 'next/server';
import crypto from 'crypto';

const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'Admin@1234';

function generateToken() {
  return crypto.randomBytes(32).toString('hex');
}

const validTokens = new Set<string>();

export async function POST(request: Request) {
  try {
    const { password } = await request.json();

    if (password !== ADMIN_PASSWORD) {
      return NextResponse.json({ error: 'Invalid password' }, { status: 401 });
    }

    const token = generateToken();
    validTokens.add(token);

    setTimeout(() => validTokens.delete(token), 24 * 60 * 60 * 1000);

    return NextResponse.json({ token });
  } catch {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  }
}

export function isValidToken(token: string): boolean {
  return validTokens.has(token);
}
