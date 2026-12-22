#!/bin/sh
# All development sets (tuned on). Every held-out set measured so far (heldout..heldout26) becomes development data once measured.
cd "$(dirname "$0")/.."
printf 'dev69     '; node eval/run_rules.mjs 2>/dev/null | head -1
for d in heldout heldout2 heldout3 heldout4 heldout5 heldout6 heldout7 heldout8 heldout9 heldout10 heldout11 heldout12 heldout13 heldout14 heldout15 heldout16 heldout17 heldout18 heldout19 heldout20 heldout21 heldout22 heldout23 heldout24 heldout25 heldout26 redteam_r2 redteam_r3 redteam_r4 redteam_r5; do
  [ -f eval/$d/cases.json ] && { printf '%-10s' "$d"; node eval/run_heldout.mjs eval/$d 2>/dev/null | head -1; }
done
