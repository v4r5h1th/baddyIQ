const assert = require('node:assert/strict');
const fs = require('node:fs');
const Module = require('node:module');
const path = require('node:path');
const test = require('node:test');
const ts = require('typescript');

const filename = path.resolve(__dirname, '../src/services/api/venues.service.ts');
const compiled = ts.transpileModule(fs.readFileSync(filename, 'utf8'), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
}).outputText;
const calls = [];
const http = {
  get: async (...args) => {
    calls.push(args);
    return { data: args[0] === '/venues/nearby' ? [{ id: 'venue-1' }] : { id: 'venue-1', courts: [] } };
  },
};
const loaded = new Module(filename, module);
loaded.filename = filename;
loaded.paths = Module._nodeModulePaths(path.dirname(filename));
loaded.require = (id) => id === '@/services/http/client' ? { http } : require(id);
loaded._compile(compiled, filename);
const { venuesService } = loaded.exports;

test('venue search and court detail use the backend contract', async () => {
  assert.deepEqual(await venuesService.nearby(12.9, 77.5), [{ id: 'venue-1' }]);
  assert.deepEqual(calls[0], ['/venues/nearby', { params: { lat: 12.9, lng: 77.5 } }]);
  assert.deepEqual(await venuesService.get('venue-1'), { id: 'venue-1', courts: [] });
  assert.deepEqual(calls[1], ['/venues/venue-1']);
});
