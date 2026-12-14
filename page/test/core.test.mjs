import assert from 'node:assert/strict';
import { test } from 'node:test';

import { load } from './load.mjs';

test('the page scripts load without a document and expose the namespace', () => {
  const MSK = load();
  assert.equal(typeof MSK.core.escapeHtml, 'function');
  assert.equal(typeof MSK.core.el, 'function');
});

test('escapeHtml turns markup characters into entities', () => {
  const { escapeHtml } = load().core;
  assert.equal(escapeHtml(`<a href="x">Tom & Jerry's</a>`),
    '&lt;a href=&quot;x&quot;&gt;Tom &amp; Jerry&#39;s&lt;/a&gt;');
  assert.equal(escapeHtml(null), '');
  assert.equal(escapeHtml(undefined), '');
  assert.equal(escapeHtml(0), '0');
});

// Just enough of a DOM to see what el() asks of the browser.
function fakeDocument() {
  const node = (tag) => ({
    tag, attrs: {}, children: [], listeners: {},
    setAttribute(k, v) { this.attrs[k] = String(v); },
    appendChild(c) { this.children.push(c); return c; },
    addEventListener(type, fn) { this.listeners[type] = fn; },
  });
  return {
    createElement: node,
    createTextNode: (text) => ({ text }),
  };
}

test('el builds an element from attributes and nested children', () => {
  const { el } = load({ globals: { document: fakeDocument() } }).core;
  const onclick = () => {};
  const a = el('a', { class: 'link', href: '#x', title: null, hidden: false, onclick },
    'eins', null, [el('b', { text: 'zwei' }), ['drei']], 4);
  assert.equal(a.tag, 'a');
  assert.equal(a.className, 'link');
  assert.deepEqual(a.attrs, { href: '#x' });
  assert.equal(a.listeners.click, onclick);
  assert.equal(a.children.length, 4);
  assert.equal(a.children[0].text, 'eins');
  assert.equal(a.children[1].textContent, 'zwei');
  assert.equal(a.children[2].text, 'drei');
  assert.equal(a.children[3].text, '4');
});

test('el sets value after the children so a select can pick an option', () => {
  const seen = [];
  const doc = fakeDocument();
  const create = doc.createElement;
  doc.createElement = (tag) => {
    const n = create(tag);
    Object.defineProperty(n, 'value', { set(v) { seen.push([tag, v, this.children.length]); } });
    return n;
  };
  const { el } = load({ globals: { document: doc } }).core;
  el('select', { value: 'b' }, el('option', { value: 'a' }), el('option', { value: 'b' }));
  assert.deepEqual(seen, [['option', 'a', 0], ['option', 'b', 0], ['select', 'b', 2]]);
});
