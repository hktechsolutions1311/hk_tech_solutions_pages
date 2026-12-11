import { cp, mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { join, extname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { build, project } from './build.mjs';
import { acceptedEnquiryServices } from '../content/catalog.mjs';
import { legacyRoutes } from '../content/routes.mjs';

export async function buildWorker({ preview = false } = {}) {
  const dist = new URL('dist/', project);
  const staticOutput = fileURLToPath(new URL('sites-assets/', dist));
  await build({ sites: true, publicUrl: process.env.SITES_URL || '', output: staticOutput });

  const types = {
    '.html': 'text/html; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.js': 'text/javascript; charset=utf-8',
    '.svg': 'image/svg+xml',
    '.webp': 'image/webp',
    '.jpg': 'image/jpeg',
    '.woff2': 'font/woff2',
    '.txt': 'text/plain; charset=utf-8'
  };
  const assets = {};
  async function collect(prefix = '') {
    for (const entry of await readdir(join(staticOutput, prefix), { withFileTypes: true })) {
      const file = prefix + '/' + entry.name;
      if (entry.isDirectory()) await collect(file);
      else assets[file] = [types[extname(file)], (await readFile(join(staticOutput, file))).toString('base64')];
    }
  }
  await collect();
  const entry = await readFile(new URL('worker/handler.mjs', project), 'utf8');
  await mkdir(new URL('server/', dist), { recursive: true });
  if (!preview) {
    await mkdir(new URL('.openai/', dist), { recursive: true });
    await cp(new URL('.openai/hosting.json', project), new URL('.openai/hosting.json', dist));
  }
  const inputs = [assets, acceptedEnquiryServices, legacyRoutes].map((input) => JSON.stringify(input)).join(', ');
  await writeFile(new URL('server/index.js', dist), entry + '\nexport default createHandler(' + inputs + ');\n');
  await rm(staticOutput, { recursive: true, force: true });
  console.log('Sites Worker bundle is ready in dist/server/.');
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  await buildWorker();
}
