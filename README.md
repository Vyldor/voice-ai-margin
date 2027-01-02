# Voice AI margin calculator

[Open the free calculator](https://vyldor.github.io/voice-ai-margin/) · [Compare subscriptions with different AI usage](https://www.vyldor.com/sample?from=voicegithub)

If you sell a voice receptionist by the call but pay your vendors by the minute, a call count alone cannot show whether a customer covers the bill. Use one month for one customer at a time. Enter only totals. The calculator runs in the browser.

[Compare two fictional companies](https://vyldor.github.io/voice-ai-margin/#compare) · [Try a £49 monthly allowance](https://vyldor.github.io/voice-ai-margin/#uk) · [Download for offline use](https://github.com/Vyldor/voice-ai-margin/releases/download/v1.0.0/Vyldor-Voice-Margin.zip)

Already have total AI spend for a single customer? [Use the two-amount check](https://vyldor.github.io/voice-ai-margin/quick.html) to skip the call and rate breakdown.

**[Can 100 calls totaling 100 minutes produce a 150-minute bill?](https://github.com/Vyldor/voice-ai-margin/blob/main/VOICE-BILLING.md)** Try two months with identical totals in your browser or an MCP client. [Open the free per-call check](https://www.vyldor.com/minutes?from=voicegithub#each-minute).

## Does a minimum duration change the invoice?

[Run the four-call example](https://www.vyldor.com/minutes?from=voicegithub#calls-example) or [check your own answered calls](https://www.vyldor.com/minutes?from=voicegithub#calls). Use one pool and one billing period. Paste only durations in seconds, one per line. The calculation runs in your browser.

| Answered calls in seconds | Minimum per call | Adjusted seconds | Minutes rounded up at month end |
| --- | ---: | ---: | ---: |
| 1, 1, 1, 30 | 0 s | 33 | 1 |
| 1, 1, 1, 30 | 15 s | 75 | 2 |
| 61, 59 | 15 s | 120 | 2 |

Apply the minimum to each call, then add all adjusted durations, then round up once. A contract rounding each call up to whole minutes would bill three minutes for the last row. [Compare billing rules](https://www.vyldor.com/voice-ai-billing) before acting on a difference.

## Example for an AI receptionist

Suppose a customer pays $49 a month for up to 100 calls. Assume a combined cost of $0.10 per billed minute and zero other expenses. The following figures are simulated.

| Average billed time | Calls | Monthly minutes | Voice cost | Left after voice costs |
|---|---:|---:|---:|---:|
| 2 minutes | 100 | 200 | $20 | $29 |
| 8 minutes | 100 | 800 | $80 | −$31 |

The break-even average is **4.90 minutes per call** at 100 calls. To keep 30% of the payment after voice costs, the usage budget is $34.30, or **3.43 minutes** on average. At eight minutes, the minimum price for a 30% margin would be $114.29 at unchanged usage.

## Check a real plan

1. Choose a closed billing month. Divide total billed minutes by the number of calls. If the provider rounds each call up, use the resulting billed minutes.
2. Add up the variable costs you actually pay for telephony, speech recognition, the language model and voice generation. Divide by billed minutes. Count each cost once.
3. Enter monthly revenue after refunds, other direct costs allocated to that customer, and the margin you want. The result excludes every expense you leave out.
4. Check the busiest account and a typical account separately. A difference between the two can guide a discussion about included minutes or price tiers.

For a flat fee P, fixed monthly cost F, call count N and rate R, the break-even duration is (P − F) / (N × R). Replace P with P × (1 − target margin) for a margin target. A negative budget means fixed costs already exceed the allowance. Dollar costs round up to cents and time ceilings round down to hundredths of a minute.

For prepaid accounts with several subscriptions, [Vyldor’s local check](https://www.vyldor.com/check?from=voicegithub) compares payments with costs per customer in your browser. [How to set an AI budget](https://www.vyldor.com/customer-spend-limit?from=voicegithub) covers the tradeoff between limits and customer experience.

## Run locally

Download the source archive, extract it, and open index.html with calc.js and view.js alongside it. Run `node test.cjs` to check the examples and 10,000 budget and price combinations. No npm install is required.

To suggest an improvement, open a GitHub issue with fictional values. Keep customer names, phone numbers, transcripts and keys private.

Made by [Vyldor](https://www.vyldor.com/?from=voicegithub). MIT license.

## Compare firms in one paste

Choose USD, GBP, EUR or CZK as the display currency. Use the same currency across all fields. The selector only changes the symbol. In the account comparison, paste two spreadsheet columns, calls and billed minutes, without names. The calculator sorts accounts by the amount left and shows the original row numbers. It uses the same fixed costs, subscription and per-minute rate for every row. Compare one plan at a time.

## Testing a monthly plan with Vyldor

For an AI receptionist, pick one recent billing month, use a single plan, and run the two-column comparison locally. If you have a question about a plan, [ask about a voice pilot](mailto:hello@vyldor.com?subject=Voice%20pilot%20request%20%28GitHub%29) with a fictional example. Mention whether you are considering a duration allowance, new pricing, or a usage alert.

[Vyldor's interactive customer example](https://www.vyldor.com/sample?from=voicegithub) is available without a login. You can switch between changing the price for everyone and charging for excess usage. Please keep private customer data out of public issues.

[Check AI spend after refunds](https://vyldor.github.io/voice-ai-margin/access.html) · [Local read-only monitor](ACCESS.md)

[Reconcile extra voice minutes with an invoice](https://vyldor.github.io/voice-ai-margin/recovery.html) · [Connect Vapi US and Stripe in Vyldor](https://www.vyldor.com/app/recovery)

### Can a smaller difference in minutes cost more?

[Check a euro invoice](https://vyldor.github.io/voice-ai-margin/recovery.html?from=voicegithub#eur) with a fixed price per extra minute. In euro mode, enter `0,25 €`, `€0.25` or `0,25` for 25 cents. The default US mode expects `25` for 25 US cents. Changing units clears the rate. No exchange rate is applied.

Compare one fixed-rate overage line from a closed month. At one US cent per minute, with half cents rounded up, these quantities produce different results.

| Minutes owed | Minutes invoiced | Expected | At invoiced quantity | Difference |
| ---: | ---: | ---: | ---: | ---: |
| 0.50 | 0.49 | $0.01 | $0.00 | $0.01 short |
| 1.00 | 0.50 | $0.01 | $0.01 | $0.00 |
| 0.49 | 0.50 | $0.00 | $0.01 | $0.01 excess |

Round each subtotal before comparing them. Confirm the calculated price against the actual invoice line. Separate charges, adjustments, taxes and deferred usage can change what is due. Run `node recovery.test.cjs` to reproduce the examples and 10,000 checks.

To try it privately, [open the calculator](https://vyldor.github.io/voice-ai-margin/recovery.html?from=voicegithub) and use only totals for one billing period. The optional feedback links open an email draft without your figures. A match, a difference, or the one missing billing rule is useful.
