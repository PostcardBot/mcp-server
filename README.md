# @postcardbot/mcp-server

Preview, order and track physical photo postcards with an MCP client.
The [npm package](https://www.npmjs.com/package/@postcardbot/mcp-server)
provides 12 local tools. Custom fronts and backs are included at your normal
card rate, with no subscription, design fee or Postcard.bot logo.

**At $500 in lifetime paid top-ups, US 4×6 cards cost $1.00 and 6×9 cards cost $1.25.**
Printing and postage are included. [See all rates](#pricing).

## Connect with npm

Install Node.js 20 or newer, then create a [Postcard.bot API key](https://postcard.bot/account?tab=api-keys).
Set `POSTCARDBOT_API_KEY` in the MCP client's private environment. Keep the key
out of prompts and source control.

```sh
npx -y @postcardbot/mcp-server@latest
```

The server communicates over stdio. To pin this release, use
`npx -y @postcardbot/mcp-server@1.5.1`. Restart your client after changing
the configuration. For clients that use `mcpServers`, the following example
assumes the key is available to the child process. If your client isolates
its environment, supply `POSTCARDBOT_API_KEY` through its private settings.

```json
{
  "mcpServers": {
    "postcardbot": {
      "command": "npx",
      "args": ["-y", "@postcardbot/mcp-server@latest"]
    }
  }
}
```

For Claude Code, run this from an environment that provides your API key.

```sh
claude mcp add --transport stdio postcardbot -- npx -y @postcardbot/mcp-server@latest
```

Start with a free check.

> Check my balance and current rates, then preview a postcard using my photo,
> message and addresses. Show the price and any print warnings. Wait for my
> approval before sending.

The optional `POSTCARDBOT_API_URL` overrides the API origin and defaults to
`https://postcard.bot`. Use only a trusted server. The override does not
enable a sandbox.

## Pricing

Prices are in USD per card and include printing and postage. Previewing
is free. Local and API orders draw from [prepaid balance](https://postcard.bot/buy-credits).
Lifetime paid top-ups determine your tier, even after you spend the balance.

| Lifetime paid top-ups | US 4×6 | US 6×9 | International |
| --- | ---: | ---: | ---: |
| Standard rate | $2.99 | $2.99 | $2.99 |
| $5+ | $1.99 | $2.24 | $2.79 |
| $50+ | $1.49 | $1.74 | $2.49 |
| $200+ | $1.29 | $1.54 | $2.29 |
| $500+ | $1.00 | $1.25 | $2.29 |

**Large 6×9 is for US delivery only.** It adds $0.25 to the discounted US
rate for each card. A $500 prepaid balance at the highest public tier covers
500 Classic cards or 400 Large cards, including custom artwork. The sender
can be outside the US.

The minimum top-up is $5. Check [public rates](https://postcard.bot/api/v1/pricing)
with `get_pricing` and your actual rate with `check_balance`. Existing agreements
and protected rates still apply. A top-up can change the price, so refresh the
proof before approving an order.

## Choose a size

Version 1.5.0 and later support the optional top-level `size` field on
`preview_postcard`, `send_postcard` (local), `bulk_send` and
`create_design_proof`. Omit the field for the standard format or pass
`"size": "4x6"`. Use `"size": "6x9"` only when the sender asks for Large.
Every recipient in a Large batch must be in the US.

- Preview the selected size for free. Confirm the size, design, recipients
  and total before ordering. Hosted receipt lookups and custom approvals
  use the saved proof, so changing the size requires a new proof.
- Check `current_pricing.usa_6x9` in the REST balance response or the 6×9
  line in `check_balance`. The quoted price already includes the upgrade.
- A Large order requires enough prepaid dollars for the full total. If
  funds are insufficient, add balance and confirm a new quote. The service
  does not switch to a credit, a payment card or the smaller format.
- The [web editor](https://postcard.bot/send) keeps both US retail sizes
  at $2.99. International cards use the standard format.

## Hosted MCP

Connect to `https://postcard.bot/api/mcp` with Streamable HTTP and OAuth.
Hosted MCP offers nine tools. Webhook management is available through the
local server and REST.

- For standard cards and batches, open the returned `approval_url`. The
  account owner reviews the artwork, recipients and total on Postcard.bot.
  Their approval places the order. Use the original proof or batch request to
  retrieve the receipt. Never place a second order through another channel.
- For custom designs, the default `mcp:tools` scope allows creating and
  reading proofs. To order, reconnect with `mcp:tools mcp:design_orders`
  and select **Allow paid custom postcard orders**. Review the exact proof
  and price with the sender before using `send_approved_design`.
- The local npm server uses an API key and can place paid orders directly.
  Ask for explicit approval before each purchase.

## Local tools

| Tool | What it does |
| --- | --- |
| `get_pricing` | Read public prices and prepaid tiers. |
| `check_balance` | Read your balance, account rates and any protection expiry. |
| `preview_postcard` | Check an image, message, price and warnings for free. |
| `send_postcard` | Place one paid standard postcard order. |
| `bulk_send` | Reserve the total and queue 1–5,000 cards with a shared design. |
| `check_status` | Look up a postcard or bulk job by ID. |
| `create_design_proof` | Prepare both sides and a 24-hour quote for one recipient. |
| `get_design_proof` | Retrieve the saved proof and any accepted order. |
| `send_approved_design` | Charge prepaid balance once for the approved design. |
| `list_webhooks` | List registered webhook endpoints. |
| `create_webhook` | Register an HTTPS endpoint and receive its signing secret once. |
| `delete_webhook` | Remove the specified endpoint. |

### Standard cards and batches

For a single card, supply `to`, `from`, `message` (up to 350 characters) and
a direct public HTTPS `image_url`. Each address needs `name`, `address_line1`
and `city`. Use two-letter country codes and include the state and ZIP for US
addresses. Choose `image_fit_mode` of `cover` or `contain` and a `back_template`
of `classic` or `heritage`. Review any cropping or resolution warnings.

For batches, use `recipients` in place of `to`. In the message,
`{{name}}` expands to each recipient's first name. Confirm the list, sample
and total before submitting. Use the returned `bulk_id` as the
`postcard_id` argument to `check_status`.

A timeout can happen after a purchase. Check for an existing order before
retrying. A card marked `pending_review` is paid and waiting for review.
`sent` means the printer accepted it. Check delivery status separately.
For failed or cancelled orders, inspect the reason and refund fields.

## Custom designs

Use `create_design_proof` with both addresses and your artwork. Replace the
sample URLs and addresses before use.

```json
{
  "from": { "name": "Example Studio", "address_line1": "1 Example St", "city": "Oakland", "state": "CA", "zip": "94610", "country": "US" },
  "to": { "name": "Alex Example", "address_line1": "2 Example Rd", "city": "Boston", "state": "MA", "zip": "02110", "country": "US" },
  "size": "6x9",
  "front": { "layout": "full_bleed", "image_urls": ["https://example.com/front.jpg"] },
  "back": { "template": "custom", "artwork_url": "https://example.com/back.png" },
  "brand": { "name": "Example Studio" }
}
```

- Choose `full_bleed`, `bordered` or `collage` for the front. Collages take two to four images.
- Choose `minimal`, `heritage`, `business` or `custom` for the back. Use
  `qr_url` with Business. Include the message in the artwork for a custom back.
- Pass `brand` with just a name to omit a saved logo. For a template, add
  `brand.logoUrl` to use your own logo. Omitting `brand` uses the saved profile
  or sender name.
- Use direct HTTPS links to JPEG, PNG or WebP files. Respect the mailing
  areas shown in the [US 4×6 guide, 1875 × 1275 px](https://postcard.bot/api/v1/designs/guides/us),
  [US 6×9 guide, 2775 × 1875 px](https://postcard.bot/api/v1/designs/guides/us?size=6x9)
  or the [international guide, 1795 × 1287 px](https://postcard.bot/api/v1/designs/guides/international).

Show the sender both images, the mailing details, price and any warnings.
Keep proof links private. Only after explicit approval call
`send_approved_design` with the exact `design_id`, `proof_hash` and
`approved: true`. A changed design or price needs a new proof. Custom
orders go to manual review before printing. After a timeout, retrieve the
design first. Retrying the same approved ID and hash returns its existing
receipt without another debit.

## Webhooks

Register an HTTPS URL with `create_webhook`. Subscribe to `postcard.sent`
and `postcard.failed` for print outcomes. Use `check_status` for delivery
progress. Store the returned signing secret privately.

Verify the raw request body against `X-PostcardBot-Signature`. The format is
`t=UNIX_SECONDS,v1=BASE64_HMAC_SHA256`. Sign `timestamp.rawBody` with the
issued secret and preserve Base64 padding. The envelope contains `event`,
`timestamp` and `data`. Handle duplicate deliveries safely.

## Development

```sh
npm ci
npm test
npm pack --dry-run
```

Tests exercise the compiled server against a loopback API. They require no
production credentials, payments or physical mail.

[Developer guide](https://postcard.bot/developers) · [OpenAPI](https://postcard.bot/api/v1/openapi) · [Examples](https://github.com/PostcardBot/postcard-examples) · [Design workspace](https://postcard.bot/business/white-label) · [Source and issues](https://github.com/PostcardBot/mcp-server) · [Mailing terms](https://postcard.bot/terms)

MIT license.
