# Same 100 calls. Same 6,000 seconds. Two different bills.

A voice AI agency has a client with 100 minutes included. The call summary says 100 calls averaging one minute. Should the invoice include overage?

**It depends on which calls crossed a billing boundary.** Here are two example months with identical headline numbers. All calls were answered. Assume one allowance, no transfers, no minimum charge, no waivers and $0.20 per extra minute.

| Contract rule | 100 calls of 60s | 50 calls of 59s and 50 of 61s | Overage charge for the second month |
| --- | ---: | ---: | ---: |
| Sum seconds, round up once | 100 min | 100 min | $0 |
| Round each call up to 6s | 100 min | 105 min | $1 |
| Round each call up to 30s | 100 min | 125 min | $5 |
| Round each call up to a minute | 100 min | 150 min | $10 |

For whole-minute billing, the 59-second calls consume 50 minutes. The 61-second calls consume another 100. Subtract the 100 included minutes **once**, leaving 50 extra.

[Plivo documents a 60-second increment for Voice API calls](https://docs.plivo.com/docs/faq/billing-and-invoices/billing-concepts). [VoIP.ms documents 6-second increments and destination exceptions](https://wiki.voip.ms/w/index.php?stable=1&title=Calls_Cost). A vendor's rule affects what you pay. Your agreement with your client sets what you can bill.

## Try it in your browser

[Open the per-call check](https://www.vyldor.com/minutes?from=voicegithub#each-minute). Enter these two lines under **Call lengths**.

```text
50 × 59
50 × 61
```

Enter 100 minutes in the plan, 0 extra minutes billed and $0.20 per extra minute. Open **Compare other rounding**. With real data, only enter zero if you verified there was no overage line. If you already have the total rounded under your client's rules, choose **Already rounded**.

## If all you have is a total and a call count

With **positive whole-second durations**, whole-minute billing per call and the assumptions above, 100 calls totaling 6,000 seconds can use **100 to 198 billable minutes**. You can actually reach the upper end with 98 calls of 61 seconds and two of 11 seconds. The extra charge could be anywhere from $0 to $19.60 in $0.20 steps.

For `N` answered calls totaling `S` whole seconds, the lowest possible total is `max(N, ceil(S / 60))`. The highest is `N + floor((S - N) / 60)`. Each call needs one second to start its first minute. Each additional minute costs another 60 seconds. To reach the high end, leave one second on every call and put all remaining seconds on one call.

A value outside the range is worth investigating. A value inside it still needs evidence. This shortcut assumes no limit on call length and does not apply to fractional seconds or extra charges for separate call legs.

## Try it in an AI app

[Vyldor Voice setup and HTTP examples](https://www.vyldor.com/voice-tools) · [OpenAPI](https://www.vyldor.com/voice-openapi.json)

Use the remote MCP server `https://www.vyldor.com/voice/mcp` over Streamable HTTP. No key or account is required. Try this prompt.

> Use vyldor_compare_call_rounding once for 50 calls of 59 seconds and once for 50 calls of 61 seconds. Add the per-call results for each rule. For monthly rounding, pool the original seconds first. Show the difference in billable minutes.

Watch for a subtle error. Adding the two separately rounded monthly results gives **101**. For one shared month, 2,950 + 3,050 seconds is exactly **100** minutes.

## Does this match one of your invoices?

Try [one closed month](https://www.vyldor.com/minutes?from=voicegithub) and select **It matched**, **Different result** or **Missing a rule**. The browser check keeps figures on your device. The hosted API and MCP tools receive their inputs, so use only anonymous totals you are allowed to share.

If you run an agency, [tell us how you billed last month](mailto:hello@vyldor.com?subject=Voice%20billing%20feedback%20%28GitHub%29). Did someone enter extra minutes into Stripe by hand? How long did it take across all clients? What, if anything, would you pay monthly for an invoice line ready to review? Please leave out customer details, invoices, call logs and keys.
