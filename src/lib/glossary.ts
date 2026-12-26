/** Technical words, explained where a page uses them. Pure. */
export const GLOSSARY: [term: string, match: RegExp, meaning: string][] = [
  ["compromised", /compromis/i, "Somebody else got in and can act with that access."],
  ["AI agent", /\bagents?\b/i, "An AI program that acts for you, for example by running commands or changing files."],
  ["API key", /\bAPI keys?\b/i, "A long password that lets one program use a service."],
  ["access key", /\baccess keys?\b/i, "A pair of codes that lets a program sign in to a cloud."],
  ["branch", /\bbranch(es)?\b/i, "A separate line of work on code. The live branch is the one that is used."],
  ["domain-wide delegation", /domain-wide delegation/i, "Lets one program read every person's data in your company, without asking each of them."],
  ["organization", /\borganizations?\b/i, "The shared company account that people belong to."],
  ["OAuth app", /\bOAuth\b/i, "Another service you let into an account, usually by pressing “Allow”."],
  ["passkey", /\bpasskeys?\b/i, "A sign-in without a password, kept on your phone, computer or security key."],
  ["repository", /\brepositor(y|ies)\b/i, "A folder that holds the code or files of one project, with their history."],
  ["role", /\broles?\b/i, "A named set of rights that can be given to a person or a program."],
  ["root user", /\broot (user|access key|login|email)\b/i, "The first login of a cloud account. It can do everything."],
  ["scope", /\bscopes?\b/i, "One named permission, such as “read your calendar”."],
  ["service account", /\bservice accounts?\b/i, "A login made for a program, not for a person."],
  ["single sign-on", /single sign-on|\bSSO\b|company sign-in|sign(s|ing)? in (to [^.]{0,40})?with/i, "One login that opens other services, such as “Sign in with Google”."],
  ["token", /\btokens?\b/i, "A long password made for a program. Whoever holds it can use it."],
  ["two-factor authentication", /two-factor|2-step|\bMFA\b|\b2FA\b|second (sign-in )?step/i, "A second proof besides the password, such as a code on your phone or a security key."],
  ["bucket", /\bbuckets?\b/i, "A folder for files in a cloud."],
  ["deploy", /\bdeploy(s|ing|ment)?\b/i, "Put a new version of a website or program into use."],
  ["S3", /\bS3\b/, "Amazon's file storage."],
  ["SSH key", /\bSSH\b/, "A key file that lets a computer sign in to another one."],
  ["webhook", /\bwebhooks?\b/i, "A message one service sends to another when something happens."],
  ["workflow", /\bworkflows?\b/i, "Steps that run by themselves, for example to test and publish code."],
  ["workload identity", /workload identit/i, "Lets a program in one service use another without a stored password."],
];

export const wordsIn = (text: string): [string, string][] => GLOSSARY.filter(([, match]) => match.test(text)).map(([term, , meaning]) => [term, meaning]);
