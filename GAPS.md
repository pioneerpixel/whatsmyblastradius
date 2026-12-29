# Gaps

What the site leaves out or can't say, and why. Products that aren't covered at all are in [PRODUCTS.md](PRODUCTS.md).

## A source for every shown field (28 December 2026)

Every field on the site now links to a vendor page, or says "The vendor doesn't say". These are the fields that say it, and what we didn't find.

| Product | What the vendor doesn't say, or we didn't find |
| --- | --- |
| Most products | The default of many settings. Each product page shows which |
| AWS | Who may make the change, in four settings: naming the outside system, narrowing everyday rights, a permissions boundary and temporary credentials. What MFA on the root user can break |
| Entra ID and Microsoft 365 | For emergency accounts: what they can break and how to get back in. Microsoft 365 also doesn't say how to check them or what happens to existing accounts |
| OpenAI | For two-factor: what it does to people already signed in, what it can break, how to get back in and where to check it. Who may name the outside system, make short-lived access or set the spend limit |
| OpenAI Codex | The same four for two-factor. The default for internet access in the cloud |
| Claude | Who may set workspace limits. What narrowing a role or naming the outside system does to keys and rules already there. The role table is on the help center, which we don't read, so the roles come from the Admin API page |
| DigitalOcean | Which role may make tokens and storage keys |
| Cloudflare | What requiring two-factor does to people already signed in |
| Cursor | Who may change the ignore file and saved secrets. What the list of outside tools and saved secrets can break. What company sign-in and the list of outside tools do to what is already there |
| Slack | What a second owner changes, how to undo it and where to check it. What approving invitations does to people already invited. Who may turn on token rotation |
| Google Workspace | What requiring two-step does to people already signed in. What a second super administrator changes, and what it can break |
| npm | Who may stop tokens from publishing |
| Docker Hub | Whether two-factor is off by default |
| Azure | That narrowing a program's role can lock people out rests on a page about the Contributor role, read our way |

## Batch 3

### Left out

| Product | What | Why |
| --- | --- | --- |
| Stripe, PyPI | A link from the mailbox (password reset) | The Stripe page was not found. PyPI requires two-factor for every account, so the mailbox alone doesn't get in |
| Zoom | Password reset and "sign in with Google" links, and the setting that limits admin roles | No page we could open names them. Zoom's help center needs JavaScript |
| Adobe | The setting that limits admin roles; approval of app integrations; blocking social sign-in | No thing in our list gets smaller from the first. The other two were seen, not written |
| Claude Code | Links from Claude API and from Slack | No page describes the first. The page says the earlier Claude Code in Slack is retired |
| GitHub Copilot | `approve-workflow-runs` | No thing gets smaller from it |
| Claude Code, Zoom | Settings seen but not written | Saved cloud keys that Claude Code can read; automatic sign-out and enforced single sign-on at Zoom |
| Discord | Two-factor sign-in for your own account | The open docs only point to the help center, so no page we use says how to turn it on or get back in |

### Open questions

| Product | What |
| --- | --- |
| Adobe | Its terms could not be read by script (the page needs a browser), and SOURCES.md says scraping is barred. The help pages answered a robots-respecting request. A person should confirm the terms |
| Stripe | The support pages on requiring two-step need JavaScript, so the default is "The vendor doesn't say" |
| Zoom | That two-factor sign-in is free rests on a Zoom blog post. No documentation page we can open says it |
| Adobe | No page we read names the plans that have the Admin Console settings, so their plan says "The vendor doesn't say" |

## Batch 1

### Left out

| Product | What | Why |
| --- | --- | --- |
| Google Workspace | A line for everybody's calendars and data, which a super administrator can open | No page we found says what an everyday account still sees after it loses the administrator role. Coworkers may share calendars and files with it. The line about managing the organization stays |
| Google Workspace | A second administrator has to approve changes ("Multi-party approval") | The page doesn't say that switching it off needs a second person too. Without that, an attacker with the login could switch it off first. It also covers only some changes, on some editions |
| DigitalOcean and GitHub | A setting that limits what App Platform may read on GitHub | No page we opened says how the access is given, so we can't say that choosing repositories limits it |
| GitHub and Cursor | A file in a repository that adds to the list of commands Cursor runs without asking | The page describes the file, not a connection to GitHub |
| Google Workspace and Entra ID | Guests who sign in with Google | The page is about Gmail users, not about company accounts |
| Password reset by email, other than for AWS and GitHub | A link from the mailbox to nearly every other product | We only show it where a vendor's page describes it for somebody who isn't signed in. DigitalOcean's page names a reset by email, but only inside the control panel; the link through signing in with Google covers the same lines. This is the biggest known gap: whoever reads your email can often reset other passwords |
| Google Workspace and Entra ID | An administrator who sets a new password for a coworker and signs in to other products as that coworker | The site follows one person's login. It says that the administrator login controls users and passwords |
| GitHub and DigitalOcean | A coworker who signs in to DigitalOcean with GitHub | The list shows this only for your own login |
| Google Workspace and GitHub | A coworker who is also a super administrator or an owner | The coworker list shows an ordinary coworker |
| Google Workspace and GitHub | A coworker's GitHub password reset through their mailbox | The list shows this only for your own login |
| GitHub and DigitalOcean | Changed code that App Platform puts online by itself | The page says that an app can redeploy when its branch changes. We have no line at DigitalOcean for "the app you run there" yet |
| GitHub and Azure | An Azure password stored in GitHub for workflows | The page says that such passwords can be stored, not what they open. The links to AWS and Google Cloud are there |
| Cursor and AWS | AWS keys entered in Cursor's settings to use its models | The page doesn't say whether somebody with the login can read the key back |
| Entra ID | Company sign-in with Entra ID at AWS, GitHub, DigitalOcean and Google Cloud | Only the links to Azure and Cursor are there so far |
| Azure | Keys of storage accounts, and passwords of programs (client secrets) | There is no list for stolen keys at Azure yet |
| GitHub | SSH keys, deploy keys and fine-grained tokens | The list of keys shows the widest kind, the classic token |
| Google Workspace | The same link from an app or a program that may read a mailbox | The pages on resets speak of the person who gets the email. An app that may read all mail could read that one too |

