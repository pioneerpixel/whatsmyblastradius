# Specification

This part holds for every batch. `spec/batch-NN.md` lists the things, settings and links of one batch, [DECISIONS.md](DECISIONS.md) says why.

A visitor picks the products they use. The site shows what an attacker could reach if one of them is compromised, and which settings shrink that.
It is static. Plain code works out every result in the browser from two data files.

## 1. Words

- **Thing**: one line an attacker can reach, such as "Read and change the code in every repository". It has an ID (`github/login-code`), a source, a mark if it covers
  the whole account, and a condition: `default`, `older` (only accounts from before a date, or on some plans) or `if-made` (only if somebody made that key, app or role).
- **Way in**, one of four: `login` (your everyday login), `key` (a stolen key or token), `app` (an app, automation or AI agent that was let in), `staff` (a coworker's login).
  **Each way in has its own list.** They are different attackers, so their lists are never added up.
- **Setting**: one change, with one effect. `reach`: removes a thing or makes it smaller. `entry`: makes getting in harder. `time`: stolen access ends sooner. `recovery`: a way back.
  Only `reach` changes a product's own lists. `entry` can also cut a link, if it blocks exactly that way of signing in.
- **Link**: one direction and one kind of connection from product A to product B, if somebody connected them.

**Removed or smaller.** A narrower right is still a right. "Removed" needs a quote that says the access is gone or can't happen. Everything else is "smaller", with a sentence that says what stays.

**The undo rule.** A setting may change a `login` or `staff` thing only if that person can't switch it back alone, and the file says why. Rights must have moved to another account, a second
person must agree, or the person never had the right to change it. A thing can name the things it `restores`. A thing can't be removed while one that restores it stays in the same list.

## 2. Data

`data/list.json` is the authority for the whole list: ID, name, other names, vendor, category, why it counts, class, status, reason, batch, origin (`docs` or `open-files`), code.
A script writes the tables of PRODUCTS.md from it. `data/categories.json` holds section 8. A covered product has a folder `data/products/<id>/`:

- `product.json`: what compromised means if it differs from the category, the things, and for "open files" products what the files leave open.
- `settings/<name>.json`: name, effect, `limits` (each: thing, `removed` or the smaller sentence, and other settings it only works together `with`), default, recommended value, plan (none, always, or only
  for private projects), who it is for (everyone or organizations), who can change it, why it can't be undone, whether it affects what already exists, what it could break,
  whether it can lock people out or stop a deploy, the way back, how to check it, evidence. If old keys or permissions stay valid, the recommended value includes removing them.
- `links/<name>.json`, in the folder of the product whose source describes it: `from`, `to`, connection type, `needs` (things of A, **any one** is enough), `gives` (things of B), `cuts` (each: a set of
  settings that works together, and what it removes or makes smaller), one plain sentence for before and one for after, evidence. `from` may be a group if a quote backs each member.
  Different targets are different files. A side that isn't covered has no IDs, so its sentence stands alone.

**Evidence** entries: what it supports (`reach`, `limit`, `default`, `recommendation`, `plan`, `lockout`, `link`), the exact words, whose words (`vendor`, `vendor-files`, `us-government`, `checker`), page, file and
commit if it is a repository, date read. The build fails with a clear message if:

- a thing, setting or link has no vendor evidence, an ID doesn't exist, or a field is empty. "The vendor doesn't say" is a valid text, and is shown
- a setting breaks the undo rule, or can lock people out without a way back, or a removal has no quote for `limit`
- a recommendation has no quote for it and isn't marked "ours", a checker's advice has no label, or a page from open files doesn't say so
- a class B item quotes more than two of the vendor's sentences in total, or any source of a class C or U vendor is not one of its open files

## 3. The reach rule

For every way in of every chosen product, "before" (the vendor's defaults) and "after" (every listed setting of the chosen products is in place). A thing is **full**, **smaller** or **out of reach**.

1. Start with the product's things for that way in. In "after", apply its settings to them.
2. Take each link between two chosen products. If at least one thing it `needs` is in the list, full or smaller, add what it `gives`. In "after", apply the link's own `cuts`.
   The settings of B don't count here unless the link names them, because an attacker who arrives by a link may get around them.
3. If a thing arrives more than once, the larger one counts. Repeat until nothing changes.
4. If B isn't covered, the link's sentence is shown and the chain stops: "What follows from there isn't covered." If B is chosen and links lead on from it, they stand in B's own list.

So in a chain A to B to C, C is reached only if what the attacker gets in B is enough to use the link to C. "After" can never be larger than "before": it starts with the same or less, and every link gives the
same or less. Each thing shows one shortest path. If two are equally short, the one with the link ID that sorts first.

**Worked example**, simpler than the real data. Workspace has `login-account` and `login-admin`, GitHub `login-code` and `staff-main-branch`, AWS `app-role`. Workspace to GitHub (sign in with Google) needs `login-account`, gives `login-code`, and is cut by
GitHub's second sign-in step (removed). GitHub to AWS (deploy workflow) needs `login-code` or `staff-main-branch`, gives `app-role`, and is made smaller by AWS's setting "name the repository". That setting also makes AWS's own
`app-role` smaller. A separate administrator account removes `login-admin`. A rule for the main branch makes `staff-main-branch` smaller.

| List | Before | After |
| --- | --- | --- |
| Workspace, your login | 4: both own things, `login-code`, `app-role` | 1: `login-account`. The first link is cut, so the second is never reached |
| GitHub, your login | 2: `login-code`, `app-role` | 2: `login-code` full, `app-role` smaller |
| GitHub, a coworker | 2: `staff-main-branch`, `app-role` | 2, both smaller |
| AWS, an app | 1: `app-role` | 1, smaller |

## 4. The ranking rule

On the page: "We switch on one change at a time, starting from the vendor's defaults, and count the lines it removes or makes smaller in all lists above. Lines about a whole account come first."

- A line counts for a change if every source of that line, in that list, is removed or made smaller by it. What follows further down a chain isn't counted, and the page says so.
- Order: whole-account lines changed, then lines removed, then lines made smaller, then no paid plan, then no lockout risk, then ID. Changes that only work together stand as one entry, which counts what none of them does alone.
- A change that counts no line isn't in the top ten, only in the checklist. In the example: separate administrator account (1 whole, removed), second sign-in step (the same, but it can lock people out),
  name the repository (4 smaller), main branch rule (1 smaller).
- Products are ordered by the longest "before" list among their ways in, then by name. It counts lines, not damage. No scores or percentages.

## 5. Pages

`/` (what this is, an example, the way to the picker), `/check` (picker and results), `/products` (all 649 with status), `/products/<id>` (one covered product, complete without JavaScript), `/about` (rules, sources, privacy, limits), error page.

- **Picker**: search first (names, other names, vendors), then the seven groups and 38 categories in the order of PRODUCTS.md, closed, with counts. Status next to every product. A switch for covered products only, off at first.
  The chosen products stay in view with a count, a way to remove each and to clear all. A search ignores spaces and hyphens. Without a result it suggests another spelling and links to PRODUCTS.md. Without JavaScript the page says so and links to `/products`.
- **Results**: a notice if chosen products aren't covered ("3 of your 12"). One block per product, one list per way in, that says first what still remains: "After every change, your login still reaches 2 of 3 lines, 1 of them smaller".
  Then the settings that make getting in harder, by name, because they rarely shorten a list. The top ten changes, with a way to see all. The checklist by product. The products that aren't covered, with status.
  Closed lists are built when opened. Print and copy (Markdown) build everything.
- **No promises**: the site gives information and its sources, and guarantees nothing. Every page, the printout and the copy say so. A test looks for promising words in our own texts.
- **Always said**: we don't know your settings. Links count only "if you connected them". Two chosen, covered products without a link file are "not covered", as a count. Paid plans, organization-only settings, and lines of which
  more would stay without a paid change are marked. No connection to any vendor. The words "secure", "safe" and "complete" are never used about a result.
- **Privacy**: on `/check` no analytics, no form element, no referrer, scripts and connections from this site only, no cookies or storage, the same page title always. The address after `#` holds the stack and is replaced on each pick. The page
  says that the browser's history keeps it and that a printout may show it. Both data files load for everybody. No prefetch. The error page has no analytics. Any other page that opens with a stack after `#` moves to `/check` before analytics loads.
- **Search engines**: own title, description, canonical address, preview image and structured data that matches the visible text on every page, a sitemap with dates, clean internal links in the HTML.
- **Links**: links to other sites carry `utm_source=whatsmyblastradius`, `utm_medium=referral`, `utm_campaign=<kind of page>`. Our own get tags on click and drop them on arrival. The tags never depend on what is picked.
- **Licenses**: every quote from an open source names its license and links to it.
- **Highlight**: a source link opens at the quoted words (`#:~:text=`), or at the lines of a repository file at the saved commit.

## 6. Shared links

`/check#1.` and then one code of two characters (`0-9A-Za-z`) per product, in ascending order. A code is given once to every product on the list and never changed or reused.
An unknown code, an odd length or an unknown version is reported on the page, and the known codes still open. A product given twice counts once.

## 7. Limits and tests

First file (list, IDs as numbers, reach) 100 KB, second (texts) 800 KB, after `brotli -q 11`. Under 1,000 files, none over 25 MiB, 100 header rules (Cloudflare's docs, 26 December 2026).
Results for all 649 products within two seconds on a processor slowed down four times.

Tests: every build failure in section 2, with its message. The list against PRODUCTS.md. Reach by hand, by somebody other than the engine's author: 10 stacks in batch 1, 3 more in each later batch. "After" within "before", also with random data and cycles.
One, all, unlinked and mixed stacks. Share codes, also with all 649. Sizes. In a real browser: the same requests for two stacks, also with Enter in the search box, the headers of `/check` in all its spellings, no analytics where there may be none, print and copy,
phone width, keyboard, no JavaScript. The words that are never used. The quote check runs apart from the build and refuses every class C and U address.

**Covered** means: at least three things and three settings (or the page says that the source describes fewer), evidence for every item, every quote found by the script, and no blocker left by the review.

**Ruled out**: accounts, a server, scanning, risk scores, pages per setting or pair, splitting the data files (requests would show the picks), a drawing of the graph (unreadable on a phone or with a screen reader).

**Existing tools**, seen on 26 December 2026. None combines chosen products and shows reach before and after.
[How to Harden](https://github.com/grcengineering/how-to-harden) comes closest: about 300 free guides, one per product, written for security engineers. By its own account all are drafted by AI and none is reviewed by a person.
[ActionScope](https://github.com/r12habh/ActionScope) reads GitHub workflows for AWS access. [Geiger](https://github.com/puck-security/geiger) and [TruffleHog](https://github.com/trufflesecurity/trufflehog) Analyze test a real key.
[Kestrel](https://github.com/kestrel-security/kestrel) and BloodHound connect to your systems and draw who reaches what. [BlastRadius](https://github.com/afnan5171/blastradius) has you draw the map yourself.

## 8. What "compromised" means, by category

This is the login of the way in "your login". It is always the one used for everyday work, with the rights it has if nobody changed the defaults.

| Category | Whose login, with which rights |
| --- | --- |
| Email, files and office suites | The main administrator of the organization. Personal accounts: the owner |
| Chat and meetings | The owner of the workspace or server |
| Business phone systems | The main administrator |
| Documents, design and forms | The owner of the team or account |
| Issue, project and time tracking | The administrator of the site or workspace |
| Automation and apps without code | The owner of the account, with every connection stored in it |
| Passwords and secrets | The owner or main administrator, with the vault open |
| Web browsers | The person's own profile, signed in. Managed browsers: the administrator |
| Payments and accounting | The account owner or main administrator |
| Business banking, cards and expenses | The account owner or main administrator |
| Staff, payroll and hiring | The main administrator, who sees all staff |
| Company-wide business suites | The system administrator |
| Customer support and sales | The administrator of the account |
| Email and message sending | The account owner |
| Social media and advertising accounts | The person with full control of the page, channel or ad account |
| Analytics, search ranking and feature flags | The administrator of the account or project |
| Websites, content systems and shops | The site or shop owner, or the administrator of the installation |
| Domains, certificates, DNS and CDN | The account holder |
| Marketplaces, delivery and shipping | The main account holder |
| Tills, bookings and local services | The owner of the business account |
| Software for one line of work | The administrator of the organization |
| Courses and schools | The administrator of the site or school |
| Sign-in and identity | The highest administrator of the directory |
| Device management and protection | The administrator who controls all devices |
| Remote access, networks and VPN | The administrator of the network or account |
| Security testing, training and compliance | The administrator of the account |
| Clouds | The login the account was opened with, or the owner of the organization or subscription |
| Hosting | The account or team owner |
| Source control, builds and deployment | The owner of the organization, or the administrator of the server |
| Code editors and developer tools | The person using it, on their computer, with what the tool may do there |
| Package registries | The owner of the published packages |
| Containers and virtual machines | The administrator of the cluster, host or account |
| Databases and search | The administrator of the account, or the highest user of a self-run server |
| Data platforms | The account administrator |
| Monitoring and on-call | The administrator of the account or server |
| Mobile apps and app stores | The account holder |
| AI models and AI services | The owner of the organization or account |
| AI coding tools and agents | The person using it, on their computer, with what the tool may do there. Team plans: the team's administrator |
