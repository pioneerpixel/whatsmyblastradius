# Products

The plan: which products the site covers or will cover, why each one is on the list, and in which order they are built. Checked on 25 December 2026.
No second person or model has reviewed the list yet.

- **649 products from 570 vendors, in 38 categories and seven groups.** They are for anyone with accounts worth protecting: a shop owner
  or an office manager as much as a developer.
- **476 can be built**, in 60 batches of eight. 32 of them are marked "open files": the vendor's terms keep us away from its docs, so the
  page is built only from files that the vendor publishes under an open license.
- **173 can't be covered for now.** The vendor's terms forbid using its docs (82), or we could not tell what the terms allow (91), and we found
  no open files that say enough.

[SOURCES.md](SOURCES.md) gives the terms of every product (section 8) and the open files (section 9).

The site itself shows a product only once it is covered. This list says for every other one whether it waits for its batch or can't be covered, and why.

## 1. The rule

A product is on the list if it passes both tests.

**Test 1: it holds access worth limiting.** It has something that gives access and can be narrowed: roles, tokens or keys with chosen rights,
app permissions, or sign-in rules. We check this in the vendor's docs. Where the terms keep us away from the docs, we go by what the product
plainly has, such as staff logins or keys.

**Test 2: it is widely used.** It reaches at least one "counts from" number in this table.

