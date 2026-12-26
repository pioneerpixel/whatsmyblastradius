# Gaps

What the site leaves out or can't say, and why. Products that aren't covered at all are in [PRODUCTS.md](PRODUCTS.md).

## Batch 1

### Left out

| Product | What | Why |
| --- | --- | --- |
| Google Workspace | A second administrator has to approve changes ("Multi-party approval") | The page doesn't say that switching it off needs a second person too. Without that, an attacker with the login could switch it off first. It also covers only some changes, on some editions |
| DigitalOcean and GitHub | A setting that limits what App Platform may read on GitHub | No page we opened says how the access is given, so we can't say that choosing repositories limits it |
| GitHub and Cursor | A file in a repository that adds to the list of commands Cursor runs without asking | The page describes the file, not a connection to GitHub |
| Google Workspace and Entra ID | Guests who sign in with Google | The page is about Gmail users, not about company accounts |
| Password reset by email, other than for AWS and GitHub | A link from the mailbox to nearly every other product | We only show it where a vendor's page describes it. This is the biggest known gap: whoever reads your email can often reset other passwords |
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
| Cursor | The defaults of the list of allowed outside tools and of company sign-in, and what that list can break |
| GitHub | A plain sentence that says who may change the live branch if no rule protects it. The page says that people with write access push to a project, and that a rule can stop them |
| GitHub, Google Cloud, Azure | Whether every app that may change code can also change the workflow files. We only say that it can change the code a workflow runs |
