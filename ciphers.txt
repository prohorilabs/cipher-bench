// CIPHER BENCH: the cipher and encoding functions.
// Pure functions with no page code, so the browser and the Node tests use the same file.
(function (root) {
  'use strict';

  const A = 65, a = 97;
  const isUpper = c => c >= 65 && c <= 90;
  const isLower = c => c >= 97 && c <= 122;
  const mod = (n, m) => ((n % m) + m) % m;

  // Shift every letter by `shift` places. Case is kept; other characters pass through.
  function caesar(text, shift) {
    const k = mod(Math.trunc(Number(shift) || 0), 26);
    let out = '';
    for (const ch of String(text)) {
      const c = ch.charCodeAt(0);
      if (isUpper(c)) out += String.fromCharCode(mod(c - A + k, 26) + A);
      else if (isLower(c)) out += String.fromCharCode(mod(c - a + k, 26) + a);
      else out += ch;
    }
    return out;
  }

  const rot13 = text => caesar(text, 13);

  // A becomes Z, B becomes Y, and so on. Doing it twice gives the original back.
  function atbash(text) {
    let out = '';
    for (const ch of String(text)) {
      const c = ch.charCodeAt(0);
      if (isUpper(c)) out += String.fromCharCode(90 - (c - A));
      else if (isLower(c)) out += String.fromCharCode(122 - (c - a));
      else out += ch;
    }
    return out;
  }

  // Vigenère: each letter is shifted by the matching letter of the key (A=0 ... Z=25).
  // Only letters use up key letters, so spaces and punctuation don't move the key along.
  function vigenere(text, key, decrypt) {
    const shifts = String(key).toUpperCase().replace(/[^A-Z]/g, '').split('').map(c => c.charCodeAt(0) - A);
    if (!shifts.length) throw new Error('The key needs at least one letter (A to Z).');
    let i = 0, out = '';
    for (const ch of String(text)) {
      const c = ch.charCodeAt(0);
      if (isUpper(c) || isLower(c)) {
        const base = isUpper(c) ? A : a;
        const s = decrypt ? -shifts[i % shifts.length] : shifts[i % shifts.length];
        out += String.fromCharCode(mod(c - base + s, 26) + base);
        i++;
      } else out += ch;
    }
    return out;
  }

  // Text <-> UTF-8 bytes, so Bangla and emoji survive Base64, hex, binary and XOR.
  const toBytes = text => Array.from(new TextEncoder().encode(String(text)));
  function fromBytes(bytes) {
    try { return new TextDecoder('utf-8', { fatal: true }).decode(new Uint8Array(bytes)); }
    catch (e) { throw new Error('These bytes are not valid text. Check the input, or the key.'); }
  }

  const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
  function base64Encode(text) {
    const b = toBytes(text);
    let out = '';
    for (let i = 0; i < b.length; i += 3) {
      const n = (b[i] << 16) | ((b[i + 1] || 0) << 8) | (b[i + 2] || 0);
      out += B64[(n >> 18) & 63] + B64[(n >> 12) & 63];
      out += i + 1 < b.length ? B64[(n >> 6) & 63] : '=';
      out += i + 2 < b.length ? B64[n & 63] : '=';
    }
    return out;
  }
  function base64Decode(input) {
    const s = String(input).replace(/\s+/g, '').replace(/-/g, '+').replace(/_/g, '/').replace(/=+$/, '');
    if (/[^A-Za-z0-9+/]/.test(s)) throw new Error('Base64 uses only A to Z, a to z, 0 to 9, + and /, with = at the end.');
    if (s.length % 4 === 1) throw new Error('This Base64 is the wrong length. A character may be missing.');
    const bytes = [];
    let bits = 0, acc = 0;
    for (const ch of s) {
      acc = (acc << 6) | B64.indexOf(ch);
      bits += 6;
      if (bits >= 8) { bits -= 8; bytes.push((acc >> bits) & 255); }
    }
    return fromBytes(bytes);
  }

  const hexOfBytes = bytes => bytes.map(x => x.toString(16).padStart(2, '0')).join(' ');
  function bytesOfHex(input) {
    const s = String(input).replace(/0x/gi, '').replace(/[\s,:]+/g, '');
    if (/[^0-9a-f]/i.test(s)) throw new Error('Hex uses only 0 to 9 and a to f.');
    if (s.length % 2) throw new Error('Hex needs pairs of digits. One digit is left over.');
    const out = [];
    for (let i = 0; i < s.length; i += 2) out.push(parseInt(s.slice(i, i + 2), 16));
    return out;
  }
  const hexEncode = text => hexOfBytes(toBytes(text));
  const hexDecode = input => fromBytes(bytesOfHex(input));

  const binaryEncode = text => toBytes(text).map(x => x.toString(2).padStart(8, '0')).join(' ');
  function binaryDecode(input) {
    const s = String(input).replace(/[\s,]+/g, '');
    if (/[^01]/.test(s)) throw new Error('Binary uses only 0 and 1.');
    if (s.length % 8) throw new Error('Binary needs groups of 8 bits. Some bits are missing or extra.');
    const out = [];
    for (let i = 0; i < s.length; i += 8) out.push(parseInt(s.slice(i, i + 8), 2));
    return fromBytes(out);
  }

  // XOR every byte of the message with the key, repeating the key. The result is shown as hex.
  function xorBytes(bytes, keyBytes) {
    if (!keyBytes.length) throw new Error('The key needs at least one character.');
    return bytes.map((x, i) => x ^ keyBytes[i % keyBytes.length]);
  }
  const xorEncrypt = (text, key) => hexOfBytes(xorBytes(toBytes(text), toBytes(key)));
  const xorDecrypt = (hex, key) => fromBytes(xorBytes(bytesOfHex(hex), toBytes(key)));

  // How often each letter turns up in ordinary English text, in percent (A to Z).
  const ENGLISH = [8.17, 1.49, 2.78, 4.25, 12.70, 2.23, 2.02, 6.09, 6.97, 0.15, 0.77, 4.03, 2.41,
    6.75, 7.51, 1.93, 0.10, 5.99, 6.33, 9.06, 2.76, 0.98, 2.36, 0.15, 1.97, 0.07];

  function letterCounts(text) {
    const counts = new Array(26).fill(0);
    for (const ch of String(text).toUpperCase()) {
      const c = ch.charCodeAt(0);
      if (isUpper(c)) counts[c - A]++;
    }
    return counts;
  }

  // Lower score = looks more like English.
  function chiSquared(text) {
    const counts = letterCounts(text);
    const total = counts.reduce((s, n) => s + n, 0);
    if (!total) return Infinity;
    return counts.reduce((s, n, i) => {
      const expected = total * ENGLISH[i] / 100;
      return s + (n - expected) ** 2 / expected;
    }, 0);
  }

  // Try every Caesar shift and rank them, most English-looking first.
  // `shift` is the key that was used to encrypt; the text is decrypted with caesar(text, -shift).
  function caesarCrack(text) {
    const rows = [];
    for (let shift = 1; shift < 26; shift++) {
      const plain = caesar(text, -shift);
      rows.push({ shift, plain, score: chiSquared(plain) });
    }
    return rows.sort((x, y) => x.score - y.score || x.shift - y.shift);
  }

  // For puzzle answers: ignore case, spaces and punctuation.
  const normalize = s => String(s).toLowerCase().replace(/[^a-z0-9]/g, '');

  // Encode-then-decode round trips. Used by the page's self-check button and by the Node tests.
  function selfCheck() {
    const samples = ['Guard the gate', 'Hello, World! 123', 'zZ aA', '', 'প্রহরী keeps watch', 'Tabs\tand\nnew lines'];
    const pairs = [
      ['Caesar shift 3', s => caesar(s, 3), s => caesar(s, -3)],
      ['Caesar shift 25', s => caesar(s, 25), s => caesar(s, -25)],
      ['ROT13', rot13, rot13],
      ['Atbash', atbash, atbash],
      ['Vigenère', s => vigenere(s, 'PROHORI'), s => vigenere(s, 'PROHORI', true)],
      ['Base64', base64Encode, base64Decode],
      ['Hex', hexEncode, hexDecode],
      ['Binary', binaryEncode, binaryDecode],
      ['XOR', s => xorEncrypt(s, 'key'), s => xorDecrypt(s, 'key')],
    ];
    const results = [];
    for (const [name, enc, dec] of pairs) {
      let ok = true, detail = '';
      for (const s of samples) {
        try {
          const back = dec(enc(s));
          if (back !== s) { ok = false; detail = `"${s}" came back as "${back}"`; break; }
        } catch (e) { ok = false; detail = `"${s}": ${e.message}`; break; }
      }
      results.push({ name, ok, detail });
    }
    const known = [
      ['Caesar known answer', () => caesar('Guard the gate', 3) === 'Jxdug wkh jdwh'],
      ['Vigenère known answer', () => vigenere('ATTACKATDAWN', 'LEMON') === 'LXFOPVEFRNHR'],
      ['Base64 known answer', () => base64Encode('Man') === 'TWFu' && base64Encode('Ma') === 'TWE='],
      ['Crack finds the shift', () => caesarCrack(caesar('Every lock has a key, and every key has a story to tell', 11))[0].shift === 11],
    ];
    for (const [name, fn] of known) {
      let ok = false;
      try { ok = fn(); } catch (e) { ok = false; }
      results.push({ name, ok, detail: ok ? '' : 'did not match' });
    }
    return results;
  }

  const CipherBench = {
    caesar, rot13, atbash, vigenere,
    base64Encode, base64Decode, hexEncode, hexDecode, binaryEncode, binaryDecode,
    xorEncrypt, xorDecrypt, letterCounts, chiSquared, caesarCrack, normalize, selfCheck, ENGLISH,
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = CipherBench;
  else root.CipherBench = CipherBench;
})(typeof self !== 'undefined' ? self : this);
