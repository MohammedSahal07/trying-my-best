/** One address for the login server and the API, like a real Supabase project, plus a pretend mailbox. */
import { createServer, request } from 'node:http';
import { createServer as createTcp } from 'node:net';

export const mail = [];
export const state = { offline: false, calls: 0 };

const CORS = {
  'access-control-allow-origin': '*',
  'access-control-allow-headers':
    '*, authorization, apikey, content-type, x-client-info, prefer, accept-profile, content-profile, x-supabase-api-version, range',
  'access-control-allow-methods': '*, GET, POST, PUT, PATCH, DELETE, OPTIONS',
  'access-control-expose-headers': '*',
};

export function startGateway() {
  const web = createServer((req, res) => {
    if (req.method === 'OPTIONS') return void res.writeHead(204, CORS).end();
    if (state.offline) return void req.socket.destroy();
    state.calls++;
    const auth = req.url.startsWith('/auth/v1');
    const path = req.url.replace(/^\/(auth|rest)\/v1/, '') || '/';
    const headers = { ...req.headers, host: 'localhost' };
    // Real Supabase accepts the public key here. The API behind it only knows real sign-ins.
    if (headers.authorization === 'Bearer test-anon-key') delete headers.authorization;
    const up = request({ host: '127.0.0.1', port: auth ? 54322 : 54323, path, method: req.method, headers }, (r) => {
      const out = { ...r.headers, ...CORS };
      res.writeHead(r.statusCode, out);
      r.pipe(res);
    });
    up.on('error', () => res.writeHead(502, CORS).end());
    req.pipe(up);
  }).listen(54321);

  const smtp = createTcp((s) => {
    let data = null;
    s.write('220 test\r\n');
    let rest = '';
    s.on('data', (d) => {
      rest += d;
      for (let i; (i = rest.indexOf('\r\n')) >= 0;) {
        const line = rest.slice(0, i);
        rest = rest.slice(i + 2);
        if (data) {
          if (line === '.') {
            mail.push(data.join('\n').replace(/=\n/g, '').replace(/=3D/g, '='));
            data = null;
            s.write('250 ok\r\n');
          } else data.push(line);
        } else if (/^DATA/i.test(line)) {
          data = [];
          s.write('354 go\r\n');
        } else if (/^QUIT/i.test(line)) s.end('221 bye\r\n');
        else s.write('250 ok\r\n');
      }
    });
    s.on('error', () => {});
  }).listen(54325, '0.0.0.0');
  return () => (web.close(), web.closeAllConnections(), smtp.close());
}
