// Bundles the extension into dist/chrome and dist/firefox.
// Usage: node scripts/build.mjs [--watch]
import * as esbuild from 'esbuild';
import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const watch = process.argv.includes('--watch');
const pkg = JSON.parse(await readFile(path.join(root, 'package.json'), 'utf8'));

const targets = {
  chrome: (m) => m,
  firefox: (m) => ({
    ...m,
    browser_specific_settings: {
      gecko: {
        id: 'socialinbox@socialinbox.extension',
        strict_min_version: '140.0',
        // Required by addons.mozilla.org for new extensions: we collect nothing.
        data_collection_permissions: { required: ['none'] },
      },
    },
  }),
};

const entryPoints = {
  interceptor: 'src/content/interceptor.ts',
  content: 'src/content/content.ts',
  popup: 'src/popup/popup.ts',
};

async function copyStatic(outdir, transform) {
  await mkdir(outdir, { recursive: true });
  await cp(path.join(root, 'static'), outdir, {
    recursive: true,
    filter: (src) => !src.endsWith('manifest.json'),
  });
  const manifest = JSON.parse(await readFile(path.join(root, 'static/manifest.json'), 'utf8'));
  manifest.version = pkg.version;
  await writeFile(path.join(outdir, 'manifest.json'), JSON.stringify(transform(manifest), null, 2));
}

await rm(path.join(root, 'dist'), { recursive: true, force: true });

for (const [name, transform] of Object.entries(targets)) {
  const outdir = path.join(root, 'dist', name);
  await copyStatic(outdir, transform);
  const options = {
    absWorkingDir: root,
    entryPoints,
    outdir,
    bundle: true,
    format: 'iife',
    target: ['chrome120', 'firefox140'],
    sourcemap: watch ? 'inline' : false,
    minify: !watch,
    logLevel: 'info',
  };
  if (watch) {
    const ctx = await esbuild.context(options);
    await ctx.watch();
  } else {
    await esbuild.build(options);
  }
}

if (watch) console.log('Watching for changes (static/ is copied once; restart to pick up its changes)…');
