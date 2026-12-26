import { format } from './money.mjs';
import { calculateTotal } from './basket.mjs';

try {
  const basket = JSON.parse(process.argv[2] ?? '{"items":[]}');
  const total = calculateTotal(basket);
  console.log(`items: ${basket.items.length}`);
  console.log(`total: ${format(total)}`);
} catch (error) {
  process.stderr.write(error.message + '\n');
  process.exit(2);
}
