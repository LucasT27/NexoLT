import type { Screenshot } from './projects';

export type Client = { name: string; logo: Screenshot; published: boolean };

/** Ships empty: logos come from the owner, under /clients/. */
export const clients: readonly Client[] = [];

export function publishedClients(list: readonly Client[] = clients): Client[] {
  return list.filter((c) => c.published);
}
