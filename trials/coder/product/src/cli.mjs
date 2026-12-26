import { format } from './money.mjs';

/** Usage: node src/cli.mjs '<basket as JSON>' */
const basket = JSON.parse(process.argv[2] ?? '{"items":[]}');
console.log(`items: ${basket.items.length}`);
console.log(`total: ${format(0)}`);
