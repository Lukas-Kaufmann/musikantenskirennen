var MSK = (window.MSK = window.MSK || {});

(function (MSK) {
  'use strict';

  const ENTITIES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

  function escapeHtml(s) {
    if (s == null) return '';
    return String(s).replace(/[&<>"']/g, (c) => ENTITIES[c]);
  }

  function append(node, children) {
    for (const child of children) {
      if (child == null || child === false) continue;
      if (Array.isArray(child)) append(node, child);
      else if (typeof child === 'object') node.appendChild(child);
      else node.appendChild(document.createTextNode(String(child)));
    }
  }

  function el(tag, attrs, ...children) {
    const node = document.createElement(tag);
    let value;
    for (const [key, v] of Object.entries(attrs || {})) {
      if (v == null || v === false) continue;
      if (key === 'class') node.className = v;
      else if (key === 'text') node.textContent = v;
      else if (key === 'value') value = v;
      else if (key.startsWith('on') && typeof v === 'function') {
        node.addEventListener(key.slice(2), v);
      } else node.setAttribute(key, v === true ? '' : v);
    }
    append(node, children);
    // A select only takes a value once its options exist.
    if (value !== undefined) node.value = value;
    return node;
  }

  MSK.core = { escapeHtml, el };
})(MSK);
