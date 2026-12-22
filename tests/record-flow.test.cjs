const assert = require('node:assert/strict');
const fs = require('node:fs');
const Module = require('node:module');
const path = require('node:path');
const test = require('node:test');
const ts = require('typescript');

const filename = path.resolve(__dirname, '../src/store/record-flow.store.ts');
const source = fs.readFileSync(filename, 'utf8');
const compiled = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
}).outputText;
const loaded = new Module(filename, module);
loaded.filename = filename;
loaded.paths = Module._nodeModulePaths(path.dirname(filename));
loaded._compile(compiled, filename);
const { useRecordFlowStore } = loaded.exports;

test('real courts retain their IDs and navigate nonconsecutive court numbers', () => {
  const store = useRecordFlowStore.getState();
  store.selectCourt({
    id: 'venue-1', name: 'Test venue', distance: '1 km', totalCourts: 2,
    selectedCourtIndex: 0, imageUrl: '',
    courts: [{ id: 'court-2', number: 2, name: null }, { id: 'court-5', number: 5, name: null }],
  });
  assert.equal(useRecordFlowStore.getState().selectedCourtId, 'court-2');
  useRecordFlowStore.getState().nextCourtNumber();
  assert.equal(useRecordFlowStore.getState().selectedCourtNumber, 5);
  assert.equal(useRecordFlowStore.getState().selectedCourtId, 'court-5');
  useRecordFlowStore.getState().prevCourtNumber();
  assert.equal(useRecordFlowStore.getState().selectedCourtId, 'court-2');
  useRecordFlowStore.getState().resetFlow();
  assert.equal(useRecordFlowStore.getState().selectedCourtId, null);
});

test('guest demo court selection still works without real court IDs', () => {
  const store = useRecordFlowStore.getState();
  store.selectCourt(store.nearbyCourts[0]);
  assert.equal(useRecordFlowStore.getState().selectedCourtNumber, 2);
  assert.equal(useRecordFlowStore.getState().selectedCourtId, null);
  useRecordFlowStore.getState().nextCourtNumber();
  assert.equal(useRecordFlowStore.getState().selectedCourtNumber, 3);
});
