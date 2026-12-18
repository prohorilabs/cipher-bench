# CIPHER BENCH

A cryptography workbench and cipher puzzles, from [Prohori Labs](https://prohorilabs.github.io/).
Encode, decode and break classic ciphers in your browser, and learn how each one works.

**Version 0.1 (stage 1).** Plain HTML, CSS and JavaScript. No build step, no server, no tracking:
everything runs in the browser and nothing you type is sent anywhere.

> CIPHER BENCH is for learning. Every cipher here was broken long ago. Don't use any of them to
> protect real data. Use modern, well-reviewed encryption through trusted software instead.

## What's in it

- **Bench**: encode and decode with Caesar, ROT13, Atbash, Vigenère and XOR, plus the Base64,
  hex and binary encodings. Each one comes with a short explanation and a strength rating.
  Text is handled as UTF-8, so Bangla and emoji work too.
- **Crack**: paste a Caesar ciphertext to see its letter frequencies next to normal English,
  and all 25 shifts ranked by how English each one looks (a chi-squared score).
- **Puzzles**: 8 levels, from a simple shift to a two-layer puzzle. Progress is saved in your
  browser (localStorage) only.
- **Self-check**: a button that encodes and decodes sample text with every cipher and checks the
  results against known published answers.

## Files

| File | What it does |
| --- | --- |
| `index.html` | The page |
| `style.css` | Colours, fonts and layout (follows light or dark mode) |
| `ciphers.js` | All the cipher and encoding functions, with no page code |
| `puzzles.js` | The puzzle levels (answers are stored as a short hash, not plain text) |
| `app.js` | The page logic |
| `tests/ciphers.test.js` | Tests for every cipher and puzzle |
| `favicon.svg` | The Prohori Labs icon |

## Run the tests

You need [Node.js](https://nodejs.org/) 18 or newer. Nothing to install.

```
node tests/ciphers.test.js
```

To add a puzzle, encrypt your answer in the bench, then print the hash of the answer with
`node tests/ciphers.test.js --hash "your answer"` and add a level to `puzzles.js`.

## Put it online with GitHub Pages

1. In the `prohorilabs` organization, create a public repository named `cipher-bench`.
2. Upload every file in this folder, keeping the `tests` folder.
3. In the repository, open **Settings**, then **Pages**. Set Source to **Deploy from a branch**,
   the branch to `main` and the folder to `/ (root)`, then **Save**.
4. After a minute or two it's live at `https://prohorilabs.github.io/cipher-bench/`.

## Planned for later stages

Step-by-step views of how each cipher transforms a letter, a Vigenère cracker (key length from
repeated patterns), more puzzle levels, and a look at how modern ciphers like AES differ.

## Report a problem

Found a bug or a security problem? Please email prohorilabs@gmail.com before sharing it publicly.

## License

MIT. See `LICENSE`.
