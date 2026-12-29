# Specification

This holds for every product the site covers.

A visitor picks the products they use. The site shows what an attacker could reach if one of them is compromised, and which settings shrink that.
It is static. Plain code works out every result in the browser from two data files.

**Covered products only.** The two files the browser loads and our own texts name a product only once it is covered (section 7). Quotes may name others. The rest stand in `data/list.json` and PRODUCTS.md, which are the plan for building, not a part of the site.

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

`data/list.json` is the authority for the whole list: ID, name, other names, vendor, category, why it counts, who it is for if the name misleads (Google Workspace: company accounts), class, status, reason, batch, origin (`docs` or `open-files`), code.
A script writes the tables of PRODUCTS.md from it. `data/categories.json` holds section 8. A covered product has a folder `data/products/<id>/`:

- `product.json`: what compromised means if it differs from the category, the things, and for "open files" products what the files leave open. A note on names or on what the files leave open needs `evidence` of the kind `reach`.
- `settings/<name>.json`: name, effect, `limits` (each: thing, `removed` or the smaller sentence, and other settings it only works together `with`), default, recommended value, plan (none, always, or only
  for private projects), who it is for (everyone or organizations), who can change it, why it can't be undone, whether it affects what already exists, what it could break,
  whether it can lock people out or stop a deploy, the way back, how to check it, `ours` (which of lockout, could break, way back, existing access and check are our reading, see below), evidence. If old keys or permissions stay valid, the recommended value includes removing them.
  A setting that is the same change in the vendor's product as another one names it in `same_as` ("product/setting-name"): never itself or one with its own `same_as`. It must exist if its product is covered.
- `links/<name>.json`, in the folder of the product whose source describes it: `from`, `to`, connection type, `needs` (things of A, **any one** is enough), `gives` (things of B), `cuts` (each: a set of
  settings that works together, and what it removes or makes smaller), one plain sentence for before and one for after, evidence. `from` may be a group if a quote backs each member.
  Different targets are different files. A link may be written before its other side is covered. That side then has no IDs, and the site leaves the link out until it is.

**Evidence** entries: what it supports (`reach`, `limit`, `default`, `recommendation`, `plan`, `lockout`, `link`, `who`, `existing`, `could_break`, `way_back`, `check`, `undo`), the exact words (optional), `where` (the heading the claim sits under, needed when there are no words), whose words (`vendor`, `vendor-files`, `us-government`, `checker`), page, file and
commit if it is a repository, date read. The build fails with a clear message if:

- a thing, setting or link has no vendor evidence, an ID doesn't exist, or a field is empty. "The vendor doesn't say" is a valid text, and is shown
- a setting breaks the undo rule, or a removal has no vendor entry for `limit` with a quote. A setting that can lock people out may have no known way back: the page says so
- a recommendation has no quote for it and isn't marked "ours", a checker's advice has no label, or a page from open files doesn't say so
- a class B item quotes more than two of the vendor's sentences in total, or any source of a class C or U vendor is not one of its open files

**Every shown claim has a source.** Each field a page shows needs an evidence entry of its own kind, from the vendor (`vendor` or `vendor-files`). Only `recommended` follows `advice_from`.
Kinds: a thing and its `when_note` need `reach`; `recommended` needs `recommendation` (`limit` if the advice is ours); `default`, `plan`, `who`, `existing`, `lockout`, `way_back`, `could_break`, `check` and `undo` need the entry of that name;
each smaller state, in a setting or a link's cut, needs a `limit` entry that applies to that thing, which also covers the limit's `with` list; a link's `before` and `after` need `link`.
`names_note` and `open_files.leaves_open` need `reach`, in the product's `evidence`. What "compromised" means is our scope and needs none.
**"The vendor doesn't say"** (that text only, with an optional full stop) is accepted in `default`, `who`, `existing`, `way_back`, `could_break`, `check` and in plan notes. Everywhere else a real source is needed.
A plan of `none` is exempt only when its note says that no page names a plan ("The vendor names no paid plan"). "Every plan" is a claim and needs `plan`. A `lockout` of null is not a claim.
**Quotes.** `reach`, `limit`, `default` and a vendor `recommendation` need an entry with the vendor's exact words. The one exception: a class B item that has already quoted its two sentences may use an entry without words.
Every entry without words needs `where`; the page shows it after the link, and the quote check lists it. Such an entry is shown as "Linked, not quoted" and counts no sentences. The other kinds may be a link alone.
**Our own reasoning.** `lockout`, `could_break`, `way_back`, `existing` and `check` may hold our reasoning or advice if the setting lists the field in `ours`. It still needs an entry of that field's kind that links the vendor page the reasoning rests on. The page labels it "our reading". Text that is neither on a vendor page nor rests on a linked one is removed.
A test (`test/sources.test.ts`) lists every field without a source as `file: field`. There is no list of known failures: the test fails until the data is fixed.

