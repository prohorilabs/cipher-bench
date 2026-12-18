// CIPHER BENCH: puzzle levels.
// Answers are stored as a short hash, not as plain text, so they don't show up when someone reads the source.
// To add a level: encrypt your answer in the workbench, then put the hash of the answer here
// (run `node tests/ciphers.test.js --hash "your answer"` to print it).
(function (root) {
  'use strict';
  const PUZZLES = [
    {
      id: 'p1', title: 'Warm up',
      brief: 'A classic Caesar shift. Every letter was moved 3 places forward.',
      cipher: 'wkh jxdug qhyhu vohhsv',
      hint: 'Pick Caesar, choose Decode and set the shift to 3.',
      tool: 'caesar', hash: 'ba85da89',
    },
    {
      id: 'p2', title: 'Half the alphabet',
      brief: 'This one moved every letter 13 places. Doing the same thing again undoes it.',
      cipher: 'xrrc jngpu ng avtug',
      hint: 'ROT13 is its own opposite: encode and decode give the same result.',
      tool: 'rot13', hash: 'ee85f2c8',
    },
    {
      id: 'p3', title: 'Mirror writing',
      brief: 'A became Z, B became Y, and so on. There is no key at all.',
      cipher: 'ivzw rg rm gsv nriili',
      hint: 'This is Atbash, one of the oldest ciphers we know of.',
      tool: 'atbash', hash: 'fbb8dded',
    },
    {
      id: 'p4', title: 'Unknown shift',
      brief: 'Another Caesar shift, but nobody told you the number. Let the letters give it away.',
      cipher: 'pgpcj wznv sld l vpj lyo pgpcj vpj sld l dezcj hltetyr ez mp ezwo',
      hint: 'Open it in Crack. The shift list ranks all 25 shifts by how English each one looks.',
      tool: 'crack', hash: '1f84186c',
    },
    {
      id: 'p5', title: 'Not a secret',
      brief: 'These letters and numbers look scrambled, but no key was used.',
      cipher: 'YmFzZSBzaXh0eSBmb3VyIGlzIG5vdCBlbmNyeXB0aW9u',
      hint: 'A string of A–Z, a–z and 0–9 that is a multiple of 4 long is often Base64.',
      tool: 'base64', hash: '2f6e0cd9',
    },
    {
      id: 'p6', title: 'Pairs of digits',
      brief: 'Each pair stands for one byte of the message.',
      cipher: '74 68 65 20 6c 61 62 20 6f 70 65 6e 73 20 61 74 20 64 61 77 6e',
      hint: 'Only 0–9 and a–f appear. That is hexadecimal.',
      tool: 'hex', hash: 'f1bd716b',
    },
    {
      id: 'p7', title: 'The lab key',
      brief: 'A Vigenère cipher. The key is a word you have seen on this page.',
      cipher: 'iiizh ewiywuu rvs tvlqb mkvffhyqcx hdwtm',
      hint: 'The key is the lab\u2019s name without the word Labs.',
      tool: 'vigenere', hash: '37f6cca4',
    },
    {
      id: 'p8', title: 'Two layers',
      brief: 'The final level. One cipher was wrapped inside an encoding.',
      cipher: '01101100 01100010 01101000 00100000 01101110 01100101 01110010 00100000 01100001 01100010 01101010 00100000 01101110 00100000 01110000 01110110 01100011 01110101 01110010 01100101 00100000 01101111 01110010 01100001 01110000 01110101 00100000 01110100 01100101 01101110 01110001 01101000 01101110 01100111 01110010',
      hint: 'Decode the binary first. What comes out is still scrambled by half the alphabet.',
      tool: 'binary', hash: '572e7b2d',
    },
  ];

  // FNV-1a, a tiny non-cryptographic hash. Fine for hiding puzzle answers, useless for passwords.
  function hashAnswer(s) {
    let h = 0x811c9dc5;
    for (const ch of s) { h ^= ch.charCodeAt(0); h = Math.imul(h, 0x01000193) >>> 0; }
    return h.toString(16).padStart(8, '0');
  }

  const api = { PUZZLES, hashAnswer };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.CipherPuzzles = api;
})(typeof self !== 'undefined' ? self : this);
