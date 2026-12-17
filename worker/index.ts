import { runRefresh } from './cron';
import { handleApi } from './router';
import type { Deps, Env } from './env';

const depsFor = (env: Env): Deps => ({
  env,
  fetch: (input, init) => fetch(input, init),
  now: () => Date.now(),
});

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const { pathname } = new URL(request.url);
    if (pathname === '/api' || pathname.startsWith('/api/')) {
      return handleApi(depsFor(env), request);
    }
    return env.ASSETS.fetch(request);
  },

  async scheduled(_event: ScheduledController, env: Env, ctx: ExecutionContext): Promise<void> {
    ctx.waitUntil(runRefresh(depsFor(env)));
  },
} satisfies ExportedHandler<Env>;
