import { getRequest } from '@tanstack/react-start/server';
import { createBookshopReader } from './catalog-reader';
type AssetRequest = Request & { runtime?: { cloudflare?: { env?: { ASSETS?: { fetch: (request: Request) => Promise<Response> } } } } };
export const serverCatalog = createBookshopReader(async <T,>(pathname: string) => {
  const request = getRequest();
  const url = new URL(pathname, request.url);
  if (import.meta.env.DEV && url.hostname === 'localhost' && !url.port) url.port = '8080';
  const assets = (request as AssetRequest).runtime?.cloudflare?.env?.ASSETS;
  const response = assets ? await assets.fetch(new Request(url)) : await fetch(url, { headers: request.headers });
  if (response.status === 404) return null;
  if (!response.ok) throw new Error('The book catalog could not be read');
  return await response.json() as T;
});
