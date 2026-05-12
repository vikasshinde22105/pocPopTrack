import { NextResponse } from 'next/server';
import { invalidateUploadCache } from './db';
import { registryFileToSaleDeals } from './societyRegistryMap';
import { writeSocietyRegistryJson } from './societyRegistryDisk';
import { isSocietyRegistryFile, slugifyGroupName } from './societyRegistryStore';

export async function handleSocietyRegistryPost(request: Request): Promise<Response> {
  try {
    const body = await request.json();
    if (!isSocietyRegistryFile(body)) {
      return NextResponse.json(
        { error: 'Invalid payload: require group_name (string) and records (array)' },
        { status: 400 },
      );
    }

    const url = new URL(request.url);
    const slugParam = url.searchParams.get('slug')?.trim();
    const slug = slugParam || slugifyGroupName(body.group_name);

    writeSocietyRegistryJson(slug, body);
    const { deals } = registryFileToSaleDeals(body, 1, 1);
    invalidateUploadCache();

    return NextResponse.json({
      success: true,
      slug,
      group_name: body.group_name,
      property_count: body.property_count,
      saleDealsImported: deals.length,
    });
  } catch (e) {
    console.error('Society registry import:', e);
    return NextResponse.json(
      { error: e instanceof Error ? e.message : 'Invalid JSON or server error' },
      { status: 400 },
    );
  }
}
