const assert = require('node:assert/strict');
const fs = require('node:fs');
const Module = require('node:module');
const path = require('node:path');
const test = require('node:test');
const ts = require('typescript');

const filename = path.resolve(__dirname, '../src/services/api/court-sessions.service.ts');
const compiled = ts.transpileModule(fs.readFileSync(filename, 'utf8'), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
}).outputText;
const calls = [];
const http = {
  get: async (...args) => { calls.push(['get', ...args]); return { data: [{ id: 'participation-1' }] }; },
  post: async (...args) => { calls.push(['post', ...args]); return { data: { id: 'participation-1' } }; },
};
const loaded = new Module(filename, module);
loaded.filename = filename;
loaded.paths = Module._nodeModulePaths(path.dirname(filename));
loaded.require = (id) => id === '@/services/http/client' ? { http } : require(id);
loaded._compile(compiled, filename);
const { courtSessionsService } = loaded.exports;

test('session operations use the current-user backend contract', async () => {
  assert.deepEqual(await courtSessionsService.listActive(), [{ id: 'participation-1' }]);
  assert.deepEqual(await courtSessionsService.join('court-1'), { id: 'participation-1' });
  assert.deepEqual(await courtSessionsService.leave('part/1'), { id: 'participation-1' });
  assert.deepEqual(calls, [
    ['get', '/court-sessions/participations/me'],
    ['post', '/court-sessions/join', { court_id: 'court-1' }],
    ['post', '/court-sessions/participations/part%2F1/leave'],
  ]);
});
