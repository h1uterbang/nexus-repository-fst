'use server';

import { revalidateTag } from 'next/cache';

export async function revalidateRepositoryCache(): Promise<void> {
  revalidateTag('documents');
  revalidateTag('stats');
}
