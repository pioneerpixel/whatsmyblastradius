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
