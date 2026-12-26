# whatsmyblastradius

Pick the products you use. [The site](https://whatsmyblastradius.pages.dev) shows what an attacker could reach if one of them is compromised, and which settings shrink that.

Most guides cover one product. This one covers the links between products, too: an app that was let into the company mailbox, a workflow on GitHub that can deploy to a cloud, a login that opens three other accounts.
It gives information and links to its sources. It makes no promises, and there is no guarantee that it is right, up to date or enough for you.
It is written for anyone with accounts worth protecting, not only for developers.

- **Free, without an account.** The site is static. What you pick stays in your browser: it stands after the `#` in the address, which browsers don't send to a server.
- **With sources.** Every line and every setting has a quote from the vendor's own documentation, word for word, with a link to it that highlights the words in browsers that can do that. If the advice is ours and not the vendor's, the page says so.
- **Honest about what's missing.** [PRODUCTS.md](PRODUCTS.md) lists 649 products and says for each whether it is covered, waiting, or can't be covered because of the vendor's terms. [GAPS.md](GAPS.md) lists what we couldn't confirm.

It doesn't look at your accounts and doesn't know your settings. It compares the vendors' defaults with every listed change in place.
It isn't connected with any vendor.

## How it works

| File or folder | What it is |
| --- | --- |
| [SPEC.md](SPEC.md) | The rules: what counts as reach, how changes are ranked, what the data looks like |
| [data/](data) | The product list and one folder for each covered product |
| [lib/](lib) | Data checks and the engine that works out the results in the browser |
| [src/](src) | The pages (Astro, Tailwind) |
| [scripts/](scripts) | The quote check, and the script that writes the tables of PRODUCTS.md |
| [SOURCES.md](SOURCES.md) | What each vendor's terms allow, and which pages we used |
| [DECISIONS.md](DECISIONS.md), [REVIEW.md](REVIEW.md) | What was decided and why, and what the reviews found |

No AI model runs on the site. The data files and the code were written with AI models, and each batch is checked by a script that looks for every quote on its page and by a separate review.
Vendors change their products and pages. The vendor's page counts.

## Run it locally

You need Node.js 22.23.4 or newer.

```sh
npm install
npm run check                              # types, tests and build
npx playwright install chromium            # once, for the browser tests
npm run test:browser
npm run quotes -- --product github         # looks for GitHub's quotes on their pages
npm run dev                                # http://localhost:4321
```

[DEPLOY.md](DEPLOY.md) explains the production setup.

## Report a problem

- **A wrong quote, a wrong claim or a missing link:** open an issue with a link to the vendor's page. Please leave out anything secret, and don't describe your own setup.
- **A security problem in this site:** report it privately, as described in [SECURITY.md](SECURITY.md).

## License

This project has no open-source license. You are welcome to read the code, but all rights are reserved. The quotes belong to their sources, see [data/NOTICE.md](data/NOTICE.md).