## 3. The reach rule

For every way in of every chosen product, "before" (the vendor's defaults) and "after" (every listed setting of the chosen products is in place). A thing is **full**, **smaller** or **out of reach**.

1. Start with the product's things for that way in. In "after", apply its settings to them.
2. Take each link between two chosen products. If at least one thing it `needs` is in the list, full or smaller, add what it `gives`. In "after", apply the link's own `cuts`.
   The settings of B don't count here unless the link names them, because an attacker who arrives by a link may get around them.
3. If a thing arrives more than once, the larger one counts. Repeat until nothing changes.
4. A link counts only if both sides are covered and chosen. If it starts at a group of products, the members that aren't covered are left out.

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

We switch on one change at a time, starting from the vendor's defaults, and count the lines it removes or makes smaller in all lists. Lines about a whole account come first. `/about` explains it.

- A line counts for a change if every source of that line, in that list, is removed or made smaller by it. What follows further down a chain isn't counted.
- Order: whole-account lines changed, then lines removed, then lines made smaller, then no paid plan, then no lockout risk, then ID. Changes that only work together stand as one entry, which counts what none of them does alone.
- With both products chosen, a setting with `same_as` and its target count and show as one entry, under the target's title, in the ranking and in "Do these first". "Every setting" keeps both, and reach doesn't change.
- A change that counts no line isn't ranked. In the example: separate administrator account (1 whole, removed), second sign-in step (the same, but it can lock people out),
  name the repository (4 smaller), main branch rule (1 smaller).
- **Do these first**, five lines at most, for people who read no further. The rule:
  1. One line protects the sign-in: "Protect the sign-in for AWS, GitHub and 3 more". It opens to one line per setting: first the ways back (`recovery`), then the `entry` settings without a paid plan. With one setting in all, the line is that setting. Without such an `entry` setting there is no such line.
  2. Then the ranking, without changes that consist of `entry` settings only. Changes that touch at least one `default` thing of their own product come before the others.
  3. A change is skipped if it shares a setting with a line above, or if the lines above already change every thing of its own product that it changes.
- Products are ordered by the longest "before" list among their ways in, then by name. It counts lines, not damage. No scores or percentages.

## 5. Pages

`/` (picker and results), `/products` (the covered products, with links), `/products/<id>` (one product, readable without JavaScript), `/about` (rules, sources, privacy, limits), error page. `/check`, `/check/` and `/check.html`, the old address of the picker, redirect to `/`.
A redirect keeps the part after `#`, so old shared links still open.

**Few words.** A page shows short lines. What explains a line opens on that line. Nothing is explained twice.

- **Picker**: one heading, one sentence, a search box and the products as tiles with checkboxes. One tap picks. Up to 24 products stand in one list. More stand in the seven groups, closed, with their categories inside, and the picked ones then also stand above the list, each with a way to remove it.
  A search looks at names, other names and vendors, ignores spaces and hyphens, and shows the other name it matched ("Gmail"). Without a result, one line says that no product here matches. Before the first pick the page has at most 90 words besides product names. Without JavaScript, it links to the products' own pages.
- **Results**: beside the picker, on a phone below it. A button at the bottom edge of a phone leads there, and a link before the tiles for the keyboard. They change with each pick, and a short message tells screen readers. With nothing picked, there is one line and a button that picks Google Workspace, GitHub and AWS as an example. In this order:
  1. *Do these first* (section 4), and under it the line that is always said.
  2. *What an attacker could reach*. One sentence says that all of it is in reach today with the vendor's defaults, and that the words show what is left once every setting is in place: **stays**, **gets smaller**, **goes away**. Then for each product and way in one short line per thing. "Your login" says whose login that is.
     A thing that isn't `default` says "in some setups". The same holds for what is reached through such a thing. "May shrink less without a paid plan" stands on a line of which more stays without a paid change. What is reached through a link is one closed line, that names the kind of connection and the number of things: "If GitHub uses a Google Workspace mailbox: 3 more things", "Through GitHub, if it is connected to AWS: 1 more thing".
     If other links lead to the same things, from any product in the list, that line names them too, three ways at most. Links with the same words share a line. If everything behind it is there in some setups only, the closed line says so. With more than three products, each product is closed at first.
  3. *Every setting*, by product, closed at first. In a product the order is that of "Do these first", then the ranking, then the rest, on its page too.
  4. Print, copy as Markdown, copy the link, remove all, and what the technical words mean.
- **What opens on a line**: for a thing, the condition, the path, what stays. For a link, its two sentences and its things. For a setting, the lockout warning first (with "The vendor doesn't say how to get back in." if the way back is unknown), then the recommended value and whose advice it is, which settings it only works together with, what it could break, the way back, plan, who can change it, existing access, how to check it, and a link to the sources. An unknown lockout, way back or existing access is always shown. The other unknowns are one line: "The vendor doesn't say: default, who can change it."
- **Marks before action**: a setting that can lock people out or stop a deploy says "can cut off access" on its line, before it is opened, on every page. So does a place that only names the setting. Paid plans have a mark, and settings for organizations only, unless all settings of that product are. In "Do these first", a change that does nothing for a `default` thing says "in some setups". The line for several sign-ins has the first mark if one of them has it.
- **Product page**: the same short lines. The vendor's exact words, the defaults and the connections open on theirs. A page built from open files says so at the top, and so do its results.
- **Print and copy** hold everything, opened.
- **No promises**: the site gives information and its sources, and guarantees nothing. The results, every page's footer, the printout and the copy say so. A test looks for promising words in our own texts.
- **Always said** with the results, in one line: we don't know your settings, products may be connected in ways that aren't listed, nothing here is a guarantee. The footer says that there is no connection to any vendor.
  The words "secure", "safe" and "complete" are never used about a result.
- **Privacy**: on `/` no analytics, no form element, no referrer, scripts and connections from this site only, no cookies or storage, the same page title always. The address after `#` holds the stack and is replaced on each pick. The page
  says that the browser's history keeps it and that a printout may show it. Both data files load for everybody. No prefetch. The error page has no analytics. Any other page that opens with a stack after `#` moves to `/` before analytics loads.
  So page views of `/` aren't counted: an analytics script there could see what is tapped.
  `no-referrer` must be a response header on `/`. A tag in the page isn't enough: without the header, a script on the next page can read the last address with its stack. Links from the results to a product page carry an anchor, and a visit with anything after `#` loads no analytics.
- **Search engines**: own title, description, canonical address, preview image and structured data that matches the visible text on every page, a sitemap with dates, clean internal links in the HTML.
- **Links**: links to other sites carry `utm_source=whatsmyblastradius`, `utm_medium=referral`, `utm_campaign=<kind of page>`. Our own get tags on click and drop them on arrival. The tags never depend on what is picked.
- **Licenses**: every quote from an open source names its license and links to it.
- **Highlight**: a source link opens at the quoted words (`#:~:text=`), or at the lines of a repository file at the saved commit.

## 6. Shared links

`/#1.` and then one code of two characters (`0-9A-Za-z`) per product, in ascending order. A code is given once to every product on the list and never changed or reused.
A code that isn't on the site, an odd length or an unknown version is reported on the page in one line, and the known codes still open. A product given twice counts once.

## 7. Limits and tests

First file (covered products, IDs as numbers, reach) 100 KB, second (texts) 800 KB, after `brotli -q 11`. Under 1,000 files, none over 25 MiB, 100 header rules (Cloudflare's docs, 26 December 2026).
Results for 649 made-up products within two seconds on a processor slowed down four times.

Tests: every build failure in section 2, with its message. The list against PRODUCTS.md. Reach worked out by hand for a set of stacks. "After" within "before", also with random data and cycles.
One, all and unlinked stacks. No product that isn't covered in the two files, the picker or the list of products. Share codes, also with 649 made-up products. Sizes. In a real browser: the same requests for two stacks, also with Enter in the search box, the headers of `/` in all its spellings, the redirect of `/check` with a stack, what the next page can read about the last one, no analytics where there may be none, print and copy,
phone width, keyboard, no JavaScript. The words that are never used. The quote check runs apart from the build and refuses every class C and U address.

**Covered** means: at least three things and three settings (or the page says that the source describes fewer), evidence for every item, and every quote found by the script.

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
