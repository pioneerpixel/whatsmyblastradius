/** The license of each open source of quotes, shown next to every quote. */

export interface License {
  name: string;
  url: string;
}

const BY: License = { name: "CC BY 4.0", url: "https://creativecommons.org/licenses/by/4.0/" };
const BY_SA: License = { name: "CC BY-SA 4.0", url: "https://creativecommons.org/licenses/by-sa/4.0/" };
const CC0: License = { name: "CC0 1.0", url: "https://creativecommons.org/publicdomain/zero/1.0/" };

/** Start of the address, and its license. `null`: no open license, so we only quote one or two sentences (class B). */
const SOURCES: [start: string, license: License | null][] = [
  ["https://docs.github.com/", BY],
  ["https://knowledge.workspace.google.com/", BY],
  ["https://docs.cloud.google.com/", BY],
  ["https://docs.aws.amazon.com/", BY_SA],
  ["https://learn.microsoft.com/", BY],
  ["https://github.com/MicrosoftDocs/", BY],
  ["https://github.com/cisagov/ScubaGoggles", CC0],
  ["https://docs.grok.com/", null],
  ["https://docs.digitalocean.com/", null],
];

/** `undefined` if the source isn't listed above. A test fails then. */
export const licenseOf = (url: string): License | null | undefined => SOURCES.find(([start]) => url.startsWith(start))?.[1];
