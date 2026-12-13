[![Quote Check by Webnomous. A free, offline service quote calculator.](preview.svg)](https://webnomous-covers.netlify.app/quote-check)

[Try it in your browser](https://webnomous-covers.netlify.app/quote-check) · [Download the offline kit](https://webnomous-covers.netlify.app/quote-check-kit.zip)

## Check a service quote before it goes to a client
 See exactly what a discount saves the buyer and how much gross profit you keep. Find the largest discount that clears your target without hitting a minimum charge. Free to use on your own projects.

## Why the last cent matters

Imagine a caterer charging $180 plus $32 for each of 65 guests, with a $2,000 minimum, a 5% service charge and $1,495 of direct costs. The target margin is 30%.

| Proposed discount | Client total | Gross profit | Hits target |
| --- | ---: | ---: | --- |
| 0% | $2,373.00 | $878.00 | Yes |
| 9.99% | $2,135.94 | $640.94 | Yes |
| 10% | $2,135.70 | $640.70 | No |
| 15% | $2,100.00 | $605.00 | No |

At 15%, the minimum cancels $79 of the promised discount. At 10%, a rounded display can show 30.00% while the total is two cents short. Quote Check compares the underlying amounts before rounding the displayed margin.

## Use it offline

Clone this repository or extract the kit and open **index.html** in a modern browser. Change the sample rates, adjust the discount, and open **See the math**. Use **Save quote** to keep a JSON copy. **Import rates** reads a saved quote or a Covers Studio v1 project. The saved file and printed report include private cost information. Keep both internal.

The tool uses USD, whole units and pre-tax prices. A retained service fee is part of revenue. Include direct costs, labor, delivery and applicable processing expenses. The result estimates gross margin on the listed costs. Check your actual payment terms before use.

## Use the agent skill or command line

The self-contained skill is in [skills/quote-check](skills/quote-check/SKILL.md). Inspect the scripts before copying that folder to your agent's skills directory. For command-line use, install Node.js 18 or later. There are no package dependencies.

```sh
node skills/quote-check/scripts/check.cjs sample.json
node test.cjs
```

Read [the input and output guide](skills/quote-check/SKILL.md) for custom scenarios, cost handling and Studio imports. The command returns money in cents. Client data stays local in the calculator and CLI. Your agent's own data handling depends on its settings.

## For client websites

[Try Covers Studio](https://webnomous-covers.netlify.app/studio-trial) to build a branded calculator that shows customers estimates with package options and deposits. [See the agency license](https://webnomous-covers.netlify.app/studio) for up to ten client businesses.

© 2026 Webnomous, LLC. Use and adapt Quote Check for your own personal and internal business projects. Retain attribution in copies. Webnomous retains ownership of the tool and its marks. No warranty. Included fonts have separate SIL Open Font License notices in the Fonts folder.
