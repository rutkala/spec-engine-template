# Context of the product
A command-line basket calculator. Node 22, ES modules (`.mjs`), no packages.
Run it with `node src/cli.mjs '<basket as JSON>'`. A basket is `{"items":[{"price":1250,"quantity":2}],"coupon":"TEN"}`.
Prices are whole cents. `src/money.mjs` formats cents as text.

# Code rules
- Calculation lives in `src/basket.mjs`; `src/cli.mjs` only reads input, calls it and prints.
- No packages, no `any` workarounds, no commented-out code, no change outside the files of the ticket.
- Functions stay under 25 lines. Names say what they hold.
- Errors the user can cause are printed as one line on stderr, never as a stack trace.
