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

### Second review

**Blockers**, all fixed:

1. With Entra ID, the site said that Cursor goes out of reach. It doesn't: any everyday work login signs in there. Entra ID now has a line for the login itself, and nothing removes it.
2. The roles that an everyday Entra login holds in Azure were missing. That link is there now. The hand-worked results that had locked in the wrong answer were worked out again.
3. A coworker who is Global Administrator can take over Azure too. That link is there now.
4. A coworker's own account (mail, files, signing in elsewhere) was missing for Google Workspace and Entra ID. It is there now, with the links that follow from it.
5. Cursor's AI agent reads files outside the project by default. The site said only "files in your project". There is a line and a setting for it now.
6. Company sign-in at Cursor can lock out a whole team. The site says so now, and how to prepare.
7. The site named no licenses. Each quote from an open source now names its license and links to it, and a test checks that.

**Should be fixed**, all done:

- Site: the print view, the search ("digital ocean", "git hub"), the names of the settings that keep people out, a way to jump to what to do first, conditions in the copied text, and numbers in the share image that match the example.
- Source links: on 18 of 295 pages that could be checked, the wrong words were highlighted. The links now carry more words of the quote.
- Data: warnings about deploys that fail (Azure delete locks), about what a removed key or app stops, and advice that contradicted other advice. What we couldn't support is in [GAPS.md](GAPS.md).

**Notes**: wording, credits in [data/NOTICE.md](data/NOTICE.md), and one constraint at Google Cloud that is now named exactly. Only the checker has a content security policy, because the other pages hold nothing private.

### Recheck

A third reviewer checked all 13 blockers again. They are fixed. It found one new blocker, and we fixed that too:

1. Three coworker lines (creating projects at Google Cloud, registering apps and inviting guests at Entra ID) were called out of reach, although the people you name keep the right. They are "smaller" now.

It also found quotes that were missing next to a claim, a setting whose name said more than its source, sentences that sounded like a promise, a ranking that put a weaker change first, and gaps that weren't listed. All of that is corrected or listed in [GAPS.md](GAPS.md).

A second recheck, by a fourth reviewer, went through every line that is called out of reach. One had no source for it: that a separate administrator account ends access to everybody's calendars and data at Google Workspace. Two rounds are our limit, so we took that line out and listed it in [GAPS.md](GAPS.md). It also shortened two sentences about Entra ID to what their quotes say. Nobody has reviewed these last changes again. They only remove claims.
