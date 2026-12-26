# Batch 1

GitHub, Google Workspace, AWS, Azure, Microsoft Entra ID, Google Cloud, Cursor (now Grok Build), DigitalOcean.

**Compromised, where it differs.** GitHub: an owner of an organization. GitHub has one login per person, so everyday work and ownership share it, and no setting shrinks the login's list.
AWS: the root user, the login an account starts with. Azure: the owner of a subscription. Cursor: the person using it. Its way in "app" is the AI agent itself, misled by something it reads.

The IDs are fixed. Data agents drop an item that no source supports, and say so. They add nothing without asking the lead. **W** marks a thing that covers the whole account.

## Things

| Product | Way in | Things |
| --- | --- | --- |
| github | login | `login-account` signing in elsewhere with GitHub, `login-code` W every repository, `login-people` W members, rights and rules (restores every setting) |
| | key | `key-classic-token` W, if-made: every repository its owner can open |
| | app | `app-org-data` older: private data through an app a member approved. `app-installed-repos` if-made: an app installed for all repositories. `app-propose-code` if-made: read code, make branches and pull requests. `app-read-code` if-made. `app-workflow-write` older: a hijacked workflow changes code |
| | staff | `staff-main-branch` code straight into the live branch, `staff-workflow-secrets` passwords and keys stored for workflows |
| google-workspace | login | `login-account` own mail and files, and "sign in with Google". `login-admin` W users, passwords and settings |
| | app | `app-user-data` the data of a person who allowed an app. `app-domain-wide` W, if-made: everybody's data through one program |
| | staff | `staff-account` a coworker's mail, files and sign-in elsewhere. `staff-shared-files` files shared outside |
| aws | login | `login-everything` W every service and file. `login-root-only` W closing the account, changing its root login. `login-assigned` if-made: what the company sign-in opens |
| | key | `key-root` W, if-made. `key-long-lived` if-made: everything that user may do |
| | app | `app-role` if-made: what a role given to another system may do |
| | staff | `staff-admin` W, if-made: a coworker with AdministratorAccess. `staff-public-files` older: storage opened to everybody |
| azure | login | `login-resources` W everything in the subscription. `login-grant` W giving others access (restores `login-resources`) |
| | app | `app-contributor` W, if-made: a program that changes and deletes everything. `app-outside` if-made: what an outside system was given |
| | staff | `staff-owners` W, if-made: further owners |
| entra | login | `login-account` signing in to other products. `login-directory` W almost every setting. `login-azure` W taking over every Azure subscription |
| | app | `app-consent` the data of a person who allowed an app |
| | staff | `staff-account` signing in elsewhere as a coworker. `staff-directory` reading people and groups. `staff-register-apps`. `staff-invite` outsiders. `staff-global-admins` W, if-made |
| google-cloud | login | `login-projects` W everything in the projects. `login-grant` W giving others access (restores `login-projects`) |
| | key | `key-service-account` if-made. `key-api` if-made: an API key without limits |
| | app | `app-default-editor` W, older: a program that changes its whole project. `app-outside` if-made |
| | staff | `staff-create-projects` new projects and billing accounts |
| cursor | login | `login-cloud-secrets` if-made. `login-repos` if-made: code that cloud agents may open |
| | app | `app-commands` if-made (Run Everything): any command on your computer. `app-project-files` files in the project, also with passwords. `app-files-anywhere` files anywhere on the computer. `app-tools` if-made: outside tools. `app-cloud-secrets` if-made. `app-send-out` sending data anywhere from a cloud agent |
| digitalocean | login | `login-resources` W servers, databases and files. `login-billing`. `login-team` W |
| | key | `key-full-token` W, if-made. `key-all-buckets` if-made |
| | staff | `staff-full` W a member can change and delete everything |

## Settings

"→ removed" or "→ smaller". "Existing" means that old keys or permissions must be cleaned up too.

- **github**: `restrict-classic-tokens` (`key-classic-token` → smaller: personal repositories stay). `approve-oauth-apps` (`app-org-data` → smaller). `selected-repositories` (`app-installed-repos`, `app-propose-code`, `app-read-code` → smaller).
  `read-only-workflow-token` (`app-workflow-write` → smaller: a workflow file can ask for more). `environment-reviewers` (`staff-workflow-secrets` → smaller: only secrets of that environment; private repositories need Enterprise).
  `main-branch-rules` (`staff-main-branch` → smaller; private repositories need a paid plan). `require-2fa` (entry). `token-lifetime` (time)
