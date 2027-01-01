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
import NetWorthIsland from './src/components/NetWorthIsland';
import PrivateDatasets from './src/components/PrivateDatasets';
import Account from './src/components/Account';
const mode = new URL(location.href).searchParams.get('mode');
const Component = mode === 'account' ? Account : mode === 'twin' ? TwinPage : mode === 'floating' ? TwinWidget : mode === 'ask' ? AskPortfolio : mode === 'networth' ? NetWorthIsland : Bookmarks;
createRoot(document.getElementById('root')).render(mode === 'datasets' ? <PrivateDatasets datasets={[{id:'fit-daily',label:'Daily activity'},{id:'fit-sleep',label:'Sleep summaries'}]} /> : <Component />);
`
// Auth substitution exists only in this synthetic fixture bundle, never in the site.
const fixtureAuth = {
  name: 'synthetic-auth',
  setup(build) {
    build.onResolve({ filter: /(?:^~\/lib\/|^\.\/)auth-client$/ }, () => ({ path: 'auth', namespace: 'synthetic' }))
    build.onLoad({ filter: /.*/, namespace: 'synthetic' }, () => ({ contents: `
      export const authConfigured = true;
      let user = { uid: 'synthetic-owner', email: 'synthetic@example.test', emailVerified: true };
      const listeners = new Set();
      window.fixtureAuth = (next) => { user = next; for (const listener of listeners) listener(user); };
      export const subscribeAuth = (listener) => { listeners.add(listener); listener(user); return () => listeners.delete(listener); };
      export const signIn = async () => { throw new Error('Synthetic popup blocked'); };
      export const signOut = async () => window.fixtureAuth(null);
    `, loader: 'js' }))
  },
}
// Inject private-reader interfaces into this isolated bundle. These routes contain
// synthetic values only and are not production API implementations.
const fixturePrivate = {
  name: 'synthetic-private-readers',
  setup(build) {
    build.onResolve({ filter: /^~\/lib\/private-(?:artifact|bookmarks)$/ }, ({ path }) => ({ path, namespace: 'synthetic-private' }))
    build.onLoad({ filter: /.*/, namespace: 'synthetic-private' }, () => ({ contents: `
      async function read(path) {
        const response = await fetch('/fixture-private/' + path);
        return { status: response.status, data: response.ok ? await response.json() : null };
      }
      export const getPrivateMembership = () => read('membership');
      export const getPrivateArtifact = (datasetId) => read('datasets/' + encodeURIComponent(datasetId));
      export const getPrivateBookmarks = () => read('bookmarks');
      export const savePrivateBookmarks = async (pins) => (await fetch('/fixture-private/bookmarks', { method: 'PUT', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ pins }) })).ok;
    `, loader: 'js' }))
  },
}
const result = await build({ absWorkingDir: root, stdin: { contents: entry, loader: 'tsx', resolveDir: root }, bundle: true, write: false, platform: 'browser', format: 'esm', jsx: 'automatic', define: { 'process.env.NODE_ENV': '"production"', 'import.meta.env': '{}' }, alias: { '~': resolve(root, 'src') }, plugins: [fixtureAuth, fixturePrivate] })
const bundle = result.outputFiles[0].text
createServer((req, res) => {
  if (req.url === '/fixture.js') {
    res.writeHead(200, { 'content-type': 'text/javascript' }).end(bundle)
  } else if (req.url === '/' || req.url?.startsWith('/?')) {
    res.writeHead(200, { 'content-type': 'text/html' }).end('<!doctype html><html><head><title>Synthetic async state fixture</title></head><body><div id="root"></div><script type="module" src="/fixture.js"></script></body></html>')
  } else res.writeHead(404).end()
}).listen(4355, '127.0.0.1', () => console.log('Synthetic fixture ready on http://127.0.0.1:4355'))
