import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
execFileSync(process.execPath, ['node_modules/vite/bin/vite.js', 'build'], { stdio: 'inherit' });
const root = process.cwd();
let html = fs.readFileSync('dist/app.html', 'utf8');
const dataUri = file => {
  const ext = path.extname(file).slice(1);
  const mime = { png: 'image/png', svg: 'image/svg+xml', woff2: 'font/woff2', woff: 'font/woff' }[ext];
  if (!mime) throw new Error(`Unsupported embedded asset: ${file}`);
  return `data:${mime};base64,${fs.readFileSync(file).toString('base64')}`;
};
const scripts = [];
html = html.replace(/<script\b[^>]*src="([^"]+)"[^>]*><\/script>/g, (_, src) => {
  let code = fs.readFileSync(path.join(root, 'dist', src), 'utf8');
  code = code.replaceAll('./assets/city-night.png', dataUri('public/assets/city-night.png'));
  for (const asset of fs.readdirSync('dist/assets')) {
    if (/\.woff2?$/.test(asset)) code = code.replaceAll(JSON.stringify(asset), JSON.stringify(dataUri(path.join('dist/assets', asset))));
  }
  if (/(?:^|;)\s*import\s/m.test(code)) throw new Error('Portable build must have no module imports.');
  scripts.push(`<script>${code.replaceAll('</script', '<\\/script')}</script>`);
  return '';
});
// A callback keeps literal $&, $` and $' in bundled JavaScript intact.
html = html.replace('</body>', () => `${scripts.join('\n')}</body>`);
html = html.replace(/<link\b[^>]*rel="stylesheet"[^>]*href="([^"]+)"[^>]*>/g, (_, href) => {
  const file = path.join(root, 'dist', href);
  const css = fs.readFileSync(file, 'utf8').replace(/url\(([^)]+)\)/g, (whole, value) => {
    const src = value.replace(/^["']|["']$/g, '');
    return src.startsWith('data:') ? whole : `url("${dataUri(path.resolve(path.dirname(file), src))}")`;
  });
  return `<style>${css}</style>`;
});
html = html.replace('href="./favicon.svg"', `href="${dataUri('public/favicon.svg')}"`);
html = html.replace(/[\t ]+\n/g, '\n');
if (/<script[^>]*src=|<link[^>]*rel="stylesheet"|\.\/assets\/city-night\.png/.test(html)) throw new Error('Portable file still has external application assets.');
const embeddedScript = html.match(/<script>([\s\S]*?)<\/script>/)?.[1];
if (!embeddedScript) throw new Error('Portable file has no application script.');
new Function(embeddedScript); // Fail before replacing either ready-to-open copy.
fs.writeFileSync('OPEN-AFTERHOURS.html', html);
fs.writeFileSync('index.html', html);
fs.writeFileSync('dist/index.html', html);
fs.unlinkSync('dist/app.html');
console.log('Created OPEN-AFTERHOURS.html: double-click to use; no local server needed.');
