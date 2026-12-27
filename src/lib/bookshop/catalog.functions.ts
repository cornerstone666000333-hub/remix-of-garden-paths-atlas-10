import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { serverCatalog } from './catalog.server';
export const getBooksFn = createServerFn({ method: 'GET' })
  .inputValidator(z.object({ collection: z.string().regex(/^(all|category\/[a-z0-9-]+|class\/[a-z0-9-]+(?:\/[a-z0-9-]+)?)$/), page: z.number().int().positive().optional(), q: z.string().max(200).optional(), seller: z.string().regex(/^[a-z0-9]*$/).optional(), sort: z.string().optional() }))
  .handler(({ data }) => serverCatalog.browse({ collection: data.collection, page: data.page ?? 1, q: data.q ?? '', seller: data.seller ?? '', sort: data.sort ?? 'title' }));
export const getBookFn = createServerFn({ method: 'GET' })
  .inputValidator(z.object({ id: z.string().regex(/^[a-zA-Z0-9-]+$/) }))
  .handler(({ data }) => serverCatalog.readBook(data.id));
