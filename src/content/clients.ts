import type { Screenshot } from './projects';

export type Client = { name: string; logo: Screenshot; published: boolean };

/**
 * The owner's clients, shown with their OK. Each logo is a white silhouette
 * on transparency, 240 px tall, made from the file the owner left in
 * public/clients/, so the band reads as one set.
 */
export const clients: readonly Client[] = [
  { name: 'La Botella de Leche Hostel', logo: { src: '/clients/botella-de-leche.png', width: 277, height: 240 }, published: true },
  { name: 'Fausto Motos', logo: { src: '/clients/fausto-motos.png', width: 529, height: 240 }, published: true },
  { name: 'HDV', logo: { src: '/clients/hdv.png', width: 733, height: 240 }, published: true },
  { name: 'Tokyo', logo: { src: '/clients/tokyo.png', width: 245, height: 240 }, published: true },
  { name: 'Hojas de Vida', logo: { src: '/clients/hojas-de-vida.png', width: 355, height: 240 }, published: true },
  { name: 'LT', logo: { src: '/clients/lt.png', width: 274, height: 240 }, published: true }
];

export function publishedClients(list: readonly Client[] = clients): Client[] {
  return list.filter((c) => c.published);
}
