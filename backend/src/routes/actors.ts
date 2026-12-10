import { Hono } from 'hono';
import { getActors } from '../services/tmdb';
import { requireRole } from '../middlewares/auth';
import { Bindings, Variables } from '../types';

const actors = new Hono<{ Bindings: Bindings; Variables: Variables }>();

actors.use('*', requireRole(['actor_only', 'both']));

actors.get('/', async (c) => {
  try {
    const query = c.req.query('query');
    const data = await getActors(c.env.TMDB_API_KEY, query);
    return c.json({ results: data });
  } catch (err: any) {
    return c.json({ error: err.message || 'Oyuncular alinamadi.' }, 500);
  }
});

export default actors;
