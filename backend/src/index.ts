import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { authMiddleware } from './middlewares/auth';
import { Bindings, Variables } from './types';
import movies from './routes/movies';
import actors from './routes/actors';

const app = new Hono<{ Bindings: Bindings; Variables: Variables }>();

app.use('*', cors());
app.get('/', (c) => c.json({ status: 'ok', service: 'tmdb-portal-api' }));

app.get('/image/*', async (c) => {
  const imgPath = c.req.path.replace(/^\/image/, '');
  const res = await fetch(`https://image.tmdb.org/t/p/w500${imgPath}`);
  if (!res.ok) {
    return c.text('Gorsel bulunamadi', 404);
  }
  return new Response(res.body, {
    headers: {
      'Content-Type': res.headers.get('Content-Type') || 'image/jpeg',
      'Cache-Control': 'public, max-age=86400',
    },
  });
});

app.use('/api/*', authMiddleware);

app.get('/api/me', (c) => {
  return c.json({ user: c.get('user') });
});

app.route('/api/movies', movies);
app.route('/api/actors', actors);

export default app;
