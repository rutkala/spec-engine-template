## Goal
The command prints the real total of a basket, with the coupon TEN, and refuses wrong quantities.

## Requirements
- TRIAL-1

## Module
basket

## Files to change
- src/cli.mjs

## New files
- src/basket.mjs

## Read
- src/money.mjs

## Uses
- none

## Scenarios
- S-T-1-1 | Given items 1250 x 2 and 399 x 1 | When the command runs | Then it prints "items: 2" and "total: 28.99"
- S-T-1-2 | Given a sum of 100.00 or more and the coupon TEN | When the command runs | Then the total is 90% of the sum, and that total is rounded half up to a whole cent: 100.05 gives 90.05
- S-T-1-3 | Given a sum below 100.00 and the coupon TEN | When the command runs | Then nothing is taken off
- S-T-1-4 | Given a quantity that is zero, negative or not whole | When the command runs | Then it exits with code 2, prints "wrong quantity" on stderr and prints nothing on stdout

## Severity
none

## Blocked by
- none