### Open questions

| Product | What the vendor doesn't say, or we didn't find |
| --- | --- |
| GitHub | What requiring two-factor authentication does to tokens and apps that already have access |
| DigitalOcean | What secure sign-in does to API tokens. The rights of the Member role stand only in a table |
| Google Workspace | The defaults for sharing files outside, for domain-wide delegation and for the length of Google Cloud sessions |
| Google Workspace, Google Cloud, GitHub, AWS | Most pages name no plan. The site then says that the page names no paid plan, not that the setting is free |
| Azure | Whether an approver can approve their own request for a role on Azure resources. The page about Entra roles says no |
| Azure | A newer kind of federated credential, in preview, may allow patterns instead of one exact name |
| Cursor | Which mode is the default for commands. One page says that every terminal command needs approval, another calls Auto-review the default |
| Cursor | A way back if company sign-in stops working, and whether a saved key can change its type |
| Cursor | The defaults of the list of allowed outside tools and of company sign-in, and what that list can break |
| GitHub | A plain sentence that says who may change the live branch if no rule protects it. The page says that people with write access push to a project, and that a rule can stop them |
| GitHub, Google Cloud, Azure | Whether every app that may change code can also change the workflow files. We only say that it can change the code a workflow runs |

## Batch 2

### Left out

| Product | What | Why |
| --- | --- | --- |
| Docker Hub | A link from a mailbox (password reset) | The pages show reset emails only for somebody already signed in. We found no forgotten-password page |
| Docker Hub and GitHub | Docker Hub's automated builds reading the repositories | Docker calls the feature deprecated |
| Entra ID and ChatGPT | Signing in to ChatGPT with an Entra account | No page we read names it |
| ChatGPT and Microsoft 365 | A connected app for Microsoft 365 | No page we read names one |
| ChatGPT and GitHub | A GitHub setting that limits the connected app | No page says that the app is a GitHub App, so we don't say that choosing repositories limits it |
| Microsoft 365 | Chats in the lines about an account | The page we found names mail, SharePoint and OneDrive |
| Claude | Anything from the help center, such as signing in by an email link | The consumer terms rule out automated reading of that site |
| Domains and DNS | A link from whoever controls your domain to your mail | No page we read describes it. Whoever controls a domain's DNS can often redirect its mail |
| Google and Microsoft to OpenAI | The API organization behind the same Google or Microsoft login | No page we read says that ChatGPT and the API platform are one login, so only the ChatGPT account is linked |
| Google Workspace and Microsoft 365 to OpenAI | A coworker's login making API keys | The same reason |
| Google Cloud to Claude and OpenAI | A service account key as the way in | No page we read supports it, and OpenAI's page says not to make keys for this |
| Claude | Chats and connected apps at claude.ai | Only the Console and the API are covered |
| Claude | An IP allowlist also shrinking an outside system's short-lived access | Not worked in. The page lists it for some endpoints |
| OpenAI | Stored files and conversations in the line about the organization login | Not worked in |

### Open questions

- Cloudflare's GitHub app: no page states what permission it has, so it only shows reading the code.
- Cloudflare Workers: that somebody who can change a Worker gets what the Worker was given in Google is our reading of the pages.
- npm: the vendor says tokens can't publish directly from January 2027. The token texts need a new look then.
- Codex cloud: the default for internet access in the current product isn't stated.
- Slack with Google company sign-in: Slack's page says it turns its own second step off for a connected account.

### Taken out after the recheck

| Product | What | Why |
| --- | --- | --- |
| Docker Hub | A company sign-in setting | Docker's pages contradict each other on whether anybody gets in while the sign-in provider is down, so we can't name a way back |
| GitHub, Google Workspace and Cloudflare | Signing in to Cloudflare with a GitHub or Google account | The two work differently: a GitHub login with the same verified email address may be enough, and Google only opens an account made with it. To be written as two links |
| OpenAI Codex | A setting that stops Codex reading files outside the project | Commands approved to run outside the sandbox aren't held by it, and it works against two other settings. The line stays, and no setting shrinks it |
| Cloudflare and npm | A coworker's mailbox resetting their password | Only your own mailbox is linked so far |

