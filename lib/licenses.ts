/** The license of each open source of quotes, shown next to every quote. */

export interface License {
  name: string;
  url: string;
}

const BY: License = { name: "CC BY 4.0", url: "https://creativecommons.org/licenses/by/4.0/" };
const BY_SA: License = { name: "CC BY-SA 4.0", url: "https://creativecommons.org/licenses/by-sa/4.0/" };
const APACHE: License = { name: "Apache 2.0", url: "https://www.apache.org/licenses/LICENSE-2.0" };
const PG: License = { name: "PostgreSQL License", url: "https://www.postgresql.org/about/licence/" };
const CC0: License = { name: "CC0 1.0", url: "https://creativecommons.org/publicdomain/zero/1.0/" };

/** Start of the address, and its license. `null`: no open license, so we only quote one or two sentences (class B). */
const SOURCES: [start: string, license: License | null][] = [
  ["https://docs.github.com/", BY],
  ["https://knowledge.workspace.google.com/", BY],
  ["https://docs.cloud.google.com/", BY],
  ["https://docs.aws.amazon.com/", BY_SA],
  ["https://learn.microsoft.com/en-us/microsoft-365/", null],
  ["https://learn.microsoft.com/en-us/sharepoint/", null],
  ["https://learn.microsoft.com/en-us/exchange/", null],
  ["https://learn.microsoft.com/en-us/microsoftteams/", null],
  ["https://learn.microsoft.com/en-us/defender-office-365/", null],
  ["https://learn.microsoft.com/", BY],
  ["https://github.com/MicrosoftDocs/", BY],
  ["https://github.com/cisagov/ScubaGoggles", CC0],
  ["https://github.com/cisagov/ScubaGear", CC0],
  ["https://raw.githubusercontent.com/cisagov/ScubaGear/", CC0],
  ["https://github.com/cloudflare/cloudflare-docs/", BY_SA],
  ["https://github.com/docker/docs/", APACHE],
  ["https://github.com/npm/documentation/", BY],
  ["https://slack.com/help/", null],
  ["https://docs.slack.dev/", null],
  ["https://platform.claude.com/", null],
  ["https://developers.openai.com/", null],
  ["https://learn.chatgpt.com/", null],
  ["https://docs.grok.com/", null],
  ["https://docs.digitalocean.com/", null],
  ["https://github.com/discord/discord-api-docs/", BY_SA],
  ["https://docs.pypi.org/", APACHE],
  ["https://github.com/pypa/warehouse/", APACHE],
  ["https://www.postgresql.org/docs/", PG],
  ["https://docs.stripe.com/", null],
  ["https://code.claude.com/", null],
  ["https://www.zoom.com/en/blog/", null],
  ["https://developers.zoom.us/docs/", null],
  ["https://library.zoom.com/", null],
  ["https://helpx.adobe.com/", null],
];

/** `undefined` if the source isn't listed above. A test fails then. */
export const licenseOf = (url: string): License | null | undefined => SOURCES.find(([start]) => url.startsWith(start))?.[1];
