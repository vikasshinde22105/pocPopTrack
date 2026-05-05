import { cookies } from 'next/headers';

export type PlanTier = 'free' | 'pro';

export async function getPlanFromCookies(): Promise<PlanTier> {
  const c = await cookies();
  return c.get('pt_plan')?.value === 'pro' ? 'pro' : 'free';
}

/** Client-readable plan (cookie is not httpOnly). */
export function parsePlanCookie(value: string | undefined): PlanTier {
  return value === 'pro' ? 'pro' : 'free';
}