- **google-workspace**: `separate-admin-account` (`login-admin` → removed). `review-apps` (`app-user-data` → smaller, existing). `narrow-domain-wide` (`app-domain-wide` → smaller). `limit-outside-sharing` (`staff-shared-files` → smaller).
  `require-2-step` (entry). `second-approval` (`login-admin` → smaller, if the page supports it). `second-super-admin` (recovery). `cloud-session-length` (time)
- **aws**: `stop-using-root` (`login-root-only` → removed). `narrow-everyday-rights` (`login-everything` → smaller, only with `stop-using-root`; `login-assigned` → smaller). `no-root-key` (`key-root` → removed). `temporary-credentials` (`key-long-lived` → removed, existing).
  `permissions-boundary` (`staff-admin` → smaller, only if the boundary forbids changing itself). `block-public-access` (`staff-public-files` → smaller). `name-the-outside-system` (`app-role` → smaller). `root-mfa` (entry)
- **azure**: `narrow-everyday-role` (`login-resources` → smaller, `login-grant` → removed; keep another owner). `fewer-owners` (`staff-owners` → smaller). `narrow-program-roles` (`app-contributor` → smaller). `delete-lock` (`app-contributor` → smaller: not data inside storage).
  `name-the-outside-system` (`app-outside` → smaller). `just-in-time` (`login-resources`, `login-grant` → smaller, with approval, paid)
- **entra**: `separate-admin-account` (`login-directory`, `login-azure` → removed). `limit-app-consent` (`app-consent` → smaller, existing). `limit-app-registration` (`staff-register-apps` → smaller). `limit-invitations` (`staff-invite` → smaller). `fewer-global-admins` (`staff-global-admins` → smaller).
  `security-defaults` (entry). `emergency-accounts` (recovery). `just-in-time` (`login-directory`, `login-azure` → smaller, with approval, paid)
- **google-cloud**: `no-basic-roles` (`login-projects` → smaller, only with `separate-org-admin`). `separate-org-admin` (`login-grant` → removed). `no-service-account-keys` (`key-service-account` → removed, existing). `no-automatic-editor` (`app-default-editor` → smaller, existing).
  `restrict-api-keys` (`key-api` → smaller). `remove-project-creator` (`staff-create-projects` → smaller). `name-the-outside-system` (`app-outside` → smaller). `require-2-step` (entry)
- **cursor**: `ask-before-running` (`app-commands` → smaller: the vendor calls it no security boundary). `ignore-file` (`app-project-files` → smaller: commands and outside tools still read them). `stay-in-project` (`app-files-anywhere` → smaller). `limit-outside-tools` (`app-tools` → smaller, Enterprise). `runtime-secrets`, `http-secrets` (`app-cloud-secrets` → smaller).
  `cloud-network-allowlist` (`app-send-out` → smaller). `company-sign-in` (entry, paid)
- **digitalocean**: `custom-token-scopes` (`key-full-token` → smaller, existing). `limited-storage-keys` (`key-all-buckets` → smaller, existing). `narrower-roles` (`staff-full` → smaller). `require-secure-sign-in` (entry). `token-expiry` (time)

## Links

"Workflow things" are `github/login-code`, `github/staff-main-branch`, `github/key-classic-token`, `github/app-installed-repos`, `github/app-propose-code` and `github/app-workflow-write`.

