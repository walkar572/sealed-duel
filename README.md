# Sealed Duel

Rock, paper, scissors against the computer, with any odd number of moves and a proof that the computer does not cheat.

**Play: https://walkar572.github.io/sealed-duel/**

## How it works

- **Rules.** The moves form a circle in the order set in Settings. Each move beats the half before it and loses to the half after it: with `Rock, Paper, Scissors`, Paper beats Rock. The whole rule is `outcome` in [src/game.ts](src/game.ts).
- **Settings.** Add, remove and rename moves, and drag them to change what beats what. The number of moves must be odd and at least 3. New moves get random names.
- **Fair play.** Before you choose, the computer picks a random move, generates a random 256-bit key and shows `HMAC-SHA256(key, move)`. After your move it shows the key.
- **Oracle.** The help bot answers questions such as "What beats Rock?" or "What is the best strategy?".

## Checking the HMAC

Note the HMAC before your move. After the round, open the CyberChef link in the game, or run:

```bash
printf '%s' 'Rock' | openssl dgst -sha256 -mac HMAC -macopt hexkey:<key>
```

The result must match the HMAC you noted. The key is hexadecimal: decode it to bytes, do not use it as text.

## Running

```bash
npm install
npm run dev
npm test
```

## Deploying

Every push to `main` is tested, built and published to GitHub Pages.

For Oracle answers from a language model, import the repository into Vercel and set the `ANTHROPIC_API_KEY` environment variable ([api/ask.ts](api/ask.ts)). Without the key, or on static hosting, the Oracle answers from the rules with simple built-in replies ([src/answers.ts](src/answers.ts)).

Built with React, TypeScript, Tailwind CSS and Vite.
