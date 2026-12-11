const { test, afterEach } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { transformSync } = require('esbuild');
const React = require('react');
const { create, act } = require('react-test-renderer');
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const code = transformSync(fs.readFileSync(require.resolve('../src/components/ui/GameBoundary.tsx'), 'utf8'), { loader: 'tsx', format: 'cjs' }).code;
const mod = { exports: {} };
new Function('require', 'module', 'exports', code)(require, mod, mod.exports);
const { default: Boundary, GameLoading } = mod.exports;
let root;
afterEach(async () => { if (root) await act(async () => root.unmount()); root = null; });
test('loading activity provides an accessible status and working escape button', async () => {
  let backs = 0;
  await act(async () => { root = create(React.createElement(GameLoading, { onBack: () => backs++ })); });
  assert.equal(root.root.findByProps({ role: 'status' }).props['aria-live'], 'polite');
  await act(async () => root.root.findByType('button').props.onClick());
  assert.equal(backs, 1);
});
test('a failed activity shows recovery controls and resets when another activity is selected', async () => {
  let backs = 0;
  const onBack = () => backs++;
  function Broken() { throw new Error('Chunk unavailable'); }
  await act(async () => { root = create(React.createElement(Boundary, { key: 'broken', onBack }, React.createElement(Broken))); });
  assert.ok(root.root.findByProps({ role: 'alert' }));
  const buttons = root.root.findAllByType('button');
  assert.equal(buttons.length, 2);
  await act(async () => buttons[1].props.onClick());
  assert.equal(backs, 1);
  await act(async () => root.update(React.createElement(Boundary, { key: 'another', onBack }, React.createElement('h1', null, 'Ready'))));
  assert.equal(root.root.findByType('h1').children[0], 'Ready');
});