| File | Needs any of | Gives | Cuts |
| --- | --- | --- | --- |
| github to aws, workflow identity | workflow things | `aws/app-role` | `aws/name-the-outside-system` → smaller |
| github to google-cloud, workflow identity | workflow things | `google-cloud/app-outside` | `google-cloud/name-the-outside-system` → smaller |
| github to azure, workflow identity | workflow things | `azure/app-outside` | `azure/name-the-outside-system` → smaller |
| github to digitalocean, stored token | workflow things, `github/staff-workflow-secrets` | `digitalocean/key-full-token` | `digitalocean/custom-token-scopes` → smaller |
| github to aws, stored key | workflow things, `github/staff-workflow-secrets` | `aws/key-long-lived` | `aws/temporary-credentials` → removed |
| github to google-cloud, stored key | the same | `google-cloud/key-service-account` | `google-cloud/no-service-account-keys` → removed |
| github to digitalocean, sign-in | `github/login-account` | all `digitalocean/login-` things | none: secure sign-in accepts GitHub |
| digitalocean to github, App Platform | `digitalocean/login-resources`, `digitalocean/staff-full`, `digitalocean/key-full-token` | `github/app-read-code` | none |
| cursor to github, GitHub app | `cursor/login-repos`, `cursor/app-send-out` | `github/app-propose-code` | `github/selected-repositories` → smaller |
| cursor to aws, agent identity | `cursor/login-cloud-secrets`, `cursor/login-repos`, `cursor/app-send-out` | `aws/app-role` | `aws/name-the-outside-system` → smaller |
| cursor to google-cloud, agent identity | the same | `google-cloud/app-outside` | `google-cloud/name-the-outside-system` → smaller |
| cursor to azure, agent identity | the same | `azure/app-outside` | `azure/name-the-outside-system` → smaller |
| google-workspace to google-cloud, same accounts | `google-workspace/login-admin` | `google-cloud/login-grant`, `google-cloud/login-projects` | `google-workspace/separate-admin-account` → removed |
| google-workspace to google-cloud, the everyday login | `google-workspace/login-account` | `google-cloud/login-projects`, `google-cloud/login-grant` | `google-cloud/separate-org-admin` → grant removed. With `google-cloud/no-basic-roles` → projects smaller |
| google-cloud to google-workspace, domain-wide delegation | `google-cloud/login-projects`, `google-cloud/app-default-editor`, `google-cloud/key-service-account` | `google-workspace/app-domain-wide` | `google-workspace/narrow-domain-wide` → smaller |
| google-workspace to github, sign in with Google | `google-workspace/login-account` | all `github/login-` things | `github/require-2fa` → smaller: a passkey saved in the Google account still opens it |
| google-workspace to github, password reset by email | `google-workspace/login-account` | all `github/login-` things | `github/require-2fa` → smaller, for the same reason |
| google-workspace to aws, password reset by email | `google-workspace/login-account` | `aws/login-everything`, `aws/login-root-only` | `aws/root-mfa` → smaller: the mailbox and the phone together still open it |
| google-workspace to digitalocean, sign in with Google | `google-workspace/login-account` | all `digitalocean/login-` things | none: secure sign-in accepts Google |
| google-workspace to github, a coworker's login | `google-workspace/staff-account` | both `github/staff-` things | `github/require-2fa` → smaller. `github/main-branch-rules` and `github/environment-reviewers` → smaller, one thing each |
| google-workspace to digitalocean, a coworker's login | `google-workspace/staff-account` | `digitalocean/staff-full` | `digitalocean/narrower-roles` → smaller |
| google-workspace to google-cloud, a coworker's login | `google-workspace/staff-account` | `google-cloud/staff-create-projects` | `google-cloud/remove-project-creator` → smaller |
| google-workspace to aws, company sign-in | `google-workspace/login-account`, `google-workspace/staff-account` | `aws/login-assigned` | `aws/narrow-everyday-rights` → smaller |
| google-workspace and entra to cursor, company sign-in | the `login-account` and `staff-account` things of both | all `cursor/login-` things | none |
| entra to azure, the everyday login | `entra/login-account` | all `azure/login-` things | `azure/narrow-everyday-role` → grant removed, resources smaller. `azure/just-in-time` → smaller |
| entra to azure, a coworker who is Global Administrator | `entra/staff-global-admins` | all `azure/login-` things | none: those you keep can still do it |
| entra to azure, a coworker's login | `entra/staff-account` | `azure/staff-owners` | `azure/fewer-owners` → smaller |
| entra to azure, elevated access | `entra/login-azure` | all `azure/login-` things | `entra/separate-admin-account` → removed. `entra/just-in-time` → smaller |
| aws and azure to google-cloud, workload identity | every AWS thing except `login-root-only` and `staff-public-files`, `azure/login-resources`, `azure/app-contributor`, `azure/app-outside`, `azure/staff-owners` | `google-cloud/app-outside` | `google-cloud/name-the-outside-system` → smaller |

Left out: Google sign-in for Entra guests (the page is about Gmail users), and a repository file that adds to Cursor's list of commands that run without asking (no page describes it as a connection to GitHub).

## Changed while building

The pages didn't support everything above. [GAPS.md](../GAPS.md) says why items were left out.

- google-workspace: `second-approval` is out. `staff-shared-files` and `app-user-data` are "if-made", because the first has no stated default and the second needs somebody to allow an app.
- aws: `staff-public-files` is "if-made" and about S3 storage only.
- cursor: `app-send-out` is "if-made", because only cloud agents do it.
- digitalocean: `staff-full` is "if-made", because no page says which role a new member gets.
- github: `staff-main-branch` and `staff-workflow-secrets` are "if-made", because new members can only read.
- google-workspace: `login-everyones-data` (everybody's calendars and data) is out, because no page says that it goes away with the administrator role.
