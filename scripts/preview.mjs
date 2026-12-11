import { createServer } from 'node:http';
import { Readable } from 'node:stream';
import { DatabaseSync } from 'node:sqlite';
import { readFile } from 'node:fs/promises';
import { buildWorker } from './build-worker.mjs';

await buildWorker({ preview: true });

const { default: worker } = await import('../dist/server/index.js');
const database = new DatabaseSync(':memory:');
database.exec(await readFile(new URL('../drizzle/0000_enquiries.sql', import.meta.url), 'utf8'));
const DB = {
  prepare(sql) {
    return {
      bind(...params) {
        return {
          async run() {
            const { changes } = database.prepare(sql).run(...params);
            return { success: true, meta: { changes } };
          }
        };
      }
    };
  }
};

const args = process.argv.slice(2);
const portFlag = args.indexOf('--port');
const port = Number(portFlag !== -1 ? args[portFlag + 1] : process.env.PORT || 4173);
const hostFlag = args.indexOf('--host');
const host = hostFlag !== -1 ? args[hostFlag + 1] || '0.0.0.0' : '0.0.0.0';
createServer(async (incoming, outgoing) => {
  try {
    const externalHost = incoming.headers['x-forwarded-host'] || incoming.headers.host;
    const scheme = incoming.headers['x-forwarded-proto'] || 'http';
    const request = new Request(`${scheme}://${externalHost}${incoming.url}`, {
      method: incoming.method, headers: incoming.headers,
      ...(['GET', 'HEAD'].includes(incoming.method) ? {} : { body: Readable.toWeb(incoming), duplex: 'half' })
    });
    const response = await worker.fetch(request, { DB });
    outgoing.writeHead(response.status, Object.fromEntries(response.headers));
    if (response.body) Readable.fromWeb(response.body).pipe(outgoing);
    else outgoing.end();
  } catch {
    outgoing.writeHead(500);
    outgoing.end('Local preview error');
  }
}).listen(port, host, () => console.log('Local: http://localhost:' + port));
