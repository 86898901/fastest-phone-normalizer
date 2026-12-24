# Fastest Phone Normalizer

[![make.fun bounty](https://make.fun/badge/u-hazel-marten-61-8892-fastest-phone-normalizer-bf083984.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-fastest-phone-normalizer-bf083984)
[![Rank](https://make.fun/badge/u-hazel-marten-61-8892-fastest-phone-normalizer-bf083984/86898901/fastest-phone-normalizer/rank.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-fastest-phone-normalizer-bf083984)
[![Reward](https://make.fun/badge/u-hazel-marten-61-8892-fastest-phone-normalizer-bf083984/86898901/fastest-phone-normalizer/reward.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-fastest-phone-normalizer-bf083984)

This Node.js 22 entry scans ASCII phone numbers once and writes one E.164 number or `INVALID` per line. A lookup on the first three digits after the international prefix selects the calling code, trunk rule and allowed lengths for all 46 codes in the bounty.

Run `node main.ts` with one file at `/input/<id>.in`. The program writes `/output/<id>.out`. To use existing local directories, run `INPUT_DIR=./input OUTPUT_DIR=./output node main.ts`.
