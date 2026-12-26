# Reviews

What an independent review found in each batch before it went online, and what was done. The newest batch is on top. Blockers come first, then what should be fixed, then notes.

The reviewers are AI models that didn't write the data, the code or the spec. The first one checked GitHub, Google Workspace, AWS and DigitalOcean. The second one checked Azure, Entra ID, Google Cloud, Cursor and the site itself.

## Batch 1

### First review

**Blockers**, all fixed:

1. A Google Workspace login is the same Google account in Google Cloud, but only the super administrator's rights were linked. The everyday login has its own link now.
2. Several links left out ways in: an installed app that may change code, a service account key, AWS keys and roles, a DigitalOcean token or coworker. They are added. Checking them, we also added Azure's owners and outside systems to the link to Google Cloud.
3. The site said that a new coworker at GitHub can change code. New members can only read. The two lines now say "only if the coworker has write access".
4. The way back for Google's 2-Step Verification doesn't work for administrators. It says so now, and names what does.
5. With read-only workflow tokens, a hijacked workflow at GitHub still reads the stored keys. The line and what stays now say so.
6. A required review at GitHub can lock out a team of one, and an old approval could cover new code. Both are in the text now.

**Should be fixed**, all done:

- Google Workspace: don't use the everyday mailbox to recover the administrator account. Files shared outside can still be downloaded.
- AWS: the permissions boundary must also protect other administrators' passwords and keys. The root user gets an email address used for nothing else.
- GitHub: what a classic token still reaches, and which SSH keys stop when apps need approval.
- DigitalOcean: a coworker's rights depend on the role, and storage keys must be replaced after a role change.
- Links that were missing: keys for AWS and Google Cloud stored in GitHub are added. The others are in [GAPS.md](GAPS.md).

**Notes**: making a public GitHub repository private can end its protection, an owner must turn on two-factor authentication before requiring it, passkeys may be saved in a Google account, and one kind of AWS policy always refuses a user with a boundary. All are in the texts now.
