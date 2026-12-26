# Decisions

What was decided, why, and what was ruled out. Newest last.

| Date | Decision | Why | Ruled out |
| --- | --- | --- | --- |
| 2026-12-26 | Build it, although How to Harden has about 300 free guides | It covers products one by one, for security engineers. It has no way to combine products, no reach, and no checked quotes | Stopping |
| 2026-12-26 | Four ways in (login, key, app, coworker), each with its own list | They are different attackers. In one list, limiting a token would seem to help against somebody who has the login | One list per product |
| 2026-12-26 | A setting removes a thing or makes it smaller. "Removed" needs a quote | A narrower right is still a right. The first draft let narrowed things disappear, which promised far too much | Counting every setting as a removal |
| 2026-12-26 | The undo rule, for logins and coworkers | An administrator can switch most settings back, so for the main login only moving rights away or a second person helps | Trusting every setting |
| 2026-12-26 | What arrives by a link shrinks only through that link's own cuts | Somebody who arrives from outside may get around the settings of the product they arrive in | Applying all settings everywhere |
| 2026-12-26 | A link names what an attacker needs to use it, and what it gives | A chain then goes on only if it really can | Chains that always go on, or never |
| 2026-12-26 | Second sign-in steps stand above the top ten. They count there only where they cut a link | They keep people out, and don't shrink what somebody inside reaches | Pretending that they shorten the list |
| 2026-12-26 | Links to other sites carry UTM tags. Our own links get them on click only | Requested. Tagged addresses in the HTML would give search engines two addresses for one page | Tags in the HTML of our own links |
| 2026-12-26 | Cloudflare Web Analytics is the only analytics | It doesn't log query strings, so it can't show UTM tags. The sites we link to can see them in their own analytics | A second analytics service, or a server that counts |
| 2026-12-26 | One package instead of workspaces | There is no API and no worker, so nothing to separate | The three workspaces of WhatsToPatch |
| 2026-12-26 | The deploy token is a secret of the repository, not of a protected environment | Asked for that way. Only the deploy step sees it, and it can only edit Pages | Moving it later would need a new token |
| 2026-12-26 | Microsoft's quotes come from its open repositories, and the links lead to the readable pages made from them | Only the repositories carry an open license. The readable page can highlight the quoted words | Linking raw files |
| 2026-12-26 | Changes that only work together count only what none of them does alone | Counting everything twice would put the pair above its own parts | One entry for the whole effect |
| 2026-12-26 | Known vulnerabilities stay on [WhatsToPatch](https://whatstopatch.pages.dev), our other site. Where both sites have a page for a product, its page here gets one link | Reach through settings and holes in software are different questions, with different data that ages at a different speed. No product of batch 1 is on both sites | Copying its data, or a link on the results page |
| 2026-12-26 | The site makes no promises and gives no guarantees, only information and its sources | Settings, products and pages change, and we don't know anybody's setup. A test looks for promising words | A disclaimer on one page only |
