(function (MSK) {
  'use strict';

  // Optional minutes, seconds, then one or two decimals after a comma or a dot.
  const TIME = /^(?:(\d{1,2}):)?(\d+)[.,](\d{1,2})$/;

  // Reads a typed run time; returns whole hundredths, or null when the text is not a time.
  function parse(text) {
    if (typeof text !== 'string') return null;
    const m = TIME.exec(text.trim());
    if (!m) return null;
    const minutes = m[1] === undefined ? 0 : Number(m[1]);
    const seconds = Number(m[2]);
    if (m[1] !== undefined && (m[2].length > 2 || seconds > 59)) return null;
    const fraction = Number(m[3].padEnd(2, '0'));
    return (minutes * 60 + seconds) * 100 + fraction;
  }

  // Formats hundredths as mm:ss.00, the format the team knows from the old tool.
  function format(hundredths) {
    const minutes = Math.floor(hundredths / 6000);
    const seconds = Math.floor((hundredths % 6000) / 100);
    const fraction = hundredths % 100;
    const pad = (n) => String(n).padStart(2, '0');
    return `${pad(minutes)}:${pad(seconds)}.${pad(fraction)}`;
  }

  MSK.time = { parse, format };
})(window.MSK);
