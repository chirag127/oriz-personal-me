// Isolated browser fixture: only the real client components and synthetic routed responses.
import { createServer } from 'node:http'
import { createRequire } from 'node:module'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..')
const require = createRequire(import.meta.url)
const { build } = createRequire(require.resolve('tsx'))('esbuild')
const entry = `
import React from 'react';
import { createRoot } from 'react-dom/client';
import Bookmarks from './src/components/Bookmarks';
import TwinPage from './src/components/TwinPage';
import TwinWidget from './src/components/TwinChat';
import AskPortfolio from './src/components/AskPortfolio';
const mode = new URL(location.href).searchParams.get('mode');
const Component = mode === 'twin' ? TwinPage : mode === 'floating' ? TwinWidget : mode === 'ask' ? AskPortfolio : Bookmarks;
createRoot(document.getElementById('root')).render(<Component />);
`
const result = await build({ absWorkingDir: root, stdin: { contents: entry, loader: 'tsx', resolveDir: root }, bundle: true, write: false, platform: 'browser', format: 'esm', jsx: 'automatic', define: { 'process.env.NODE_ENV': '"production"', 'import.meta.env': '{}' }, alias: { '~': resolve(root, 'src') } })
const bundle = result.outputFiles[0].text
createServer((req, res) => {
  if (req.url === '/fixture.js') {
    res.writeHead(200, { 'content-type': 'text/javascript' }).end(bundle)
  } else if (req.url === '/' || req.url?.startsWith('/?')) {
    res.writeHead(200, { 'content-type': 'text/html' }).end('<!doctype html><html><head><title>Synthetic async state fixture</title></head><body><div id="root"></div><script type="module" src="/fixture.js"></script></body></html>')
  } else res.writeHead(404).end()
}).listen(4355, '127.0.0.1', () => console.log('Synthetic fixture ready on http://127.0.0.1:4355'))