| Signal | What it measures | Counts from | Strong from |
| --- | --- | --- | --- |
| C, company domains | How many of the 100,000 best-ranked domains name this product in their public DNS records, because a company proved its domain to it or lets it send mail | 100 domains | 1,000 domains |
| G, sign-in galleries | It is in both of the big lists of business apps that a company can connect to its own sign-in: [Microsoft Entra's tutorials](https://github.com/MicrosoftDocs/entra-docs/tree/main/docs/identity/saas-apps) and [Google Workspace's app catalog](https://support.google.com/a/table/9217027) | On both | Never |
| A, Android installs | Installs that Google Play shows for its own app. Checked only for products used mainly outside software development | 1 million | 10 million |
| W, website | The rank of the product's own domain in the [Majestic Million](https://majestic.com/reports/majestic-million). A domain shared by many products, such as microsoft.com, doesn't count | Top 15,000 | Top 2,500 |
| S, survey | How many developers said they work with it, in the [Stack Overflow Developer Survey 2026](https://survey.stackoverflow.co/2026/technology) | 200 people | 600 people |
| T, token list | GitHub looks for this vendor's leaked keys: it is on GitHub's [secret scanning list](https://raw.githubusercontent.com/github/docs/main/src/secret-scanning/data/pattern-docs/fpt/public-docs.yml) | On the list | Never |
| D, downloads | Its main code library, the vendor's own or the best-known one. npm and PyPI: last month. Terraform: all time | 1 million (npm, PyPI) or 10 million (Terraform) | 10 million or 50 million |
| B, Homebrew | Installs in the last 365 days on [Homebrew](https://formulae.brew.sh/analytics/), a common installer for Mac and Linux. Includes updates and reinstalls | 10,000 | 100,000 |
| R, registrar | .com names it manages, in [ICANN's monthly report](https://www.icann.org/sites/default/files/mrr/com/com-transactions-202608-en.csv) for August 2026 | 1.5 million | 10 million |
| N, named | Other vendors' setup pages list it as a supported sign-in or device tool | | Two vendors |

There is one exception, marked **P**: the platform owner's own tool, when it comes with the system or is the only official way to manage it or
publish to it. Examples are Safari, Microsoft Intune and Google Play Console.

**Well supported or not.** 491 products have two signals, one strong signal or the exception. The other 158 have exactly one signal that isn't strong.
They are on the list too, but are built last.

What the rule can't show:

- C, G and A bring in tools that businesses use. The other signals favor tools for developers.
- C misses products that never ask for a DNS record. That is common for payroll, accounting and banking.
- A counts phones, not companies. The app of a bank, a shop or a social network is mostly on its customers' phones.
- Products used mostly outside English-speaking countries, or only by very large companies, can be missed.
- The limits (100 domains, 200 people, top 15,000 and so on) are our choice.

## 2. How to check or add a product

1. Find its numbers at the sources in the table.
   - Downloads: `https://api.npmjs.org/downloads/point/last-month/<package>`, `https://pypistats.org/api/packages/<package>/recent` and
     `https://registry.terraform.io/v2/providers?filter[namespace]=<owner>`.
   - Company domains: take the first 100,000 domains of the Majestic Million, ask DNS for the TXT records of each, and count the domains that
     carry the product's marker. Section 8 lists the markers. On 25 December 2026, 84,720 of them answered with TXT records.
   - Android installs: the number on the app's Google Play page in the United States.
2. Apply the two tests.
3. Find its docs page on roles or keys, and the terms that cover that page. Put it in a class as
   [SOURCES.md, section 8](SOURCES.md) describes. In class C or U, look for open files as section 9 describes.
4. Add it to the last batch. Don't renumber the others.

This list started from 779 candidates. A product that appears nowhere on this page was not checked, so it can still be proposed.
Check the numbers again once a year.

## 3. The list

The middle column shows only signals that count. **Bold** means strong. Numbers are domains (C), installs (A, B), rank (W), people (S)
and downloads (D, with the package name). K is thousand, M is million, B after a number is billion.

"Batch 11, open files" means built from open files only. "Can't" means that it can't be covered for now.

### Everyday work (105)

#### Email, files and office suites (14)

| Product | Why it counts | When |
| --- | --- | --- |
| Google Workspace | **S 3,755** · T · **D npm `googleapis` 58M, PyPI `google-api-python-client` 128M, Terraform `hashicorp/googleworkspace` 23M** · B `google-drive` 54K · **C 19,680** · **A 10B** | Batch 1, covered |
| Microsoft 365 (with Teams, SharePoint and OneDrive) | **S 2,927** · T · **D npm `@microsoft/microsoft-graph-client` 16M, PyPI `msgraph-sdk` 7.7M** · B `microsoft-teams` 53K · **W 67** · **C 38,123** · **A 500M** | Batch 2, covered |
| Dropbox | T · D npm `dropbox` 1.9M, PyPI `dropbox` 2.4M · B `dropbox` 27K · **W 95** · **C 1,113** · G · **A 1.0B** | Batch 4 |
| Box | D npm `box-node-sdk` 1.0M, PyPI `boxsdk` 3.0M · **W 560** · **C 1,022** · G · **A 10M** | Batch 9 |
| Google Account and Gmail (personal) | **W 73** · **A 10B** | Batch 11 |
| Zoho | **W 638** · **C 2,315** · G · A 5.0M | Batch 11 |
| Microsoft account and Outlook.com (personal) | **W 77** · **A 1.0B** | Batch 12 |
| Proton | **W 1,508** · C 463 · **A 10M** | Batch 17 |
| Foxit | W 4,690 · C 420 | Batch 27 |
| Nextcloud | B `nextcloud` 12K · **W 1,603** | Batch 30 |
| Fastmail | W 11,709 · C 389 | Batch 33 |
| Egnyte | W 13,428 · G | Batch 35 |
| Apple Account and iCloud | **W 1,317** | Can't: terms forbid it |
| Yahoo Mail | **W 51** · **C 1,636** · **A 100M** | Can't: terms forbid it |

#### Chat and meetings (10)

| Product | Why it counts | When |
| --- | --- | --- |
| Slack | **S 1,250** · T · **D npm `@slack/web-api` 90M, PyPI `slack-sdk` 97M** · **B `slack` 106K** · **W 470** · **C 1,968** · G · **A 50M** | Batch 2, covered |
| Discord | **S 3,591** · T · **D npm `discord.js` 10M, PyPI `discord.py` 6.3M** · **B `discord` 158K** · **W 93** · **A 500M** | Batch 3, covered |
| Zoom | B `zoom` 73K · **W 82** · **C 5,048** · G · **A 1.0B** | Batch 3, covered |
| Telegram | T · D npm `telegraf` 1.3M, PyPI `python-telegram-bot` 6.7M · B `telegram` 68K · **W 233** · **A 1.0B** | Batch 6 |
| WhatsApp Business | **B `whatsapp` 107K** · **W 23** · **A 1.0B** | Batch 7 |
| Webex | **W 832** · **C 4,274** · G · **A 10M** | Batch 9 |
| Lark (Feishu) | T · D npm `@larksuiteoapi/node-sdk` 3.5M, PyPI `lark-oapi` 2.6M · **W 1,554** · C 198 · A 1.0M | Batch 15 |
| Element and Matrix | D npm `matrix-js-sdk` 2.2M · **W 2,476** | Batch 29 |
| Mattermost | W 7,748 · A 1.0M | Batch 37 |
| Rocket.Chat | W 13,174 · A 1.0M | Batch 38 |

#### Business phone systems (3)

| Product | Why it counts | When |
| --- | --- | --- |
| Dialpad | W 12,405 · G | Batch 35 |
| Genesys Cloud | W 13,327 | Batch 55 |
| RingCentral | W 5,555 · G · A 1.0M | Can't: terms unclear |

#### Documents, design and forms (34)

| Product | Why it counts | When |
| --- | --- | --- |
| Adobe (Creative Cloud and Acrobat) | T · **W 37** · **C 8,064** · G · **A 500M** | Batch 3, covered |
| Canva | T · **W 168** · **C 2,348** · G · **A 500M** | Batch 5 |
| Confluence | **S 5,048** · T · D PyPI `atlassian-python-api` 8.1M · G | Batch 5 |
| Figma | T · D npm `@figma/code-connect` 9.7M · B `figma` 57K · **W 737** · **C 1,892** · G | Batch 6 |
| Docusign | D npm `docusign-esign` 2.2M, PyPI `docusign-esign` 1.3M · W 4,040 · **C 6,003** · G · **A 10M** | Batch 10 |
| Miro | **W 1,484** · **C 3,710** · G · A 5.0M | Batch 11 |
| Airtable | T · D npm `airtable` 2.3M, PyPI `pyairtable` 3.2M · **W 1,046** · **C 1,330** · A 1.0M | Batch 12 |
| Evernote | **W 919** · G · **A 100M** | Batch 14 |
| SurveyMonkey | **W 256** · G · A 5.0M | Batch 14 |
| Typeform | T · **W 392** | Batch 18 |
| Calendly | **W 147** · A 1.0M | Batch 20 |
| Grammarly | **W 1,154** · **A 50M** | Batch 20 |
| Loom | **W 1,983** · C 217 · A 1.0M | Batch 27 |
| Prezi | **W 942** | Batch 29 |
| Otter.ai | W 3,921 · A 5.0M | Batch 32 |
| DokuWiki | S 307 · **W 2,376** | Batch 40, open files |
| ReadMe | T · D npm `rdme` 1.6M | Batch 43 |
| GitBook | W 2,619 | Batch 46 |
| Sketch | W 6,615 | Batch 52 |
| Coda | W 11,310 | Batch 54 |
| Crowdin | W 11,758 | Batch 55 |
| PandaDoc | W 13,335 | Batch 55 |
| Lokalise | D npm `@lokalise/node-api` 1.7M | Batch 57 |
| Fireflies.ai | W 7,784 · C 189 | Can't: terms unclear |
| Formstack (now Intellistack) | **W 2,480** · C 100 | Can't: terms unclear |
| Jotform | **W 235** · A 1.0M | Can't: terms forbid it |
| Lucid (Lucidchart) | W 5,627 · C 181 · G | Can't: terms unclear |
| Notion | **S 1,700** · T · **D npm `@notionhq/client` 14M, PyPI `notion-client` 4.4M** · B `notion` 86K · **W 808** · **C 1,287** · G · **A 10M** | Can't: terms unclear |
| Obsidian | S 252 · **B `obsidian` 264K** · W 3,111 | Can't: terms forbid it |
| ShareFile | W 7,902 · G | Can't: terms forbid it |
| SignNow | A 5.0M | Can't: terms forbid it |
| Stack Internal (Stack Overflow for Teams) | **S 644** · W 4,523 | Can't: terms unclear |
| Vimeo | D npm `@vimeo/player` 9.9M · **W 26** · **A 10M** | Can't: terms forbid it |
| Wistia | **W 1,650** | Can't: terms unclear |

#### Issue, project and time tracking (13)

| Product | Why it counts | When |
| --- | --- | --- |
| Jira | T · **D npm `jira.js` 4.5M, PyPI `jira` 16M** · **C 12,336** · G | Batch 4 |
| Asana | T · D npm `asana` 3.4M, PyPI `asana` 2.0M · **W 1,099** · G · A 5.0M | Batch 13 |
| Linear | T · **D npm `@linear/sdk` 22M** · B `linear` 13K · W 9,357 · C 405 | Batch 13 |
| monday.com | **W 1,288** · C 368 · G · A 5.0M | Batch 14 |
| Trello | **W 667** · **A 10M** | Batch 21 |
| Wrike | W 5,870 · C 513 · G · A 1.0M | Batch 21 |
| Todoist | W 3,333 · **A 50M** | Batch 23 |
| Basecamp | W 2,988 · A 1.0M | Batch 35 |
| Toggl Track | W 5,421 · A 1.0M | Batch 37 |
| Redmine | W 4,760 | Batch 51, open files |
| ClickUp | **W 2,180** · A 1.0M | Can't: terms forbid it |
| Clockify | W 14,366 · A 1.0M | Can't: terms forbid it |
| Smartsheet | D PyPI `smartsheet-python-sdk` 1.4M · **W 2,423** · **C 2,288** · G · A 1.0M | Can't: terms forbid it |

#### Automation and apps without code (14)

| Product | Why it counts | When |
| --- | --- | --- |
| Zapier | D npm `zapier-platform-core` 1.2M · **W 851** · C 902 | Batch 15 |
| Temporal | T · **D npm `@temporalio/client` 32M, PyPI `temporalio` 51M, Terraform `temporalio/temporalcloud` 10M** · B `temporal` 53K | Batch 16 |
| IFTTT | W 3,014 · **A 10M** | Batch 28 |
| Apify | T · D npm `apify-client` 2.7M, PyPI `apify-client` 2.9M · W 11,528 | Batch 39 |
| n8n | **W 1,967** | Batch 43 |
| Composio | D npm `@composio/core` 8.1M, PyPI `composio` 2.2M | Batch 47 |
| Make | W 2,916 | Batch 47 |
| Workato | T | Batch 49 |
| Bubble | W 6,990 | Batch 52 |
| Dify | W 10,720 | Batch 59 |
| MuleSoft | W 12,880 | Batch 60 |
| Retool | W 13,426 | Batch 60, open files |
| Boomi | G | Can't: terms unclear |
| Pipedream | D npm `@pipedream/sdk` 1.3M | Can't: terms forbid it |

#### Passwords and secrets (12)

| Product | Why it counts | When |
| --- | --- | --- |
| 1Password | T · **D npm `@1password/sdk` 9.6M, PyPI `onepassword-sdk` 4.1M, Terraform `1Password/onepassword` 53M** · **B `1password` 536K** · **W 2,322** · **C 1,594** · A 1.0M | Batch 6 |
| HashiCorp Vault | T · **D npm `node-vault` 2.3M, PyPI `hvac` 22M, Terraform `hashicorp/vault` 1.1B** · B `hashicorp/tap/vault` 60K · **W 1,816** | Batch 9 |
| Bitwarden | **B `bitwarden` 132K** · W 3,186 · **C 1,206** · **A 10M** | Batch 12 |
| LastPass | **W 1,556** · **A 10M** | Batch 24 |
| Keeper | W 12,178 · G · **A 10M** | Batch 27 |
| Dashlane | W 8,266 · A 5.0M | Batch 36 |
| Doppler | T · D Terraform `DopplerHQ/doppler` 14M · B `dopplerhq/cli/doppler` 29K | Batch 37, open files |
| Infisical | D npm `@infisical/sdk` 1.2M, PyPI `infisicalsdk` 2.7M · B `infisical/get-cli/infisical` 28K | Batch 41 |
| KeePass and KeePassXC | B `keepassxc` 33K · W 4,580 | Batch 41 |
| CyberArk | S 260 · W 12,973 · G | Batch 43 |
| BeyondTrust | W 8,894 | Batch 58, open files |
| NordPass | W 10,484 · C 124 · A 1.0M | Can't: terms forbid it |

#### Web browsers (5)

| Product | Why it counts | When |
| --- | --- | --- |
| Google Chrome | **B `google-chrome` 531K** · **W 1** | Batch 7 |
| Firefox | **B `firefox` 249K** · **W 34** | Batch 10 |
| Brave | B `brave-browser` 94K · **W 1,341** · C 548 | Batch 14 |
| Microsoft Edge | B `microsoft-edge` 69K · P | Batch 31 |
| Safari | P | Can't: terms forbid it |

### Money and staff (65)

#### Payments and accounting (24)

| Product | Why it counts | When |
| --- | --- | --- |
| Stripe | T · **D npm `stripe` 154M, PyPI `stripe` 51M** · **B `stripe/stripe-cli/stripe` 110K** · **W 128** · **C 2,669** · A 1.0M | Batch 3, covered |
| PayPal and Braintree | D npm `@paypal/paypal-js` 5.8M, PyPI `braintree` 2.1M · **W 85** · C 178 · **A 500M** | Batch 8, open files |
| Square | T · D npm `square` 2.3M · **W 1,040** · **A 10M** | Batch 15 |
| QuickBooks | D npm `intuit-oauth` 2.3M · **W 489** · A 5.0M | Batch 17 |
| Paddle | T · D npm `@paddle/paddle-node-sdk` 1.3M · W 3,856 | Batch 25 |
| RevenueCat | D npm `react-native-purchases` 7.5M · W 8,239 | Batch 27 |
| Xero | D npm `xero-node` 2.5M · W 2,717 · A 1.0M | Batch 29, open files |
| Polar | T · D npm `@polar-sh/sdk` 2.1M | Batch 30 |
| Adyen | D npm `@adyen/api-library` 2.2M · W 5,836 | Batch 34 |
| Avalara | D npm `avatax` 1.1M · W 12,792 | Batch 38 |
| Flutterwave | T | Batch 48 |
| Mollie | W 3,488 | Batch 49 |
| Authorize.Net | W 4,625 | Batch 50 |
| Chargebee | D npm `chargebee` 1.3M | Batch 53 |
| Wave | W 10,889 | Batch 54 |
| Worldpay | W 11,378 | Batch 55 |
| Checkout.com | T · D PyPI `checkout-sdk` 1.0M · C 100 | Can't: terms forbid it |
| FreshBooks | W 5,500 · A 1.0M | Can't: terms forbid it |
| GoCardless | T · W 8,824 | Can't: terms unclear |
| Lemon Squeezy | W 10,251 | Can't: terms unclear |
| Mercado Pago | D npm `mercadopago` 1.6M · **A 100M** | Can't: terms forbid it |
| Midtrans | T | Can't: terms unclear |
| Plaid | D npm `plaid` 6.9M, PyPI `plaid-python` 4.0M · W 9,867 | Can't: terms unclear |
| Razorpay | D npm `razorpay` 2.0M · W 6,281 · A 1.0M | Can't: terms unclear |

#### Business banking, cards and expenses (14)

| Product | Why it counts | When |
| --- | --- | --- |
| Chase for Business | W 3,261 · **A 50M** | Batch 23 |
| Revolut Business | W 3,165 · **A 50M** | Batch 23 |
| Capital One Business | W 4,054 · **A 50M** | Batch 24 |
| Ramp | T · W 10,901 | Batch 34 |
| Expensify | G · A 1.0M | Batch 36 |
| American Express Business | **W 991** · **A 10M** | Can't: terms forbid it |
| Bank of America Business | **W 1,910** · **A 50M** | Can't: terms unclear |
| Coupa | G | Can't: terms unclear |
| Mercury | T | Can't: terms forbid it |
| Payoneer | W 7,723 · **A 10M** | Can't: terms unclear |
| Qonto | A 1.0M | Can't: terms unclear |
| Tipalti | C 141 | Can't: terms unclear |
| Wells Fargo Business | W 2,990 · **A 10M** | Can't: terms forbid it |
| Wise | **W 2,428** · **A 50M** | Can't: terms forbid it |

#### Staff, payroll and hiring (20)

| Product | Why it counts | When |
| --- | --- | --- |
| Indeed for Employers | **W 348** · **A 100M** | Batch 15 |
| Workday | W 4,307 · G · **A 10M** | Batch 22 |
| Workable | W 3,076 · G | Batch 26 |
| Gusto | W 8,449 · A 1.0M | Batch 37 |
| Remote | W 13,722 · C 119 | Batch 38 |
| Lever | W 3,971 | Batch 49 |
| Dayforce (Ceridian) | A 5.0M | Batch 52 |
| Personio | W 8,043 | Batch 53 |
| Deel | W 10,972 | Batch 54 |
| Homebase | A 1.0M | Batch 56 |
| ADP | **W 1,849** · **A 10M** | Can't: terms unclear |
| BambooHR | W 3,277 · G · A 1.0M | Can't: terms unclear |
| Greenhouse | W 3,547 · C 247 · G | Can't: terms unclear |
| iCIMS | W 3,925 | Can't: terms forbid it |
| Paychex | W 13,021 · A 5.0M | Can't: terms unclear |
| Paycom | W 10,727 · A 5.0M | Can't: terms unclear |
| Paylocity | W 5,597 · A 5.0M | Can't: terms forbid it |
| Rippling | W 10,971 · C 521 | Can't: terms unclear |
| UKG (UltiPro and Kronos) | W 8,997 · C 151 · A 5.0M | Can't: terms forbid it |
| When I Work | A 1.0M | Can't: terms unclear |

#### Company-wide business suites (7)

| Product | Why it counts | When |
| --- | --- | --- |
| SAP | **W 612** · C 746 · G · **A 10M** | Batch 13 |
| Microsoft Dynamics 365 | W 6,163 · **C 1,275** | Batch 22 |
| Odoo | **W 328** · A 1.0M | Batch 23 |
| ERPNext (Frappe) | W 6,401 | Batch 52 |
| Infor | W 9,128 · C 108 | Can't: terms forbid it |
| Oracle NetSuite | W 3,602 · C 237 · G | Can't: terms unclear |
| Sage | W 3,451 · C 575 | Can't: terms unclear |

### Customers and advertising (89)

#### Customer support and sales (20)

| Product | Why it counts | When |
| --- | --- | --- |
| HubSpot | T · **D npm `@hubspot/api-client` 12M, PyPI `hubspot-api-client` 4.5M** · **W 209** · **C 4,713** · G · A 1.0M | Batch 5 |
| Zendesk | D npm `node-zendesk` 2.1M, PyPI `zenpy` 1.9M · **W 205** · **C 4,843** · G | Batch 8 |
| Freshdesk (Freshworks) | **W 1,422** · C 458 · G | Batch 16 |
| Intercom | T · D npm `intercom-client` 2.4M · **W 2,248** · C 162 | Batch 18 |
| Help Scout | W 5,203 · C 530 | Batch 26 |
| Pipedrive | W 3,626 · G | Batch 28 |
| LiveChat | **W 1,468** | Batch 31 |
| tawk.to | **W 2,257** · A 1.0M | Batch 34 |
| Front | G | Batch 48 |
| ZoomInfo | W 4,046 | Batch 50 |
| Tidio | W 6,187 | Batch 51 |
| Gong | W 14,907 | Batch 56 |
| Apollo.io | W 8,165 | Can't: terms unclear |
| Crisp | W 12,429 | Can't: terms unclear |
| HighLevel | W 8,421 | Can't: terms unclear |
| Keap | W 8,522 | Can't: terms unclear |
| Qualtrics | **W 655** · C 609 · G | Can't: terms unclear |
| Salesforce | T · **D npm `@salesforce/cli` 2.5M, PyPI `simple-salesforce` 20M** · **W 334** · **C 8,722** · G · A 5.0M | Can't: terms forbid it |
| ServiceNow | S 440 · W 3,498 · C 102 · G | Can't: terms forbid it |
| SugarCRM (now SugarAI) | G | Can't: terms unclear |

#### Email and message sending (34)

| Product | Why it counts | When |
| --- | --- | --- |
| Mailchimp | T · D npm `@mailchimp/mailchimp_marketing` 1.3M · **W 276** · **C 8,842** · A 1.0M | Batch 8 |
| Twilio SendGrid | T · **D npm `@sendgrid/mail` 31M, PyPI `sendgrid` 23M** · W 5,545 · **C 5,517** | Batch 8 |
| Twilio | T · **D npm `twilio` 42M, PyPI `twilio` 24M** · **W 1,449** · C 989 | Batch 9 |
| Mailgun | T · D npm `mailgun.js` 7.4M · W 6,636 · **C 3,925** | Batch 11 |
| Resend | T · **D npm `resend` 76M, PyPI `resend` 14M** · W 3,967 | Batch 13 |
| Klaviyo | W 4,249 · **C 1,823** | Batch 19 |
| MailerLite | **W 2,094** · **C 1,039** | Batch 19 |
| Mailjet | D npm `node-mailjet` 1.1M, PyPI `mailjet-rest` 1.1M · W 6,530 · **C 2,218** | Batch 20 |
| Campaign Monitor | W 4,064 · C 953 | Batch 21 |
| MailerSend | T · C 206 | Batch 31 |
| Kit (formerly ConvertKit) | **W 1,830** | Batch 32 |
| OneSignal | T · D npm `@onesignal/node-onesignal` 1.2M · W 10,757 | Batch 33 |
| Customer.io | D npm `customerio-node` 3.2M, PyPI `customerio` 1.3M · C 111 | Batch 36 |
| Telnyx | T · D npm `telnyx` 2.4M, PyPI `telnyx` 1.1M | Batch 41 |
| Braze | D npm `@braze/web-sdk` 4.4M | Batch 46 |
| SparkPost | C 471 | Batch 46 |
| Ably | D npm `ably` 6.9M | Batch 47 |
| Bird (MessageBird) | T | Batch 47 |
| GetResponse | W 2,938 | Batch 47 |
| AWeber | W 4,228 | Batch 50 |
| Pusher | D npm `pusher` 3.5M, PyPI `pusher` 2.1M | Batch 51 |
| Omnisend | W 9,750 | Batch 53 |
| Plivo | T | Batch 53 |
| Vonage | W 8,838 | Batch 53 |
| SMTP2GO | C 126 | Batch 54 |
| ActiveCampaign | W 2,568 · C 582 | Can't: terms unclear |
| beehiiv | W 2,565 | Can't: terms forbid it |
| Brevo | T · D npm `@getbrevo/brevo` 1.6M · **W 1,045** · **C 4,504** | Can't: terms forbid it |
| Constant Contact | **W 631** · C 454 | Can't: terms unclear |
| Exclaimer | C 626 | Can't: terms unclear |
| Mimecast | **W 2,214** · **C 2,353** · G | Can't: terms unclear |
| Postmark | D npm `postmark` 8.1M, PyPI `postmarker` 1.2M · W 12,525 · C 586 | Can't: terms unclear |
| Proofpoint | **W 740** · **C 3,232** | Can't: terms unclear |
| Sinch | C 109 | Can't: terms unclear |

#### Social media and advertising accounts (20)

| Product | Why it counts | When |
| --- | --- | --- |
| LinkedIn | T · **W 5** · **C 1,100** · G · **A 1.0B** | Batch 4 |
| Pinterest | T · **W 21** · **C 1,065** · **A 1.0B** | Batch 5, open files |
| TikTok for Business | **W 22** · C 475 · **A 1.0B** | Batch 7 |
| YouTube | **W 3** · **A 10B** | Batch 9 |
| Reddit Ads and developer apps | D PyPI `praw` 1.5M · **W 47** · **A 100M** | Batch 12 |
| Patreon | **W 349** · **A 10M** | Batch 18 |
| Google Ads | **D npm `google-ads-api` 1.9M, PyPI `google-ads` 11M** · **A 10M** | Batch 21 |
| Nextdoor for Business | **W 2,450** · **A 10M** | Batch 26 |
| Buffer | **W 1,250** · A 1.0M | Can't: terms forbid it |
| Hootsuite | **W 989** · G · A 5.0M | Can't: terms forbid it |
| Later | W 5,688 · A 1.0M | Can't: terms forbid it |
| Meta Business (Facebook and Instagram) | T · D npm `react-native-fbsdk-next` 4.1M, PyPI `facebook-business` 4.3M · **W 2** · **C 16,377** · G · **A 10B** | Can't: terms forbid it |
| Snapchat Ads | **W 535** · **A 1.0B** | Can't: terms forbid it |
| Sprout Social | **W 1,880** · C 191 | Can't: terms forbid it |
| Substack | **W 160** · **A 10M** | Can't: terms unclear |
| Tripadvisor for Business | **W 241** · **A 100M** | Can't: terms forbid it |
| Trustpilot for Business | **W 143** · C 267 | Can't: terms unclear |
| Twitch | **W 172** · **A 100M** | Can't: terms forbid it |
| X (Twitter) | D PyPI `tweepy` 2.9M · **W 6** · **A 1.0B** | Can't: terms forbid it |
| Yelp for Business | **W 290** · **A 50M** | Can't: terms forbid it |

#### Analytics, search ranking and feature flags (15)

| Product | Why it counts | When |
| --- | --- | --- |
| Google Analytics and Tag Manager | D npm `@google-analytics/data` 3.2M, PyPI `google-analytics-data` 5.5M · **W 8** | Batch 10 |
| Mixpanel | **D npm `mixpanel-browser` 17M, PyPI `mixpanel` 8.0M** · W 3,549 · C 700 · G | Batch 13 |
| PostHog | T · **D npm `posthog-js` 120M, PyPI `posthog` 49M** · W 5,014 | Batch 15 |
| Twilio Segment | T · **D npm `@segment/analytics-node` 19M, PyPI `segment-analytics-python` 4.8M** · W 9,679 · C 480 | Batch 18 |
| LaunchDarkly | T · **D npm `@launchdarkly/node-server-sdk` 19M, PyPI `launchdarkly-server-sdk` 13M, Terraform `launchdarkly/launchdarkly` 33M** · C 138 · G | Batch 21 |
| Semrush | **W 659** | Batch 25 |
| Amplitude | **D npm `@amplitude/analytics-browser` 17M, PyPI `amplitude-analytics` 11M** · W 7,453 | Batch 31 |
| Statsig | **D npm `@statsig/js-client` 22M, PyPI `statsig` 3.6M** | Batch 32 |
| Fullstory | T · D npm `@fullstory/browser` 5.3M | Batch 34 |
| Hotjar | D npm `@hotjar/browser` 1.1M · **W 1,173** · C 181 | Batch 34 |
| Matomo | **W 597** | Batch 37 |
| Optimizely | D npm `@optimizely/optimizely-sdk` 2.0M · W 3,507 | Batch 42 |
| Pendo | C 527 | Batch 48 |
| Ahrefs | **W 806** | Can't: terms unclear |
| Split | D npm `@splitsoftware/splitio` 2.7M | Can't: terms forbid it |

### Websites, shops and trades (94)

#### Websites, content systems and shops (29)

| Product | Why it counts | When |
| --- | --- | --- |
| WordPress and WordPress.com | **S 1,365** · **W 18** · C 265 · **A 10M** | Batch 7 |
| Squarespace (sites and domains) | **W 255** · R | Batch 17 |
| DreamHost | **W 801** · C 165 | Batch 24 |
| Drupal | S 207 · **W 618** | Batch 25 |
| WP Engine | **W 967** · C 138 | Batch 25 |
| Sanity | **D npm `@sanity/client` 23M** · W 3,875 | Batch 26 |
| WooCommerce | **W 664** · A 1.0M | Batch 26 |
| Joomla | **W 859** | Batch 28 |
| PrestaShop | **W 1,145** | Batch 29 |
| Bluehost | **W 1,205** | Batch 30 |
| Cloudinary | D npm `cloudinary` 4.7M, PyPI `cloudinary` 2.1M · **W 1,442** | Batch 30 |
| Contentful | T · D npm `contentful` 7.2M · W 11,044 | Batch 30 |
| Webflow | **W 1,333** | Batch 30 |
| Elementor | **W 1,724** | Batch 32 |
| BigCommerce | **W 2,025** | Batch 33 |
| Discourse | **W 2,449** | Batch 34 |
| Storyblok | D npm `storyblok-js-client` 2.0M · W 5,961 | Batch 44 |
| HostGator | W 3,030 | Batch 47 |
| Payload CMS | D npm `payload` 6.7M | Batch 47 |
| Kinsta | W 3,825 | Batch 49 |
| Adobe Commerce (Magento) | W 4,087 | Batch 50 |
| Framer | W 4,685 | Batch 51 |
| Mux | D npm `@mux/mux-node` 2.5M, PyPI `mux-python` 1.4M | Batch 56 |
| Strapi | D npm `@strapi/strapi` 1.3M | Batch 59 |
| Ghost | **W 1,129** | Can't: terms unclear |
| Prismic | D npm `@prismicio/client` 1.2M · W 6,823 | Can't: terms unclear |
| Shopify | T · D npm `@shopify/cli` 4.3M · **W 72** · **C 1,192** · **A 10M** | Can't: terms unclear |
| SiteGround | W 4,029 | Can't: terms unclear |
| Wix | **W 257** · R · **A 10M** | Can't: terms unclear |

#### Domains, certificates, DNS and CDN (18)

| Product | Why it counts | When |
| --- | --- | --- |
| Cloudflare | **S 2,680** · T · **D npm `wrangler` 233M, PyPI `cloudflare` 3.1M, Terraform `cloudflare/cloudflare` 439M** · **B `cloudflare-warp` 405K** · **W 146** · R · **C 2,295** | Batch 2, covered |
| GoDaddy | T · **W 88** · **R** · C 530 · **A 10M** | Batch 6 |
| Namecheap | **W 84** · **R** · **C 1,346** | Batch 9 |
| Let's Encrypt | **D Terraform `vancluever/acme` 51M** · B `certbot` 40K · **W 379** | Batch 18 |
| IONOS | **W 2,394** · R | Batch 28, open files |
| Fastly | T · D Terraform `fastly/fastly` 26M · W 3,310 | Batch 30 |
| Gandi | **W 1,138** · C 167 | Batch 37 |
| Akamai | D Terraform `akamai/akamai` 20M · **W 1,523** | Batch 38 |
| SSL.com and DigiCert | W 3,956 · G | Batch 40 |
| Tucows and Hover | W 4,918 · R | Batch 41 |
| SSLMate | T | Batch 54 |
| Zuplo | T | Batch 54 |
| bunny.net | W 8,086 | Batch 57 |
| Imperva | W 6,088 | Batch 57 |
| Porkbun | R | Batch 60 |
| GlobalSign | W 5,368 · **C 9,186** | Can't: terms unclear |
| Name.com | W 12,628 · R | Can't: terms unclear |
| Network Solutions | **W 1,913** · R | Can't: terms forbid it |

#### Marketplaces, delivery and shipping (12)

| Product | Why it counts | When |
| --- | --- | --- |
| Shopee | T · W 5,656 · **A 100M** | Batch 19 |
| Uber Eats for Merchants | **W 1,746** · **A 100M** | Batch 20 |
| FedEx | **W 1,004** · **A 10M** | Batch 22 |
| UPS | **W 1,055** · **A 10M** | Batch 22 |
| EasyPost | T | Batch 48 |
| Shippo | T | Batch 48 |
| Amazon Seller Central | C 384 · G · **A 10M** | Can't: terms unclear |
| DoorDash for Merchants | W 2,549 · **A 50M** | Can't: terms forbid it |
| eBay | T · **W 214** · **A 100M** | Can't: terms forbid it |
| Etsy | **W 198** · **A 50M** | Can't: terms unclear |
| Mercado Libre | W 6,333 · **A 500M** | Can't: terms forbid it |
| Walmart Marketplace | **W 520** · **A 100M** | Can't: terms forbid it |

#### Tills, bookings and local services (13)

| Product | Why it counts | When |
| --- | --- | --- |
| Eventbrite | **W 183** · **A 10M** | Batch 16 |
| Booksy | W 5,113 · **A 10M** | Batch 31 |
| SumUp | W 5,665 · **A 10M** | Batch 32, open files |
| Toast | W 2,615 · A 1.0M | Batch 35 |
| Setmore | W 4,635 | Batch 51 |
| Housecall Pro | W 13,926 | Batch 56 |
| Clover | W 7,857 | Can't: terms unclear |
| Fresha | W 4,904 | Can't: terms forbid it |
| Jobber | W 11,686 · A 1.0M | Can't: terms forbid it |
| Lightspeed | T · W 5,835 | Can't: terms unclear |
| Mindbody | W 7,056 · A 5.0M | Can't: terms unclear |
| OpenTable for Restaurants | **W 2,336** · **A 10M** | Can't: terms forbid it |
| Vagaro | W 8,098 · A 1.0M | Can't: terms unclear |

#### Software for one line of work (12)

| Product | Why it counts | When |
| --- | --- | --- |
| Epic (health records) | **A 10M** | Batch 36 |
| AppFolio | W 13,060 | Can't: terms unclear |
| athenahealth | W 14,281 · A 1.0M | Can't: terms forbid it |
| Autodesk | **W 663** · **C 1,346** · **A 10M** | Can't: terms unclear |
| Blackbaud | W 7,933 · C 508 | Can't: terms unclear |
| Clio | W 11,852 | Can't: terms unclear |
| Cvent | **W 1,446** · A 1.0M | Can't: terms forbid it |
| Planning Center | T · W 9,031 · A 1.0M | Can't: terms forbid it |
| Procore | W 12,686 · A 1.0M | Can't: terms forbid it |
| Samsara | T · A 1.0M | Can't: terms forbid it |
| SimplePractice | A 1.0M | Can't: terms unclear |
| Yardi | A 1.0M | Can't: terms unclear |

#### Courses and schools (10)

| Product | Why it counts | When |
| --- | --- | --- |
| Moodle | **W 399** · **A 50M** | Batch 16, open files |
| Canvas LMS | **W 1,917** · G · **A 10M** | Batch 19 |
| TalentLMS | W 9,134 · G | Batch 33 |
| PowerSchool | **A 10M** | Batch 37 |
| Blackboard | W 7,429 · **A 10M** | Can't: terms unclear |
| Brightspace (D2L) | C 119 | Can't: terms unclear |
| Docebo | C 364 · A 1.0M | Can't: terms unclear |
| Kajabi | W 6,223 · A 1.0M | Can't: terms unclear |
| Teachable | W 2,726 | Can't: terms forbid it |
| Thinkific | **W 2,472** | Can't: terms forbid it |

### Computers, networks and security (76)

#### Sign-in and identity (15)

| Product | Why it counts | When |
| --- | --- | --- |
| Microsoft Entra ID | T · **D npm `@azure/msal-node` 146M, PyPI `msal` 185M, Terraform `hashicorp/azuread` 916M** | Batch 1, covered |
| Okta | **S 1,162** · **D npm `@okta/okta-sdk-nodejs` 3.7M, PyPI `okta` 1.1M, Terraform `okta/okta` 120M** · **W 2,041** · **N Cloudflare, GitHub, Bitwarden** | Batch 11, open files |
| Auth0 | **S 1,203** · **D npm `auth0` 14M, PyPI `auth0-python` 7.7M, Terraform `auth0/auth0` 70M** · **W 2,484** | Batch 14, open files |
| Keycloak | **S 753** · **D npm `keycloak-js` 6.8M, PyPI `python-keycloak` 4.1M, Terraform `keycloak/keycloak` 98M** · W 10,467 · **N Cloudflare, Bitwarden, Grafana** | Batch 17 |
| Clerk | **D npm `@clerk/backend` 36M, PyPI `clerk-backend-api` 3.9M** | Batch 29, open files |
| Persona | T · D npm `persona` 3.7M | Batch 39 |
| JumpCloud | **N Cloudflare, 1Password, Bitwarden, Sentry, Slack** | Batch 41 |
| OneLogin | **N Cloudflare, GitHub, Bitwarden, Slack** | Batch 42 |
| Ping Identity | W 13,897 · **N Cloudflare, GitHub, Bitwarden, Slack** | Batch 42, open files |
| Active Directory (Windows Server) | **N Cloudflare, GitHub** · P | Batch 45 |
| authentik | D Terraform `goauthentik/authentik` 21M | Batch 49 |
| Stytch | D npm `stytch` 1.6M | Batch 58 |
| Cisco Duo | W 8,725 · **N 1Password, Bitwarden** · C 901 | Can't: terms unclear |
| Onfido | T | Can't: terms unclear |
| WorkOS | T · **D npm `@workos-inc/node` 26M, PyPI `workos` 9.2M** | Can't: terms forbid it |

#### Device management and protection (20)

| Product | Why it counts | When |
| --- | --- | --- |
| Jamf | W 9,962 · **N Cloudflare, Bitwarden, Docker, Twingate** · **C 3,266** | Batch 20 |
| SentinelOne | S 228 · W 5,872 · **N Cloudflare, Datadog** | Batch 40 |
| ESET | **W 1,427** | Batch 42 |
| Microsoft Intune | **N Cloudflare, Bitwarden, Docker, 1Password** · P | Batch 42 |
| Bitdefender GravityZone | **W 1,936** | Batch 43 |
| Iru (formerly Kandji) | **N Cloudflare, Twingate** | Batch 45 |
| ManageEngine | W 8,200 · C 142 | Batch 46 |
| CrashPlan | G | Batch 52 |
| Veeam | W 3,521 | Batch 54 |
| QNAP | W 5,551 | Batch 57 |
| Huntress | W 11,563 | Batch 59 |
| Acronis | W 3,307 | Can't: terms forbid it |
| Apple Business Manager | **C 15,529** · P | Can't: terms forbid it |
| Barracuda | W 8,324 · C 399 | Can't: terms forbid it |
| CrowdStrike Falcon | S 502 · T · D PyPI `crowdstrike-falconpy` 2.6M · W 2,592 · **N Cloudflare, Datadog** | Can't: terms forbid it |
| Malwarebytes (ThreatDown) | **W 1,889** | Can't: terms forbid it |
| Omnissa Workspace ONE | G | Can't: terms unclear |
| Sophos | **W 1,076** · C 812 | Can't: terms forbid it |
| Synology | W 2,701 | Can't: terms forbid it |
| Trend Micro | **W 1,007** · C 430 | Can't: terms forbid it |

#### Remote access, networks and VPN (23)

| Product | Why it counts | When |
| --- | --- | --- |
| TeamViewer | B `teamviewer` 15K · **W 530** · **C 1,256** · **A 100M** | Batch 10 |
| Tailscale | T · D Terraform `tailscale/tailscale` 20M · **B `tailscale-app` 391K** · W 2,645 | Batch 14 |
| GoTo (LogMeIn) | W 3,100 · C 836 · G | Batch 16 |
| ngrok | D npm `@ngrok/ngrok` 3.2M · **B `ngrok` 376K** · W 8,748 | Batch 22, open files |
| AnyDesk | B `anydesk` 24K · **W 1,973** · **A 100M** | Batch 23 |
| Palo Alto Networks | D Terraform `PaloAltoNetworks/panos` 12M · **W 1,722** · C 570 | Batch 28 |
| OpenVPN (Access Server and CloudConnexa) | B `openvpn-connect` 72K · W 3,885 | Batch 32 |
| Zscaler | W 6,452 · C 283 · G | Batch 33 |
| Fortinet | S 370 · **W 1,681** | Batch 35 |
| Cisco Meraki | T · G | Batch 39 |
| WireGuard | B `wireguard-tools` 37K · W 5,141 | Batch 40 |
| Check Point | **W 1,358** | Batch 41 |
| RustDesk | B `rustdesk` 46K · W 12,673 | Batch 43 |
| RealVNC Connect | B `realvnc-connect-viewer` 14K · W 7,039 | Batch 45 |
| Ubiquiti UniFi | W 3,061 | Batch 50 |
| NetBird | B `netbirdio/tap/netbird-ui` 30K | Batch 55 |
| SonicWall | W 7,957 | Batch 57 |
| Splashtop | W 9,776 | Batch 58 |
| Termius | B `termius` 15K | Batch 58 |
| Twingate | D Terraform `Twingate/twingate` 17M | Batch 58 |
| Teleport | B `teleport` 12K | Batch 59 |
| WatchGuard | W 12,111 | Batch 59 |
| Citrix | **W 1,447** · C 285 | Can't: terms unclear |

#### Security testing, training and compliance (18)

| Product | Why it counts | When |
| --- | --- | --- |
| SonarQube | **S 1,990** · D npm `sonarqube-scanner` 2.2M, Terraform `jdamata/sonarqube` 11M · B `sonar-scanner` 44K · W 4,121 | Batch 14, open files |
| Semgrep | S 252 · **D PyPI `semgrep` 26M** · B `semgrep` 84K | Batch 20 |
| BrowserStack | S 576 · D npm `browserstack-local` 4.8M · W 5,502 · C 122 | Batch 25 |
| HackerOne | W 4,235 · C 581 | Batch 34 |
| Renovate (Mend) | D npm `renovate` 3.0M · B `renovate` 23K | Batch 42 |
| Aikido | T · W 13,582 | Can't: terms unclear |
| Checkmarx | S 203 | Can't: terms unclear |
| Codecov | S 553 | Can't: terms forbid it |
| KnowBe4 | W 7,833 · **C 2,913** · G | Can't: terms forbid it |
| OneTrust | W 3,130 · **C 2,299** | Can't: terms unclear |
| Qualys | W 5,923 | Can't: terms unclear |
| Rapid7 | W 4,782 | Can't: terms unclear |
| Snyk | S 538 · D npm `snyk` 3.5M · B `snyk/tap/snyk` 24K · W 5,198 | Can't: terms unclear |
| Socket | W 14,467 | Can't: terms unclear |
| Tenable | W 3,906 | Can't: terms forbid it |
| Unkey | T | Can't: terms forbid it |
| Veracode | W 10,258 · G | Can't: terms forbid it |
| Wiz | W 4,293 · C 895 | Can't: terms unclear |

### Building software (156)

#### Clouds (18)

| Product | Why it counts | When |
| --- | --- | --- |
| Amazon Web Services (AWS) | **S 4,549** · T · **D npm `@aws-sdk/client-s3` 353M, PyPI `boto3` 2.4B, Terraform `hashicorp/aws` 9.2B** · **B `awscli` 2.4M** · **W 65** · **C 9,756** · G | Batch 1, covered |
| DigitalOcean | **S 1,040** · T · D Terraform `digitalocean/digitalocean` 20M · B `doctl` 57K · **W 660** | Batch 1, covered |
| Google Cloud | **S 2,663** · T · **D npm `@google-cloud/storage` 132M, PyPI `google-cloud-storage` 173M, Terraform `hashicorp/google` 3.1B** · **B `gcloud-cli` 628K** | Batch 1, covered |
| Microsoft Azure | **S 2,737** · T · **D npm `@azure/identity` 116M, PyPI `azure-identity` 149M, Terraform `hashicorp/azurerm` 2.3B** · **B `azure-cli` 133K** · **W 1,820** | Batch 1, covered |
| Oracle Cloud | S 308 · T · **D npm `oci-common` 1.9M, PyPI `oci` 6.0M, Terraform `oracle/oci` 151M** · B `oci-cli` 49K · C 561 | Batch 11, open files |
| OVHcloud | S 361 · **D Terraform `ovh/ovh` 65M** · **W 236** · R · C 306 | Batch 13 |
| Hetzner Cloud | **S 849** · D Terraform `hetznercloud/hcloud` 25M · B `hcloud` 24K · **W 567** | Batch 15 |
| Hostinger | **W 727** · R · C 247 | Batch 17 |
| Alibaba Cloud | T · **D PyPI `aliyun-python-sdk-core` 10M, Terraform `aliyun/alicloud` 72M** · B `aliyun-cli` 20K · W 2,663 | Batch 21 |
| IBM Cloud | T · D npm `ibm-cloud-sdk-core` 5.7M, PyPI `ibm-cloud-sdk-core` 1.4M, Terraform `IBM-Cloud/ibm` 35M · C 319 | Batch 26 |
| Tencent Cloud | T · D Terraform `tencentcloudstack/tencentcloud` 48M | Batch 36 |
| Yandex Cloud | T · D Terraform `yandex-cloud/yandex` 32M · W 13,056 | Batch 39 |
| Akamai Cloud (Linode) | D Terraform `linode/linode` 20M · W 3,281 | Batch 42 |
| Scaleway | D Terraform `scaleway/scaleway` 20M · W 5,916 | Batch 44 |
| Backblaze | D PyPI `b2sdk` 1.4M · W 3,917 | Batch 45 |
| Huawei Cloud | W 3,349 | Batch 50, open files |
| Vultr | W 4,665 | Batch 56 |
| Contabo | W 11,320 | Batch 59 |

#### Hosting (9)

| Product | Why it counts | When |
| --- | --- | --- |
| Firebase | **S 1,204** · T · **D npm `firebase-tools` 24M, PyPI `firebase-admin` 19M** · B `firebase-cli` 61K · C 493 | Batch 6 |
| Vercel | **S 1,166** · T · **D npm `vercel` 26M, Terraform `vercel/vercel` 13M** · **W 1,168** | Batch 9 |
| cPanel | **W 89** | Batch 18 |
| Heroku | S 397 · T · D Terraform `heroku/heroku` 11M · B `heroku` 32K · W 3,584 · G | Batch 19 |
| Fly.io | S 352 · **B `flyctl` 208K** · W 11,705 | Batch 25 |
| Netlify | **S 615** · D npm `netlify-cli` 2.1M · B `netlify-cli` 11K · **W 2,276** | Batch 26 |
| Plesk | **W 131** | Batch 27 |
| Railway | S 282 · D npm `@railway/cli` 1.9M · B `railway` 78K · W 7,506 | Batch 28 |
| Render | S 330 · B `render` 15K · W 10,973 | Batch 44 |

#### Source control, builds and deployment (24)

| Product | Why it counts | When |
| --- | --- | --- |
| GitHub (with Actions, Packages and Codespaces) | **S 7,460** · T · **D npm `@octokit/rest` 123M, PyPI `PyGithub` 42M, Terraform `integrations/github` 451M** · **B `gh` 3.5M** · **W 10** | Batch 1, covered |
| Terraform and HCP Terraform | **S 1,998** · T · **D npm `cdktf` 1.6M, Terraform `hashicorp/tfe` 238M** · **B `hashicorp/tap/terraform` 323K** · **W 1,816** · C 411 | Batch 4 |
| GitLab | T · **D npm `@gitbeaker/rest` 9.7M, PyPI `python-gitlab` 16M, Terraform `gitlabhq/gitlab` 218M** · **B `glab` 484K** · **W 158** | Batch 6 |
| Ansible and Ansible Automation Platform | **S 1,302** · D PyPI `ansible` 9.0M · **B `ansible` 237K** · W 3,595 | Batch 8 |
| Azure DevOps | T · **D npm `azure-devops-node-api` 13M, PyPI `azure-devops` 4.9M, Terraform `microsoft/azuredevops` 103M** · **W 507** | Batch 16 |
| Bitbucket | T · D PyPI `atlassian-python-api` 8.1M · B `sourcetree` 22K · **W 862** | Batch 17 |
| Pulumi | S 218 · T · **D npm `@pulumi/pulumi` 27M, PyPI `pulumi` 5.9M** · B `pulumi` 42K | Batch 18 |
| Flux CD | D Terraform `fluxcd/flux` 49M · **B `flux` 148K** | Batch 24 |
| Argo CD | D Terraform `argoproj-labs/argocd` 27M · **B `argocd` 151K** | Batch 28 |
| CircleCI | T · B `circleci` 28K · W 7,785 | Batch 35 |
| Jenkins | D PyPI `python-jenkins` 2.3M · B `jenkins-lts` 17K · W 3,764 | Batch 38 |
| Codeberg and Forgejo | **W 881** | Batch 39 |
| Buildkite | T · D npm `buildkite-test-collector` 3.0M, Terraform `buildkite/buildkite` 27M | Batch 40 |
| Gitea | **W 1,050** | Batch 40 |
| Harness | D Terraform `harness/harness` 39M | Batch 50, open files |
| Bitrise | T | Batch 51 |
| CloudBees | G | Batch 53 |
| Octopus Deploy | T | Batch 53 |
| Spacelift | D Terraform `spacelift-io/spacelift` 26M | Batch 56 |
| Travis CI | W 4,793 | Batch 56 |
| Backstage | D npm `@backstage/core-components` 1.5M | Batch 58 |
| Chef | W 12,278 | Batch 59 |
| Puppet | W 11,993 | Can't: terms forbid it |
| SourceForge | **W 87** | Can't: terms unclear |

#### Code editors and developer tools (11)

| Product | Why it counts | When |
| --- | --- | --- |
| Postman | **S 3,453** · T · D npm `newman` 3.3M · **B `postman` 211K** · **W 2,107** · C 849 | Batch 5 |
| Visual Studio Code | **S 9,350** · D npm `@vscode/vsce` 8.5M · **B `visual-studio-code` 617K** | Batch 5 |
| Jupyter | **S 1,498** · **D PyPI `jupyter-server` 34M** · B `jupyterlab` 90K · W 3,988 | Batch 7 |
| Visual Studio | **S 3,643** · **W 507** | Batch 12 |
| Zed | **S 1,504** · **B `zed` 153K** · W 9,349 | Batch 17 |
| Raycast | T · **B `raycast` 140K** · W 14,491 | Batch 27 |
| WakaTime | T | Batch 54 |
| SwaggerHub (SmartBear) | W 4,490 | Batch 55 |
| Insomnia | B `insomnia` 17K | Batch 57 |
| DBeaver | **B `dbeaver-community` 152K** | Can't: terms unclear |
| JetBrains IDEs | **S 3,201** · B `jetbrains-toolbox` 77K · **W 742** · C 507 | Can't: terms forbid it |

#### Package registries (14)

| Product | Why it counts | When |
| --- | --- | --- |
| npm | **S 5,945** · T · **D npm `npm` 106M** · **B `node` 2.9M** · **W 468** | Batch 2, covered |
| PyPI | **S 4,587** · T · **D PyPI `twine` 15M** · **B `uv` 2.3M** · **W 615** | Batch 3, covered |
| crates.io | **S 1,770** · T · **B `rustup` 137K** · W 4,344 | Batch 11 |
| Maven Central | **S 1,667** · **B `maven` 310K** · W 4,248 | Batch 11 |
| JFrog Artifactory | T · **D Terraform `jfrog/artifactory` 90M** · B `jfrog-cli` 86K · W 6,496 · G | Batch 12, open files |
| Packagist | **S 1,002** · **B `composer` 159K** · **W 1,412** | Batch 13 |
| RubyGems | S 503 · T · **B `ruby` 268K** · W 5,649 | Batch 15 |
| NuGet | **S 2,026** · T · B `nuget` 16K · W 3,903 | Batch 16 |
| Anaconda and conda | **S 721** · B `miniconda` 78K · W 4,349 | Batch 22 |
| Chocolatey | **S 1,053** · W 8,496 | Batch 31 |
| Cloudsmith | T | Batch 52, open files |
| Open VSX | T | Batch 53 |
| Harbor | D Terraform `goharbor/harbor` 27M | Batch 56 |
| Sonatype Nexus Repository | W 7,302 | Batch 57 |

#### Containers and virtual machines (9)

| Product | Why it counts | When |
| --- | --- | --- |
| Docker and Docker Hub | **S 6,440** · T · **D npm `dockerode` 59M, PyPI `docker` 155M, Terraform `kreuzwerker/docker` 68M** · **B `docker-desktop` 1.3M** · **W 262** · **C 1,767** | Batch 2, covered |
| Kubernetes | **S 2,836** · **D npm `@kubernetes/client-node` 22M, PyPI `kubernetes` 80M, Terraform `hashicorp/kubernetes` 1.9B** · **B `kubernetes-cli` 507K** · **W 1,387** | Batch 4 |
| Podman | **S 1,415** · **B `podman-desktop` 236K** · W 11,411 | Batch 16 |
| Red Hat OpenShift | S 345 · B `openshift-cli` 49K | Batch 19 |
| Rancher | S 480 · **D Terraform `rancher/rancher2` 62M** · B `rancher` 28K | Batch 25 |
| HashiCorp Nomad, Consul and Boundary | **D PyPI `python-consul` 1.6M, Terraform `hashicorp/consul` 123M** | Batch 39 |
| Proxmox VE | D Terraform `bpg/proxmox` 22M · W 3,477 | Batch 42 |
| Nutanix | W 10,074 | Can't: terms forbid it |
| VMware vSphere | **D PyPI `pyvmomi` 2.3M, Terraform `hashicorp/vsphere` 79M** · **W 653** | Can't: terms forbid it |

#### Databases and search (32)

| Product | Why it counts | When |
| --- | --- | --- |
| PostgreSQL | **S 6,984** · **D npm `pg` 487M, PyPI `psycopg2-binary` 229M, Terraform `cyrilgdn/postgresql` 300M** · **B `libpq` 279K** · **W 336** | Batch 3, covered |
| MongoDB and Atlas | **S 2,297** · T · **D npm `mongodb` 97M, PyPI `pymongo` 74M, Terraform `mongodb/mongodbatlas` 111M** · **B `mongodb-compass` 116K** · **W 1,353** · **C 1,280** | Batch 4, open files |
| Redis and Redis Cloud | **S 3,414** · **D npm `redis` 101M, PyPI `redis` 277M, Terraform `RedisLabs/rediscloud` 10M** · **B `redis-insight` 370K** · **W 736** | Batch 4, open files |
| Supabase | **S 933** · T · **D npm `@supabase/supabase-js` 289M, PyPI `supabase` 33M** · **B `supabase/tap/supabase` 226K** · W 2,893 | Batch 5 |
| Elasticsearch and Elastic Cloud | **S 1,784** · T · **D npm `@elastic/elasticsearch` 14M, PyPI `elasticsearch` 33M, Terraform `elastic/ec` 28M** · **W 1,428** | Batch 7, open files |
| MariaDB | **S 2,446** · D npm `mariadb` 9.1M · B `mariadb` 41K · **W 1,005** | Batch 8 |
| Microsoft SQL Server | **S 3,270** · **D npm `mssql` 26M, PyPI `pymssql` 36M** · B `sqlcmd` 36K | Batch 9 |
| ClickHouse | S 429 · **D npm `@clickhouse/client` 25M, PyPI `clickhouse-connect` 34M, Terraform `ClickHouse/clickhouse` 16M** · B `clickhouse` 22K · W 8,751 | Batch 19 |
| IBM Db2 | S 269 · D PyPI `ibm-db` 2.8M · **W 114** | Batch 21 |
| OpenSearch | S 478 · **D npm `@opensearch-project/opensearch` 14M, PyPI `opensearch-py` 34M, Terraform `opensearch-project/opensearch` 41M** · W 13,989 | Batch 22 |
| Algolia | **D npm `algoliasearch` 43M, PyPI `algoliasearch` 2.3M** · W 6,437 | Batch 24 |
| Valkey | **S 603** · D npm `@valkey/valkey-glide` 3.9M, PyPI `valkey` 6.8M · B `valkey` 16K | Batch 26 |
| Neo4j | S 332 · **D npm `neo4j-driver` 5.6M, PyPI `neo4j` 16M** · B `neo4j` 10K · W 7,725 | Batch 27 |
| Upstash | **D npm `@upstash/redis` 35M, PyPI `upstash-redis` 1.1M** | Batch 29 |
| Turso | **D npm `@libsql/client` 26M** | Batch 31 |
| MinIO | **D npm `minio` 5.0M, PyPI `minio` 11M, Terraform `aminueza/minio` 23M** · B `minio` 15K · W 11,357 | Batch 33 |
| Qdrant | **D npm `@qdrant/js-client-rest` 4.0M, PyPI `qdrant-client` 18M** | Batch 35 |
| Apache Cassandra | S 300 · T · D npm `cassandra-driver` 2.0M, PyPI `cassandra-driver` 2.3M | Batch 36 |
| InfluxDB | S 432 · D PyPI `influxdb-client` 2.8M · W 9,964 | Batch 38 |
| Convex | **D npm `convex` 13M** | Batch 39 |
| PlanetScale | T · D npm `@planetscale/database` 3.2M | Batch 40, open files |
| Aiven | T · D Terraform `aiven/aiven` 23M | Batch 41 |
| Typesense | D npm `typesense` 5.5M, PyPI `typesense` 1.2M | Batch 48 |
| Weaviate | D npm `weaviate-client` 2.0M, PyPI `weaviate-client` 5.4M | Batch 48 |
| Meilisearch | D npm `meilisearch` 4.2M | Batch 49 |
| CockroachDB | T | Batch 52 |
| Coveo | T | Batch 52 |
| Apache Solr | S 227 | Batch 59 |
| MySQL | **S 4,235** · **D npm `mysql2` 119M, PyPI `mysql-connector-python` 24M** · **B `mysqlworkbench` 341K** · **W 173** | Can't: terms forbid it |
| Neon | T · **D npm `@neondatabase/serverless` 33M** · B `neonctl` 20K | Can't: terms forbid it |
| Oracle Database | **S 1,135** · T · **D npm `oracledb` 8.9M, PyPI `oracledb` 21M** | Can't: terms unclear |
| Pinecone | T · D npm `@pinecone-database/pinecone` 4.7M, PyPI `pinecone` 5.3M · W 11,987 | Can't: terms unclear |

#### Data platforms (14)

| Product | Why it counts | When |
| --- | --- | --- |
| Databricks | S 510 · T · **D npm `@databricks/sql` 3.7M, PyPI `databricks-sdk` 81M, Terraform `databricks/databricks` 282M** · B `databricks/tap/databricks` 67K · W 2,867 | Batch 7, open files |
| Snowflake | S 542 · T · **D npm `snowflake-sdk` 17M, PyPI `snowflake-connector-python` 105M, Terraform `snowflakedb/snowflake` 98M** · W 3,552 · C 136 | Batch 10, open files |
| Confluent and Apache Kafka | T · **D npm `@confluentinc/kafka-javascript` 7.0M, PyPI `confluent-kafka` 47M, Terraform `confluentinc/confluent` 675M** · B `kafka` 17K · W 10,365 | Batch 17 |
| Tableau | T · D PyPI `tableauserverclient` 4.0M · **W 1,008** · G | Batch 18 |
| RabbitMQ | **D npm `amqplib` 20M, PyPI `pika` 15M, Terraform `cyrilgdn/rabbitmq` 31M** · B `rabbitmq` 22K · W 6,870 | Batch 23 |
| Microsoft Power BI and Fabric | D npm `powerbi-client` 2.6M · **W 1,460** | Batch 24 |
| Prefect | T · **D PyPI `prefect` 10M** | Batch 29 |
| dbt | **D PyPI `dbt-core` 24M** | Batch 32 |
| Domo | W 13,307 · G | Batch 45 |
| NATS | D npm `nats` 8.4M, PyPI `nats-py` 8.0M | Batch 47 |
| Apache Airflow | D PyPI `apache-airflow` 5.1M | Batch 49 |
| Qlik | W 5,116 | Batch 57 |
| Fivetran | D Terraform `fivetran/fivetran` 12M | Batch 60 |
| Alteryx | W 13,387 | Can't: terms unclear |

#### Monitoring and on-call (21)

| Product | Why it counts | When |
| --- | --- | --- |
| Sentry | **S 1,472** · T · **D npm `@sentry/node` 260M, PyPI `sentry-sdk` 149M, Terraform `jianyuan/sentry` 32M** · B `sentry-cli` 72K · W 2,647 · G | Batch 5 |
| Datadog | **S 1,180** · T · **D npm `dd-trace` 66M, PyPI `ddtrace` 43M, Terraform `DataDog/datadog` 688M** · W 3,246 · G | Batch 6 |
| New Relic | S 387 · T · **D npm `newrelic` 8.0M, PyPI `newrelic` 4.4M, Terraform `newrelic/newrelic` 167M** · B `newrelic-cli` 10K · W 4,414 · C 157 · G | Batch 12 |
| Prometheus | **D npm `prom-client` 63M, PyPI `prometheus-client` 177M** · B `prometheus` 20K · W 3,467 | Batch 14 |
| Grafana and Grafana Cloud | T · **D npm `@grafana/data` 1.1M, Terraform `grafana/grafana` 269M** · B `grafana` 18K · **W 1,884** | Batch 15 |
| PagerDuty | T · **D npm `@pagerduty/pdjs` 1.3M, PyPI `pagerduty` 1.5M, Terraform `PagerDuty/pagerduty` 170M** · W 10,902 · G | Batch 21 |
| Atlassian Statuspage | W 7,079 · **C 1,128** · G | Batch 24 |
| BugSnag | D npm `@bugsnag/js` 6.6M · G | Batch 32 |
| Sumo Logic | D Terraform `SumoLogic/sumologic` 48M · G | Batch 36 |
| Splunk | S 409 · D PyPI `splunk-sdk` 1.1M · W 3,285 | Batch 38, open files |
| Rollbar | D npm `rollbar` 2.7M, Terraform `rollbar/rollbar` 21M · G | Batch 41 |
| Rootly | T · D Terraform `rootlyhq/rootly` 16M | Batch 43 |
| Better Stack | D npm `@logtail/node` 2.7M · W 6,757 | Batch 44 |
| Coralogix | D Terraform `coralogix/coralogix` 16M · G | Batch 44 |
| LogRocket | D npm `logrocket` 4.8M · W 13,251 | Batch 44 |
| SolarWinds Papertrail and Pingdom | **W 2,360** | Batch 44 |
| UptimeRobot | W 3,638 | Batch 55 |
| Nagios | W 9,682 | Batch 58 |
| Dynatrace | T · D Terraform `dynatrace-oss/dynatrace` 28M · W 6,049 · C 992 | Can't: terms forbid it |
| LogicMonitor | T | Can't: terms forbid it |
| Zabbix | W 5,513 | Can't: terms forbid it |

#### Mobile apps and app stores (4)

| Product | Why it counts | When |
| --- | --- | --- |
| Google Play Console | **W 12** · P | Batch 19 |
| Expo (EAS) | **D npm `eas-cli` 12M** · W 8,717 | Batch 34 |
| fastlane | **B `fastlane` 145K** | Batch 36 |
| Apple Developer and App Store Connect | P | Can't: terms forbid it |

### Artificial intelligence (AI) (64)

#### AI models and AI services (35)

| Product | Why it counts | When |
| --- | --- | --- |
| Claude API and Claude | **S 8,871** · T · **D npm `@anthropic-ai/sdk` 349M, PyPI `anthropic` 221M** · **B `claude` 350K** · **W 306** · **C 10,760** | Batch 2, covered |
| OpenAI API and ChatGPT | **S 8,834** · T · **D npm `openai` 285M, PyPI `openai` 414M** · **B `chatgpt` 224K** · **W 97** · **C 6,497** | Batch 2, covered |
| Gemini API (Google AI Studio) | **S 6,483** · T · **D npm `@google/genai` 161M, PyPI `google-genai` 172M** · B `google-gemini` 39K | Batch 4 |
| LangSmith (LangChain) | **S 1,329** · T · **D npm `langsmith` 45M, PyPI `langsmith` 100M** · W 2,732 | Batch 7 |
| Hugging Face | T · **D npm `@huggingface/inference` 2.3M, PyPI `huggingface-hub` 329M** · **W 365** | Batch 8 |
| Mistral AI | **S 1,162** · T · **D npm `@mistralai/mistralai` 25M, PyPI `mistralai` 14M** · **W 1,592** · C 150 | Batch 8 |
| Ollama | **D npm `ollama` 4.7M, PyPI `ollama` 13M** · **B `ollama-app` 849K** · **W 1,604** | Batch 10 |
| xAI API | **S 906** · T · **D npm `@ai-sdk/xai` 19M, PyPI `xai-sdk` 3.7M** · B `grok-bot` 19K · **W 1,968** | Batch 10 |
| Alibaba Qwen (Model Studio) | **S 1,203** · T · D npm `@qwen-code/qwen-code` 1.4M, PyPI `dashscope` 1.5M · B `qwen-code` 76K · W 5,307 | Batch 13 |
| OpenRouter | T · **D npm `@openrouter/ai-sdk-provider` 21M, PyPI `openrouter` 2.1M** · **W 2,288** | Batch 20, open files |
| ElevenLabs | **D npm `@elevenlabs/elevenlabs-js` 7.3M, PyPI `elevenlabs` 10M** · **W 1,663** · C 310 | Batch 22 |
| LiteLLM | **D PyPI `litellm` 129M** · W 13,376 | Batch 23 |
| Langfuse | S 345 · **D npm `langfuse` 8.3M, PyPI `langfuse` 33M** | Batch 24 |
| Weights & Biases | S 244 · T · **D PyPI `wandb` 16M** | Batch 25 |
| MLflow | S 347 · **D PyPI `mlflow` 21M** | Batch 27 |
| Modal | **D PyPI `modal` 42M** | Batch 28 |
| fal | T · D npm `@fal-ai/client` 9.7M, PyPI `fal-client` 3.4M · W 14,556 | Batch 30, open files |
| LM Studio | B `lm-studio` 84K · W 5,832 | Batch 33 |
| Replicate | T · D npm `replicate` 3.1M, PyPI `replicate` 1.8M · W 8,613 | Batch 35 |
| Moonshot AI (Kimi) | S 479 · W 3,782 | Batch 38 |
| Braintrust | **D npm `braintrust` 10M, PyPI `braintrust` 7.3M** | Batch 40 |
| Deepgram | D npm `@deepgram/sdk` 5.8M, PyPI `deepgram-sdk` 4.5M · W 14,557 | Batch 43 |
| Mem0 | S 279 · D PyPI `mem0ai` 2.4M | Batch 45 |
| Together AI | D PyPI `together` 1.8M · W 11,393 | Batch 46 |
| Portkey | D npm `portkey-ai` 1.2M, PyPI `portkey-ai` 4.4M | Batch 49, open files |
| AssemblyAI | D npm `assemblyai` 3.5M, PyPI `assemblyai` 3.0M | Batch 51 |
| Baseten | T | Batch 51 |
| Fireworks AI | D PyPI `fireworks-ai` 1.5M | Batch 58 |
| Cerebras | D PyPI `cerebras-cloud-sdk` 1.0M · W 11,753 | Can't: terms unclear |
| Cohere | T · **D npm `cohere-ai` 3.1M, PyPI `cohere` 10M** · W 5,816 | Can't: terms forbid it |
| DeepSeek API | **S 2,253** · T · **W 797** | Can't: terms unclear |
| Groq | T · **D npm `groq-sdk` 5.6M, PyPI `groq` 15M** · W 7,547 | Can't: terms forbid it |
| NVIDIA (NGC and build.nvidia.com) | **W 243** | Can't: terms unclear |
| Perplexity | T · D PyPI `perplexityai` 2.0M · **W 588** | Can't: terms unclear |
| Runpod | T | Can't: terms forbid it |

#### AI coding tools and agents (29)

| Product | Why it counts | When |
| --- | --- | --- |
| Cursor (now Grok Build) | **S 3,127** · **B `grok-build-app` 193K** · **W 1,314** · **C 2,183** | Batch 1, covered |
| OpenAI Codex | **S 3,620** · T · **D npm `@openai/codex` 128M** · **B `codex` 2.0M** | Batch 2, covered |
| Claude Code | **S 8,030** · T · **D npm `@anthropic-ai/claude-code` 59M** · **B `claude-code` 1.4M** | Batch 3, covered |
| GitHub Copilot | **S 7,196** · T · **D npm `@github/copilot` 10M** · **B `copilot-cli` 288K** | Batch 3, covered |
| OpenCode | **S 1,662** · **D npm `opencode-ai` 15M** · **B `opencode-desktop` 1.3M** · W 5,194 | Batch 6 |
| Gemini Code Assist and Gemini CLI | **S 1,789** · D npm `@google/gemini-cli` 2.5M · **B `gemini-cli` 665K** | Batch 10 |
| Google Antigravity | **S 1,956** · **B `antigravity` 276K** · W 6,908 | Batch 12 |
| OpenClaw | D npm `openclaw` 9.8M · B `openclaw` 80K · W 2,963 | Batch 20 |
| Warp | **S 641** · **B `warp` 146K** · W 13,790 | Batch 23 |
| Mistral Vibe | S 393 · D PyPI `mistral-vibe` 1.1M · B `mistral-vibe` 17K · **W 1,592** | Batch 29 |
| Replit | **S 629** · **W 2,402** | Batch 31 |
| v0 | **S 611** · T | Batch 33 |
| Devin | S 360 · B `devin-desktop` 21K · W 4,576 | Batch 37 |
| Devin Desktop (formerly Windsurf) | **S 796** · W 12,144 | Batch 39 |
| Cline | S 551 · W 14,057 | Batch 43 |
| Bolt.new | S 381 · W 8,680 | Batch 44 |
| Graphite | S 223 · B `withgraphite/tap/graphite` 31K | Batch 45 |
| Sourcegraph | T · W 12,559 | Batch 45 |
| Aider | S 256 · B `aider` 10K | Batch 46 |
| Hermes Agent | B `hermes-agent` 19K · W 10,003 | Batch 46 |
| Tabnine | S 257 · W 10,759 | Batch 46 |
| Goose | B `block-goose` 52K | Batch 48 |
| Continue | S 466 | Batch 50 |
| Kilo Code | S 392 | Batch 55 |
| Base44 | S 250 | Can't: terms unclear |
| CodeRabbit | **S 605** · B `coderabbit` 11K | Can't: terms unclear |
| JetBrains AI and Junie | **S 1,569** | Can't: terms forbid it |
| Kiro and Amazon Q Developer | S 476 · B `kiro` 50K · W 14,541 | Can't: terms unclear |
| Lovable | **S 850** · T · **W 908** · C 338 | Can't: terms unclear |

## 4. Build order

Eight products per batch. Batch 1 holds the products the project started with, because their settings, quotes and links are already
researched. After that:

- Each batch takes four products that businesses of any kind use, and four technical ones, until one of the two runs out.
- Products with two signals or a strong one come first. Those with a single signal that isn't strong start in batch 46.
- Within that, the strongest signals come first.

Each batch is built, checked and published before the next one starts.

1. GitHub (with Actions, Packages and Codespaces), Google Workspace, Amazon Web Services (AWS), Microsoft Azure, Microsoft Entra ID, Google Cloud, Cursor (now Grok Build), DigitalOcean
2. OpenAI API and ChatGPT, Claude API and Claude, Microsoft 365 (with Teams, SharePoint and OneDrive), Slack, Docker and Docker Hub, Cloudflare, OpenAI Codex, npm
3. Discord, Stripe, Adobe (Creative Cloud and Acrobat), Zoom, Claude Code, GitHub Copilot, PostgreSQL, PyPI
4. LinkedIn, Dropbox, Gemini API (Google AI Studio), Jira, MongoDB and Atlas, Redis and Redis Cloud, Kubernetes, Terraform and HCP Terraform
5. Confluence, HubSpot, Pinterest, Canva, Sentry, Postman, Supabase, Visual Studio Code
6. Figma, 1Password, Telegram, GoDaddy, GitLab, OpenCode, Datadog, Firebase
7. WhatsApp Business, WordPress and WordPress.com, Google Chrome, TikTok for Business, Databricks, LangSmith (LangChain), Elasticsearch and Elastic Cloud, Jupyter
8. Twilio SendGrid, Zendesk, Mailchimp, PayPal and Braintree, Hugging Face, MariaDB, Ansible and Ansible Automation Platform, Mistral AI
9. YouTube, Namecheap, Webex, Box, Vercel, HashiCorp Vault, Microsoft SQL Server, Twilio
10. Firefox, Docusign, TeamViewer, Google Analytics and Tag Manager, xAI API, Ollama, Snowflake, Gemini Code Assist and Gemini CLI
11. Zoho, Mailgun, Miro, Google Account and Gmail (personal), Okta, crates.io, Maven Central, Oracle Cloud
12. Bitwarden, Microsoft account and Outlook.com (personal), Reddit Ads and developer apps, Airtable, New Relic, Google Antigravity, JFrog Artifactory, Visual Studio
13. SAP, Resend, Asana, Linear, OVHcloud, Alibaba Qwen (Model Studio), Packagist, Mixpanel
14. Brave, Evernote, SurveyMonkey, monday.com, Tailscale, SonarQube, Prometheus, Auth0
15. Square, Indeed for Employers, Lark (Feishu), Zapier, RubyGems, Hetzner Cloud, PostHog, Grafana and Grafana Cloud
16. Moodle, Freshdesk (Freshworks), GoTo (LogMeIn), Eventbrite, Temporal, Podman, NuGet, Azure DevOps
17. Squarespace (sites and domains), Proton, Hostinger, QuickBooks, Bitbucket, Zed, Keycloak, Confluent and Apache Kafka
18. cPanel, Typeform, Intercom, Patreon, Twilio Segment, Let's Encrypt, Pulumi, Tableau
19. Shopee, MailerLite, Klaviyo, Canvas LMS, Heroku, Google Play Console, Red Hat OpenShift, ClickHouse
20. Mailjet, Grammarly, Calendly, Uber Eats for Merchants, OpenRouter, Jamf, Semgrep, OpenClaw
21. Wrike, Trello, Google Ads, Campaign Monitor, Alibaba Cloud, LaunchDarkly, IBM Db2, PagerDuty
22. Microsoft Dynamics 365, Workday, FedEx, UPS, ngrok, ElevenLabs, Anaconda and conda, OpenSearch
23. Odoo, Revolut Business, Chase for Business, Todoist, LiteLLM, Warp, AnyDesk, RabbitMQ
24. DreamHost, LastPass, Microsoft Power BI and Fabric, Capital One Business, Algolia, Atlassian Statuspage, Langfuse, Flux CD
25. Drupal, WP Engine, Paddle, Semrush, BrowserStack, Weights & Biases, Rancher, Fly.io
26. WooCommerce, Help Scout, Workable, Nextdoor for Business, Sanity, Netlify, Valkey, IBM Cloud
27. RevenueCat, Loom, Foxit, Keeper, Neo4j, Plesk, Raycast, MLflow
28. Pipedrive, IONOS, Joomla, IFTTT, Railway, Argo CD, Palo Alto Networks, Modal
29. Xero, Prezi, Element and Matrix, PrestaShop, Mistral Vibe, Prefect, Clerk, Upstash
30. Bluehost, Nextcloud, Webflow, Polar, fal, Cloudinary, Fastly, Contentful
31. Microsoft Edge, MailerSend, LiveChat, Booksy, Replit, Amplitude, Turso, Chocolatey
32. Otter.ai, SumUp, Elementor, Kit (formerly ConvertKit), OpenVPN (Access Server and CloudConnexa), dbt, BugSnag, Statsig
33. BigCommerce, OneSignal, TalentLMS, Fastmail, MinIO, v0, Zscaler, LM Studio
34. tawk.to, Adyen, Discourse, Ramp, Expo (EAS), Fullstory, Hotjar, HackerOne
35. Toast, Dialpad, Basecamp, Egnyte, Qdrant, CircleCI, Fortinet, Replicate
36. Customer.io, Expensify, Dashlane, Epic (health records), Tencent Cloud, Sumo Logic, fastlane, Apache Cassandra
37. PowerSchool, Toggl Track, Mattermost, Gusto, Matomo, Gandi, Devin, Doppler
38. Remote, Avalara, Rocket.Chat, InfluxDB, Akamai, Moonshot AI (Kimi), Jenkins, Splunk
39. Convex, Persona, Yandex Cloud, Apify, HashiCorp Nomad, Consul and Boundary, Cisco Meraki, Devin Desktop (formerly Windsurf), Codeberg and Forgejo
40. PlanetScale, SSL.com and DigiCert, Braintrust, Buildkite, SentinelOne, WireGuard, DokuWiki, Gitea
41. KeePass and KeePassXC, Tucows and Hover, Rollbar, Telnyx, Aiven, JumpCloud, Infisical, Check Point
42. Proxmox VE, ESET, Akamai Cloud (Linode), Renovate (Mend), Ping Identity, Optimizely, Microsoft Intune, OneLogin
43. CyberArk, Deepgram, Bitdefender GravityZone, ReadMe, n8n, RustDesk, Rootly, Cline
44. Coralogix, LogRocket, Better Stack, SolarWinds Papertrail and Pingdom, Render, Bolt.new, Scaleway, Storyblok
45. Backblaze, Mem0, Sourcegraph, Graphite, Domo, Active Directory (Windows Server), Iru (formerly Kandji), RealVNC Connect
46. Hermes Agent, ManageEngine, Together AI, Tabnine, Aider, SparkPost, Braze, GitBook
47. Make, NATS, Composio, Ably, Payload CMS, GetResponse, HostGator, Bird (MessageBird)
48. EasyPost, Pendo, Goose, Typesense, Weaviate, Flutterwave, Front, Shippo
49. Workato, authentik, Apache Airflow, Portkey, Meilisearch, Mollie, Kinsta, Lever
50. ZoomInfo, Continue, Harness, Ubiquiti UniFi, Huawei Cloud, Adobe Commerce (Magento), AWeber, Authorize.Net
51. Setmore, AssemblyAI, Pusher, Baseten, Bitrise, Framer, Redmine, Tidio
52. Dayforce (Ceridian), Cloudsmith, CockroachDB, Coveo, CrashPlan, ERPNext (Frappe), Sketch, Bubble
53. Personio, Octopus Deploy, Open VSX, Plivo, CloudBees, Vonage, Omnisend, Chargebee
54. Wave, SSLMate, WakaTime, Zuplo, Veeam, Deel, Coda, SMTP2GO
55. Worldpay, UptimeRobot, NetBird, Kilo Code, SwaggerHub (SmartBear), Crowdin, Genesys Cloud, PandaDoc
56. Housecall Pro, Harbor, Vultr, Travis CI, Spacelift, Gong, Homebase, Mux
57. Qlik, QNAP, Imperva, Sonatype Nexus Repository, Insomnia, SonicWall, bunny.net, Lokalise
58. Twingate, Stytch, BeyondTrust, Backstage, Termius, Fireworks AI, Nagios, Splashtop
59. Dify, Strapi, Contabo, Huntress, Apache Solr, WatchGuard, Chef, Teleport
60. Fivetran, Porkbun, MuleSoft, Retool

Products that can't be covered have no batch. If a vendor's terms change or open files appear, the product joins the last batch.

## 5. Not on the list

### No signal reached

8x8, Acumatica, Airbyte, Aircall, Airwallex, Apache CouchDB, Arize AI, Atera, Augment Code, BILL, Bluevine, Brex, Builder.io, Buildium, Civo, Close, Codemagic, ConnectWise (ScreenConnect), Coolify, Copper, Couchbase, DatoCMS, Datto, Delinea, Devolutions, Directus, DNSimple, Drata, Drone, Druva, Duda, Epicor, Five9, Fleet, Flowise, FlutterFlow, FreeAgent, Gcore, Gerrit, GitKraken, Glean, Google Business Profile, Gorgias, Granola, Harvest, Heap, Hexnode, HiBob, Honeycomb, Hygraph, iManage, imgix, Infobip, Insightly, Iterable, JetBrains YouTrack, Justworks, Kaseya, Kong, Langflow, Melio, Metabase, Microsoft Advertising, Mosyle, MyCase, MYOB, N-able, Navan, NetDocuments, Netskope, Nextiva, NinjaOne, NordLayer, Outreach, Pantheon, Pleo, Portainer, Quay.io, Quo (formerly OpenPhone), Recurly, Redpanda, Relay, SailPoint, Salesloft, Semaphore, ServiceTitan, ShipStation, Shortcut, SingleStore, TaxDome, TeamCity, Teamwork, TigerData (TimescaleDB), Trae, TriNet, UpCloud, Upsun (Platform.sh), Vanta, Wasabi, Zeplin, ZeroTier.

### Seen, but not checked

They reach signal C, so they are the next candidates. We did not check test 1 or their terms: Cisco Intersight, Drift, Elastic Email, Emma, FormAssembly,
Hornetsecurity, HPE GreenLake, Infoblox, Infomaniak, NGP VAN, Nitro, Rackspace Email, Sailthru, SendPulse, TollBit, Topdesk, Uber for Business.

## 6. Left out on purpose

They pass test 2, but give little or no access worth limiting on their own, or are covered elsewhere.

- **Covered inside another product:** Frame.io (in Adobe), Helm (in Kubernetes), IONOS Cloud (in IONOS), Looker (in Google Cloud), Microsoft Power Platform (Power Automate) (in Microsoft 365), Proton Pass (in Proton), Weebly (in Square).
- Android Studio: acts with your Google account, covered under Google Play Console and Firebase.
- Bruno: has no accounts or shared access. Files stay on your own disk.
- Cypress: the downloads count a test runner that needs no account.
- Google Jules: Google [turns it off after 31 December 2026](https://jules.google/docs/changelog/2026-10-29/).
- hCaptcha: its key only checks whether a visitor is a person.
- Homebrew: has no accounts, keys or roles. Installs run with the rights of the person who types the command.
- Lens: acts with the rights you already have in Kubernetes, which is on the list.
- Mapbox: its key mostly reads the vendor's own maps.
- MaxMind: its key only reads the vendor's own location database.
- Mullvad VPN, NordVPN: hides one person's traffic, and gives no access to anyone else's systems.
- NGINX, Traefik: set up in files on a server, with no accounts or roles.
- OpenWeather: its key only reads public weather data.
- Parallels: runs other systems on your own computer.
- Ionic, Prisma: the downloads count a code library that has no accounts.
- Stability AI: its key only makes images.
- Exa, Firecrawl, Tavily: its key only searches or reads public web pages.
- Xcode: acts with your Apple account, covered under Apple Developer and App Store Connect.

Operating systems themselves (Windows, macOS, Linux, iOS, Android) are not covered either. The tools that manage them are.

No category is left out.

## 7. Credits for the numbers

- Company domains: our own count from public DNS records. The list of domains is the Majestic Million by Majestic,
  [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). So is the website rank.
- Sign-in galleries: Microsoft's Entra documentation and Google Workspace Admin Help, both [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
  We only note who is on them.
- Survey: contains information from the [Stack Overflow Developer Survey 2026](https://survey.stackoverflow.co/2026/), made available under
  the [Open Database License (ODbL) 1.0](https://opendatacommons.org/licenses/odbl/1-0/). The survey numbers in this file stay under that license.
- Token list: GitHub Docs, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). We only note who is on it.
- Homebrew: figures from formulae.brew.sh, whose source is under the BSD 2-Clause license.
- Install counts from Google Play, download counts from npm, PyPI Stats and the Terraform Registry, and the ICANN report: we found no license for these,
  or did not check. We use single numbers from them as facts, and don't republish the data. ICANN's numbers are not shown.
- Tranco, another website ranking, was not used, because one of its sources forbids commercial use.

## 8. Markers for signal C

A domain counts once per product if one of its TXT records starts with one of these texts, or if its mail rule (SPF) includes one of these hosts.
Some texts are search patterns: `?` means that the character before it may be missing.

- 1Password: `1password-site-verification`
- ActiveCampaign: `activecampaign`, SPF `emsd1.com`, SPF `emsd2.com`, SPF `emsd3.com`, SPF `emsd4.com`, SPF `emsd5.com`
- Adobe (Creative Cloud and Acrobat): `adobe-idp-site-verification`, `adobe-sign-verification`, `adobe-aem-verification`, SPF `mktomail.com`
- Airtable: `airtable-verification`
- Amazon Seller Central: `amazon-business-verification`
- Amazon Web Services (AWS): `amazonses:`, SPF `amazonses.com`
- Apple Business Manager: `apple-domain-verification`, `apple-domain=`
- Atlassian Statuspage: `status-page-domain-verification`, SPF `stspg-customer.com`
- Autodesk: `autodesk-domain-verification`
- Barracuda: `barracuda`, SPF `barracudanetworks.com`
- Bitwarden: `bitwarden`, `bw=`
- Blackbaud: SPF `blackbaud.net`, SPF `convio.net`, SPF `blackbaud.com`, SPF `onlineexpressmail.blackbaud.net`
- Box: `box-domain-verification`
- Brave: `brave-ledger-verification`
- Brevo: `brevo-code`, `sendinblue`, SPF `spf.sendinblue.com`, SPF `spf.brevo.com`
- Brightspace (D2L): SPF `brightspace.com`
- BrowserStack: `browserstack-domain-verification`
- Campaign Monitor: `campaign-?monitor`, `cm-verification`, SPF `_spf.createsend.com`, SPF `createsend.com`, SPF `cmail1.com`, SPF `cmail2.com`
- Canva: `canva-site-verification`
- Checkout.com: `cko=`, `cko-`
- Cisco Duo: `duo_sso_verification`
- Citrix: `citrix-verification-code`, `citrix.mobile`
- Claude API and Claude: `anthropic-domain-verification`, `anthropic-directory-verification`
- Cloudflare: `cloudflare_dashboard_sso`, SPF `mx.cloudflare.net`
- Constant Contact: `constantcontact`, SPF `spf.constantcontact.com`, SPF `constantcontact.com`, SPF `ccsend.com`
- Cursor (now Grok Build): `cursor-domain`, `cursor-verification`
- Customer.io: SPF `customeriomail.com`
- Docebo: `docebo`, SPF `docebosaas.com`, SPF `docebo.com`
- Docker and Docker Hub: `docker-verification`
- Docusign: `docusign=`, SPF `docusign.net`
- DreamHost: SPF `dreamhost.com`
- Dropbox: `dropbox-domain-verification`
- Dynatrace: `dynatrace-site-verification`
- ElevenLabs: `elevenlabs`
- Exclaimer: `exclaimer`, SPF `exclaimer.net`
- Fastmail: SPF `spf.messagingengine.com`
- Figma: `figma-domain-verification`
- Firebase: `firebase=`, SPF `_spf.firebasemail.com`
- Fireflies.ai: `fireflies-verification`
- Formstack (now Intellistack): `formstack-domain-verification`, SPF `formstack.com`
- Foxit: `foxit-domain-verification`
- Freshdesk (Freshworks): `freshdesk`, `freshservice`, SPF `freshdesk.com`, SPF `freshemail.io`, SPF `freshservice.com`, SPF `freshworks.com`
- Gandi: SPF `_mailcust.gandi.net`
- GlobalSign: `globalsign-domain-verification`
- GoDaddy: SPF `secureserver.net`
- Google Workspace: SPF `_spf.google.com`, SPF `_netblocks.google.com`, SPF `aspmx.googlemail.com`
- GoTo (LogMeIn): `logmein-verification-code`, `logmein-domain-confirmation`, `webinar-verification`, `goto`
- Greenhouse: `greenhouse`, SPF `mg-spf.greenhouse.io`, SPF `greenhouse.io`
- HackerOne: `h1-domain-verification`, `hackerone`
- Help Scout: `helpscout`, SPF `helpscoutemail.com`
- Hostinger: SPF `mail.hostinger.com`, SPF `hostinger.com`
- Hotjar: `hj-ownership`
- HubSpot: `hubspot-developer-verification`, `hubspot-domain-verification`, SPF `hubspotemail.net`
- IBM Cloud: `ibmid=`
- Infor: `infor-cloudsuite`, SPF `infor.com`, SPF `inforcloudsuite.com`
- Intercom: `intercom-domain-validation`, SPF `mail.intercom.io`
- Jamf: `jamf-site-verification`
- JetBrains IDEs: `jetbrains-domain-verification`
- Jira: `atlassian-domain-verification`, `atlassian-sending-domain-verification`, SPF `_spf.atlassian.net`
- Klaviyo: `klaviyo-site-verification`, SPF `klaviyomail.com`
- KnowBe4: `knowbe4-site-verification`, `wombat-knowbe4`, SPF `psm.knowbe4.com`
- Lark (Feishu): `verification-code-site-app_feishu`, `larksuite`, SPF `feishu.cn`, SPF `larksuite.com`
- LaunchDarkly: `launchdarkly-domain-verification`
- Linear: `linear-domain-verification`
- LinkedIn: `linkedin-site-verification`, `linkedin-domain-verification`
- Loom: `loom-site-verification`, `loom-verification`
- Lovable: `lovable_verification`, `lovable-domain`
- Lucid (Lucidchart): `lucid-verification`, `lucidchart`
- Mailchimp: `mailchimp`, `mandrill_verify`, SPF `servers.mcsv.net`, SPF `spf.mandrillapp.com`, SPF `mandrillapp.com`
- MailerLite: `mailerlite-domain-verification`, SPF `_spf.mlsend.com`
- MailerSend: `mailersend`, SPF `_spf.mailersend.net`
- Mailgun: `mgverify`, SPF `mailgun.org`
- Mailjet: `mailjet`, SPF `spf.mailjet.com`
- ManageEngine: `site24x7`, SPF `manageengine.com`
- Meta Business (Facebook and Instagram): `facebook-domain-verification`, `workplace-domain-verification`, `work-accounts-domain-verification`
- Microsoft 365 (with Teams, SharePoint and OneDrive): `ms=`, `v=verifydomain ms`, SPF `protection.outlook.com`, SPF `protection.office365.us`
- Microsoft Dynamics 365: `d365mktkey`
- Mimecast: `mimecast`, SPF `mimecast.com`, SPF `_d.mim.ec`, SPF `mimecast.org`
- Miro: `miro-verification`
- Mistral AI: `mistral-domain-verification`
- Mixpanel: `mixpanel-domain-verify`
- monday.com: `monday-com-verification`
- MongoDB and Atlas: `mongodb-site-verification`
- Namecheap: SPF `registrar-servers.com`, SPF `privateemail.com`, SPF `web-hosting.com`, SPF `jellyfish.systems`
- New Relic: `new-relic-domain-verification`
- NordPass: `nordpass-domain-verification`
- Notion: `notion-domain-verification`
- OneTrust: `onetrust-domain-verification`
- OpenAI API and ChatGPT: `openai-domain-verification`, `openai-business`
- Oracle Cloud: `oci-domain-verification`, SPF `oraclecloud.com`, SPF `oracleemaildelivery.com`
- Oracle NetSuite: `netsuite`, SPF `netsuite.com`
- OVHcloud: SPF `mx.ovh.com`
- Palo Alto Networks: `paloaltonetworks-site-verification`, `pan-domain-verification`
- PayPal and Braintree: SPF `spf.braintreegateway.com`, SPF `paypal.com`
- Pendo: `pendo-domain-verification`
- Pinterest: `pinterest-site-verification`
- Postman: `postman-domain-verification`
- Postmark: `postmark`, SPF `spf.mtasv.net`
- Proofpoint: SPF `pphosted.com`, SPF `ppe-hosted.com`
- Proton: `protonmail-verification`, SPF `_spf.protonmail.ch`
- Qualtrics: `qualtrics`, SPF `_spf.qualtrics.com`, SPF `qemailserver.com`, SPF `qp-mail.com`
- Remote: `remote-domain-verification`
- Rippling: `rippling-domain-verification`
- Sage: `intacct-esk`, SPF `_spf.intacct.com`, SPF `sage.com`
- Salesforce: `sfmc-`, `pardotd`, `00d[a-z0-9]{12}`, SPF `_spf.salesforce.com`, SPF `aspmx.pardot.com`, SPF `_spf.pardot.com`, SPF `cust-spf.exacttarget.com`, SPF `exacttarget.com`
- SAP: `successfactors-site-verification`, `sap-domain-verification`, `ariba`, SPF `sapsf.eu`, SPF `sapsf.com`, SPF `successfactors.com`, SPF `successfactors.eu`, SPF `concursolutions.com`, SPF `ariba.com`, SPF `ondemand.com`, SPF `sapcloud.cn`
- ServiceNow: `servicenow`, SPF `service-now.com`
- Shopify: `shopify-verification-code`, SPF `shops.shopify.com`
- Sinch: `sinch-domain-verification`
- Slack: `slack-domain-verification`
- Smartsheet: `smartsheet-site-validation`, `smartsheet-gov`
- SMTP2GO: SPF `spf.smtp2go.com`
- Snowflake: `snowflake-verification`
- Sophos: `sophos-domain-verification`, SPF `hydra.sophos.com`, SPF `sophos.com`
- SparkPost: SPF `sparkpostmail.com`
- Sprout Social: `sprout-social`, `sproutsocial`, SPF `sproutsocial.com`
- Stripe: `stripe-verification`
- TeamViewer: `teamviewer-sso-verification`
- Terraform and HCP Terraform: `hcp-domain-verification`
- TikTok for Business: `tiktok-developers-site-verification`, `tiktok-domain-verification`
- Tipalti: `tipalti-domain-verification`, SPF `spf.tipalti.com`, SPF `tipalti.com`
- Trend Micro: `tmes=`, `trendmicro`, SPF `trendmicro.com`, SPF `trendmicro.eu`
- Trustpilot for Business: `trustpilot-one-time`, `trustpilot`, SPF `trustpilotservice.com`
- Twilio: `twilio-domain-verification`
- Twilio Segment: `segment-site-verification`, `segment-domain-verification`
- Twilio SendGrid: SPF `sendgrid.net`
- UKG (UltiPro and Kronos): `ultipro`, SPF `_spf.ultipro.com`, SPF `ultipro.com`, SPF `kronos.net`, SPF `ukg.net`
- Webex: `cisco-ci-domain-verification`, `ciscocidomainverification`, `webexdomainverification`
- Wiz: `wiz-domain-verification`
- WordPress and WordPress.com: SPF `_spf.wpcloud.com`, SPF `_spf.wpvip.com`, SPF `_spf.automattic.com`
- WP Engine: `wpe-verification`, SPF `wpengine.com`
- Wrike: `wrike-verification`
- Yahoo Mail: `yahoo-verification-key`
- Zapier: `zapier-domain-verification`
- Zendesk: `zendesk`, `smtp.zendesk`, SPF `mail.zendesk.com`, SPF `support.zendesk.com`
- Zoho: `zoho-verification`, SPF `zoho.com`, SPF `zohomail.com`, SPF `zoho.eu`, SPF `zoho.in`, SPF `zcsend.net`, SPF `zcsend.com`, SPF `transmail.net`, SPF `zeptomail.net`, SPF `zohomail360.com`, SPF `zohocrm.com`
- Zoom: `zoom-domain-verification`, `zoom_verify`, `zoom=`, SPF `zoom.us`
- Zscaler: `zscaler`
