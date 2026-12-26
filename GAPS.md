# Gaps

What the site leaves out or can't say, and why. Products that aren't covered at all are in [PRODUCTS.md](PRODUCTS.md).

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
