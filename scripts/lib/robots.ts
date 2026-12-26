/** robots.txt: our own group if there is one, else "*". The longest matching rule wins. */
export const ROBOTS_NAME = "whatsmyblastradius-quote-check";

export function parseRobots(text: string): (path: string) => boolean {
  const groups = new Map<string, [boolean, string][]>();
  let names: string[] = [];
  let inRules = true;
  for (const line of text.split(/\r?\n/)) {
    const match = /^\s*([\w-]+)\s*:\s*([^#]*?)\s*(?:#.*)?$/.exec(line);
    if (!match) continue;
    const key = match[1]!.toLowerCase();
    const value = match[2]!;
    if (key === "user-agent") {
      if (inRules) names = [];
      inRules = false;
      names.push(value.toLowerCase());
      if (!groups.has(value.toLowerCase())) groups.set(value.toLowerCase(), []);
    } else if (key === "allow" || key === "disallow") {
      inRules = true;
      if (value) for (const name of names) groups.get(name)!.push([key === "allow", value]);
    }
  }
  const rules = groups.get(ROBOTS_NAME) ?? groups.get("*") ?? [];
  const compiled = rules.map(([allow, pattern]) => {
    const source = pattern.replace(/[.+?^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*").replace(/\\\$$/, "$");
    return { allow, length: pattern.length, re: new RegExp(`^${source}`) };
  });
  return (path) => {
    let best = { allow: true, length: -1 };
    for (const rule of compiled) {
      if (rule.re.test(path) && (rule.length > best.length || (rule.length === best.length && rule.allow))) best = rule;
    }
    return best.allow;
  };
}
