// Gobble Dash — serve: a tiny static file server for local play and for the
// screenshot stage. It serves the game/ folder and nothing else, on the port
// named by the PORT environment variable (default 4173).

const root = new URL('./game/', import.meta.url).pathname;
const port = Number(process.env.PORT || 4173);

const types: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
};

function extensionOf(path: string): string {
  const dot = path.lastIndexOf('.');
  const ext = dot >= 0 ? path.slice(dot) : '';
  return ext;
}

const server = Bun.serve({
  port,
  fetch(request) {
    const url = new URL(request.url);
    const wanted = url.pathname === '/' ? '/index.html' : url.pathname;
    const clean = wanted.replace(/\.\.+/g, '');
    const file = Bun.file(root + clean.slice(1));
    const type = types[extensionOf(clean)] || 'application/octet-stream';
    const response = new Response(file, { headers: { 'content-type': type } });
    return response;
  },
});

console.log(`Gobble Dash serving game/ at http://localhost:${server.port}/`);
