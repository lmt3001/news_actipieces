# news

Activepieces "Code" step scripts that fetch prices/news from public sources and format
ready-to-send Telegram messages (HTML and plain text). Each file is meant to be pasted
into an Activepieces **Code** action; none of them are a standalone runnable app.

## Scripts

| File | Source | Output |
|---|---|---|
| `gia_crypto_activepieces.ts` (+ `.js` build) | freecryptoapi.com — BTC & BNB | price, 24h change, exchange |
| `gia_tieu_activepieces.ts` | giatieu.com (HTML scrape) | black pepper prices by province |
| `gia_vang_activepieces.ts` | vang.today API | gold prices (SJC, DOJI, PNJ, XAU/USD, ...) by type |
| `news_activepieces.ts` | newsdata.io — VnExpress | latest headlines |

Each script exports a single `code(inputs)` async function and returns an object with:
- `success` — whether the fetch/parse succeeded
- `html_message` / `plain_message` — formatted Telegram-ready text
- source-specific fields (e.g. `btc_price`, `sjc_buy`, `prices`, `articles`)

## Usage

1. Create a new **Code** step in an Activepieces flow.
2. Paste the contents of the desired `*_activepieces.ts` file into the code editor.
3. Wire the returned `html_message` (or `plain_message`) into a downstream step,
   e.g. a Telegram "Send Message" action with HTML parse mode.

## Notes

- `gia_crypto_activepieces.ts` and `news_activepieces.ts` contain hardcoded API keys.
  Treat them as secrets — rotate them and move to Activepieces connection/secret inputs
  before reusing this code elsewhere.
- `gia_crypto_activepieces.js` is a compiled/plain-JS copy of the `.ts` version for
  runtimes that don't transpile TypeScript.
