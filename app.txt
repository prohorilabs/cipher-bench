// CIPHER BENCH: page logic (the bench, the cracker, the puzzles and the self-check).
{
  const C = window.CipherBench;
  const { PUZZLES, hashAnswer } = window.CipherPuzzles;
  const $ = id => document.getElementById(id);

  const TOOLS = [
    {
      id: 'caesar', name: 'Caesar', key: 'shift',
      enc: (t, s) => C.caesar(t, s.shift), dec: (t, s) => C.caesar(t, -s.shift),
      labels: { enc: ['Message', 'Encrypted'], dec: ['Ciphertext', 'Decrypted'] },
      learn: {
        how: 'Every letter moves a fixed number of places along the alphabet. With a shift of 3, A becomes D, B becomes E, and X wraps round to A. Decoding moves the letters back.',
        story: 'Julius Caesar is said to have used a shift of 3 for military messages about 2,000 years ago.',
        eg: 'GUARD → JXDUG (shift 3)',
        strength: ['Broken', 'There are only 25 possible shifts, so anyone can try them all in seconds. See Crack below.'],
      },
    },
    {
      id: 'rot13', name: 'ROT13', symmetric: true,
      enc: t => C.rot13(t), dec: t => C.rot13(t),
      labels: { enc: ['Message', 'ROT13'], dec: ['ROT13 text', 'Decoded'] },
      learn: {
        how: 'A Caesar shift of exactly 13. The alphabet has 26 letters, so shifting by 13 twice brings you back where you started: the same step both encodes and decodes.',
        story: 'Online forums used ROT13 to hide puzzle answers and film spoilers, so readers had to choose to read them.',
        eg: 'HELLO → URYYB',
        strength: ['None', 'It hides text from a quick glance. It was never meant to keep a secret.'],
      },
    },
    {
      id: 'atbash', name: 'Atbash', symmetric: true,
      enc: t => C.atbash(t), dec: t => C.atbash(t),
      labels: { enc: ['Message', 'Atbash'], dec: ['Atbash text', 'Decoded'] },
      learn: {
        how: 'The alphabet is flipped: A swaps with Z, B with Y, C with X, and so on. Doing it a second time gives the original back. There is no key.',
        story: 'Atbash comes from the Hebrew alphabet and appears in the Book of Jeremiah, making it one of the oldest known ciphers.',
        eg: 'HELLO → SVOOL',
        strength: ['None', 'With no key, knowing the method is enough to read every message.'],
      },
    },
    {
      id: 'vigenere', name: 'Vigenère', key: 'text', keyLabel: 'Key word (letters only)', defaultKey: 'LEMON',
      enc: (t, s) => C.vigenere(t, s.key), dec: (t, s) => C.vigenere(t, s.key, true),
      labels: { enc: ['Message', 'Encrypted'], dec: ['Ciphertext', 'Decrypted'] },
      learn: {
        how: 'A row of Caesar shifts. Each letter of the key word sets the shift for one letter of the message (A = 0, B = 1 … Z = 25), and the key repeats. Spaces and punctuation are left alone and don\u2019t use up key letters.',
        story: 'Giovan Battista Bellaso described it in 1553. It was called "the unbreakable cipher" for 300 years, until Friedrich Kasiski published a way to break it in 1863.',
        eg: 'ATTACK + key LEMON → LXFOPV',
        strength: ['Broken', 'Repeated patterns reveal the key length. After that, each column is just a Caesar cipher.'],
      },
    },
    {
      id: 'xor', name: 'XOR', key: 'text', keyLabel: 'Key (any text)', defaultKey: 'key',
      enc: (t, s) => C.xorEncrypt(t, s.key), dec: (t, s) => C.xorDecrypt(t, s.key),
      labels: { enc: ['Message', 'Encrypted bytes (hex)'], dec: ['Encrypted bytes (hex)', 'Decrypted'] },
      learn: {
        how: 'The message is turned into bytes, and each bit is flipped wherever the key has a 1 (exclusive OR). XOR with the same key again flips the bits back. The result is shown as hex, because the scrambled bytes are rarely readable text.',
        story: 'XOR is a building block inside real modern ciphers. With a truly random key as long as the message, used only once, it becomes the unbreakable one-time pad.',
        eg: '"hi" XOR "k" → 03 02',
        strength: ['Weak', 'A short key that repeats leaks patterns. Guess part of the message and you can work out the key.'],
      },
    },
    {
      id: 'base64', name: 'Base64', tag: 'encoding',
      enc: t => C.base64Encode(t), dec: t => C.base64Decode(t),
      labels: { enc: ['Text', 'Base64'], dec: ['Base64', 'Text'] },
      learn: {
        how: 'Every 3 bytes become 4 characters from a set of 64 safe ones (A–Z, a–z, 0–9, + and /). An = at the end fills a group that came up short.',
        story: 'Email and web pages were built for plain text. Base64 lets pictures, files and other bytes travel through them unharmed.',
        eg: 'Man → TWFu',
        strength: ['Not encryption', 'There is no key. Anyone can decode it, so it hides nothing.'],
      },
    },
    {
      id: 'hex', name: 'Hex', tag: 'encoding',
      enc: t => C.hexEncode(t), dec: t => C.hexDecode(t),
      labels: { enc: ['Text', 'Hex bytes'], dec: ['Hex bytes', 'Text'] },
      learn: {
        how: 'Each byte (a number from 0 to 255) is written as two hexadecimal digits, using 0–9 and then a–f for 10 to 15. Text is turned into bytes with UTF-8 first, so Bangla letters take 3 bytes each.',
        story: 'Programmers and security tools show raw data in hex because two digits fit one byte exactly.',
        eg: 'Hi → 48 69',
        strength: ['Not encryption', 'It\u2019s just another way of writing the same bytes.'],
      },
    },
    {
      id: 'binary', name: 'Binary', tag: 'encoding',
      enc: t => C.binaryEncode(t), dec: t => C.binaryDecode(t),
      labels: { enc: ['Text', 'Binary bytes'], dec: ['Binary bytes', 'Text'] },
      learn: {
        how: 'Each byte is written as 8 bits, 0s and 1s, the way a computer stores it. A is 65, which is 01000001.',
        story: 'Every file, picture and message on a computer is stored as bits like these.',
        eg: 'A → 01000001',
        strength: ['Not encryption', 'It\u2019s just another way of writing the same bytes.'],
      },
    },
  ];
  const toolById = id => TOOLS.find(t => t.id === id) || TOOLS[0];

  // ---------- saved state ----------
  const BENCH_KEY = 'cipherbench.bench.v1', PZ_KEY = 'cipherbench.puzzles.v1';
  const load = (k, fallback) => { try { return { ...fallback, ...JSON.parse(localStorage.getItem(k) || '{}') }; } catch (e) { return fallback; } };
  const store = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* storage blocked: the page still works */ } };

  const EXAMPLE_CRACK = C.caesar('Meet me by the old watchtower when the sun goes down', 7);
  const defaults = { tool: 'caesar', mode: 'enc', input: 'Guard the gate', shift: 3, keys: { vigenere: 'LEMON', xor: 'key' }, crack: EXAMPLE_CRACK };
  let state = load(BENCH_KEY, defaults);
  state.keys = { ...defaults.keys, ...state.keys };
  let pz = load(PZ_KEY, { solved: [], current: 'p1' });
  if (!Array.isArray(pz.solved)) pz.solved = [];

  const hot = window.claude && window.claude.hot;
  const save = () => { store(BENCH_KEY, state); store(PZ_KEY, pz); };
  if (hot && hot.snapshot) hot.snapshot(() => ({ state, pz }));

  // ---------- bench ----------
  $('tools').innerHTML = TOOLS.map(t =>
    `<button type="button" class="chip" data-tool="${t.id}" aria-pressed="false">${t.name}${t.tag ? `<small>${t.tag}</small>` : ''}</button>`
  ).join('');

  let lastOutput = '', lastOk = false;

  function renderBench() {
    const tool = toolById(state.tool);
    document.querySelectorAll('.chip').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.tool === tool.id)));
    $('modeEnc').setAttribute('aria-pressed', String(state.mode === 'enc'));
    $('modeDec').setAttribute('aria-pressed', String(state.mode === 'dec'));
    $('sameNote').hidden = !tool.symmetric;
    const [inL, outL] = tool.labels[state.mode];
    $('inLabel').textContent = inL;
    $('outLabel').textContent = outL;
    $('shiftWrap').hidden = tool.key !== 'shift';
    $('keyWrap').hidden = tool.key !== 'text';
    if (tool.key === 'text') {
      $('keyLabel').textContent = tool.keyLabel;
      if ($('key').value !== state.keys[tool.id]) $('key').value = state.keys[tool.id] ?? tool.defaultKey;
    }
    $('shift').value = state.shift;
    $('shiftv').textContent = state.shift;
    if ($('input').value !== state.input) $('input').value = state.input;

    let out = '', err = '';
    try {
      out = tool[state.mode](state.input, { shift: Number(state.shift), key: state.keys[tool.id] ?? '' });
    } catch (e) { err = e.message; }
    lastOutput = out; lastOk = !err && out !== '';
    $('output').textContent = out || (err ? '' : ' ');
    $('err').textContent = err;
    $('copy').disabled = $('swap').disabled = $('toCrack').disabled = !lastOk;

    const L = tool.learn;
    $('explain').innerHTML = `
      <h3>How ${tool.name} works</h3>
      <div><p>${L.how}</p><p class="eg">${L.eg}</p></div>
      <div><p>${L.story}</p></div>
      <p class="strength">Strength: <span>${L.strength[0]}.</span> ${L.strength[1]}</p>`;
    save();
  }

  $('tools').addEventListener('click', e => {
    const b = e.target.closest('.chip');
    if (b) { state.tool = b.dataset.tool; renderBench(); }
  });
  $('modeEnc').addEventListener('click', () => { state.mode = 'enc'; renderBench(); });
  $('modeDec').addEventListener('click', () => { state.mode = 'dec'; renderBench(); });
  $('input').addEventListener('input', e => { state.input = e.target.value; renderBench(); });
  $('key').addEventListener('input', e => { state.keys[state.tool] = e.target.value; renderBench(); });
  $('shift').addEventListener('input', e => { state.shift = Number(e.target.value); renderBench(); });
  const nudge = d => { state.shift = ((Number(state.shift) - 1 + d + 25) % 25) + 1; renderBench(); };
  $('shiftDown').addEventListener('click', () => nudge(-1));
  $('shiftUp').addEventListener('click', () => nudge(1));

  function flash(btn, text) {
    const old = btn.dataset.label || btn.textContent;
    btn.dataset.label = old;
    btn.textContent = text;
    clearTimeout(btn._t);
    btn._t = setTimeout(() => { btn.textContent = old; }, 1600);
  }
  $('copy').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(lastOutput); flash($('copy'), 'Copied'); }
    catch (e) {
      const r = document.createRange(); r.selectNodeContents($('output'));
      const sel = getSelection(); sel.removeAllRanges(); sel.addRange(r);
      flash($('copy'), 'Selected, copy it by hand');
    }
  });
  $('swap').addEventListener('click', () => {
    if (!lastOk) return;
    state.input = lastOutput;
    if (!toolById(state.tool).symmetric) state.mode = state.mode === 'enc' ? 'dec' : 'enc';
    renderBench();
    $('input').focus();
  });
  $('toCrack').addEventListener('click', () => {
    if (!lastOk) return;
    state.crack = lastOutput;
    $('crackIn').value = state.crack;
    renderCrack();
    $('crack').scrollIntoView({ block: 'start' });
  });

  // ---------- crack ----------
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

  function renderCrack() {
    const text = state.crack;
    const counts = C.letterCounts(text);
    const total = counts.reduce((s, n) => s + n, 0);
    const pct = counts.map(n => total ? n * 100 / total : 0);
    const top = Math.max(12.7, ...pct);
    $('freq').innerHTML = LETTERS.split('').map((L, i) =>
      `<div class="fr" title="${L}: ${pct[i].toFixed(1)}% in your text, ${C.ENGLISH[i]}% in English"><b>${L}</b>
        <div class="bars"><i style="width:${pct[i] / top * 100}%"></i><i class="e" style="width:${C.ENGLISH[i] / top * 100}%"></i></div>
        <span>${total ? pct[i].toFixed(1) + '%' : ''}</span></div>`
    ).join('');

    if (!total) { $('shifts').innerHTML = '<li class="empty">Paste some scrambled letters above to see every shift.</li>'; return; }
    const rows = C.caesarCrack(text);
    const short = total < 25;
    $('shifts').innerHTML = (short ? '<li class="empty">This text is short, so the best guess may be wrong. Read down the list.</li>' : '') +
      rows.map((r, i) => `<li class="${i === 0 ? 'best' : ''}"><span class="n">Shift ${r.shift}</span>
        <span class="t">${esc(r.plain.length > 160 ? r.plain.slice(0, 160) + '…' : r.plain)}</span>
        <button type="button" class="use" data-shift="${r.shift}" aria-label="Open shift ${r.shift} in the bench">Use</button></li>`).join('');
  }
  $('crackIn').value = state.crack;
  $('crackIn').addEventListener('input', e => { state.crack = e.target.value; renderCrack(); save(); });
  $('shifts').addEventListener('click', e => {
    const b = e.target.closest('.use');
    if (!b) return;
    Object.assign(state, { tool: 'caesar', mode: 'dec', shift: Number(b.dataset.shift), input: state.crack });
    renderBench();
    $('bench').scrollIntoView({ block: 'start' });
  });

  // ---------- puzzles ----------
  const solved = id => pz.solved.includes(id);
  const unlocked = i => i === 0 || solved(PUZZLES[i - 1].id);

  const currentIndex = () => {
    const i = PUZZLES.findIndex(p => p.id === pz.current);
    return i < 0 || !unlocked(i) ? 0 : i;
  };

  function renderPuzzles() {
    const idx = currentIndex();
    const p = PUZZLES[idx];
    const n = pz.solved.filter(id => PUZZLES.some(q => q.id === id)).length;
    $('progress').innerHTML = n === PUZZLES.length
      ? `<b>All ${n} solved.</b> You finished every level.`
      : `<b>${n} of ${PUZZLES.length}</b> solved`;
    $('levels').innerHTML = PUZZLES.map((q, i) =>
      `<button type="button" class="lv${solved(q.id) ? ' done' : ''}" data-id="${q.id}" ${unlocked(i) ? '' : 'disabled'}
        aria-current="${i === idx}" aria-label="Level ${i + 1}, ${q.title}${solved(q.id) ? ', solved' : unlocked(i) ? '' : ', locked'}">${i + 1}</button>`
    ).join('');
    $('pzNum').textContent = `Level ${idx + 1} of ${PUZZLES.length}${solved(p.id) ? ' · Solved' : ''}`;
    $('pzTitle').textContent = p.title;
    $('pzBrief').textContent = p.brief;
    $('pzCipher').textContent = p.cipher;
    $('pzHint').textContent = p.hint;
    $('pzHint').hidden = true;
    $('pzHintBtn').textContent = 'Show hint';
    $('pzAnswer').value = '';
    $('pzFeedback').textContent = '';
    $('pzFeedback').className = 'feedback';
  }

  $('levels').addEventListener('click', e => {
    const b = e.target.closest('.lv');
    if (b && !b.disabled) { pz.current = b.dataset.id; save(); renderPuzzles(); }
  });
  $('pzHintBtn').addEventListener('click', () => {
    const h = $('pzHint'); h.hidden = !h.hidden;
    $('pzHintBtn').textContent = h.hidden ? 'Show hint' : 'Hide hint';
  });
  $('pzOpen').addEventListener('click', () => {
    const p = PUZZLES[currentIndex()];
    if (p.tool === 'crack') {
      state.crack = p.cipher; $('crackIn').value = p.cipher; renderCrack(); save();
      $('crack').scrollIntoView({ block: 'start' });
    } else {
      Object.assign(state, { tool: p.tool, mode: 'dec', input: p.cipher });
      renderBench();
      $('bench').scrollIntoView({ block: 'start' });
    }
  });
  $('pzForm').addEventListener('submit', e => {
    e.preventDefault();
    const i = currentIndex();
    const p = PUZZLES[i];
    const guess = C.normalize($('pzAnswer').value);
    const fb = $('pzFeedback');
    if (!guess) { fb.textContent = 'Type what you think the message says.'; fb.className = 'feedback bad'; return; }
    if (hashAnswer(guess) === p.hash) {
      if (!solved(p.id)) pz.solved.push(p.id);
      save();
      renderPuzzles();
      const next = PUZZLES[i + 1];
      const fb2 = $('pzFeedback');
      fb2.className = 'feedback good';
      fb2.innerHTML = next
        ? `Correct. Level ${i + 2} is open. <button type="button" class="link" id="pzNext">Go to level ${i + 2}</button>`
        : 'Correct. That was the last level. Well done.';
      if (next) $('pzNext').addEventListener('click', () => { pz.current = next.id; save(); renderPuzzles(); $('pzTitle').scrollIntoView({ block: 'center' }); });
    } else {
      fb.textContent = 'Not quite. Check for a missing word, or try the hint.';
      fb.className = 'feedback bad';
    }
  });
  let resetArmed = false;
  $('pzReset').addEventListener('click', () => {
    if (!resetArmed) {
      resetArmed = true; $('pzReset').textContent = 'Tap again to clear all progress';
      setTimeout(() => { resetArmed = false; $('pzReset').textContent = 'Reset progress'; }, 4000);
      return;
    }
    resetArmed = false; $('pzReset').textContent = 'Reset progress';
    pz = { solved: [], current: 'p1' }; save(); renderPuzzles();
  });

  // ---------- self-check ----------
  $('runCheck').addEventListener('click', () => {
    const res = C.selfCheck();
    const ok = res.filter(r => r.ok).length;
    $('checks').innerHTML = `<li class="sum">${ok} of ${res.length} checks passed</li>` +
      res.map(r => `<li class="${r.ok ? '' : 'fail'}"><b>${r.ok ? 'Pass' : 'Fail'}</b><span>${esc(r.name)}${r.detail ? ': ' + esc(r.detail) : ''}</span></li>`).join('');
  });

  const start = data => {
    if (data && data.state) { state = { ...state, ...data.state }; pz = { ...pz, ...data.pz }; $('crackIn').value = state.crack; }
    renderBench(); renderCrack(); renderPuzzles();
  };
  if (hot && hot.ready) hot.ready(start); else start((hot && hot.data) || null);
}
