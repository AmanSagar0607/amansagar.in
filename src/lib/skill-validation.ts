export interface ManagedSkill {
  slug: string;
  title: string;
  description: string;
  sourceUrl: string;
  installCommand: string;
  markdown: string;
  position: number;
  published: boolean;
}

export function validateSkills(input: unknown): ManagedSkill[] | undefined {
  if (input === undefined) return undefined;
  if (!Array.isArray(input) || input.length > 100) throw new Error("Invalid skill collection.");
  const seen = new Set<string>();
  return input.map((entry: unknown) => {
    if (!entry || typeof entry !== "object" || Array.isArray(entry)) throw new Error("Invalid skill.");
    const skill = entry as Record<string, unknown>;
    function field(key: string, max: number, required = true) {
      const value = skill[key];
      if (typeof value !== "string" || value.length > max || (required && !value.trim())) {
        throw new Error(`Invalid skill ${key}.`);
      }
      return value.trim();
    }
    const slug = field("slug", 100);
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || seen.has(slug)) {
      throw new Error("Skill slugs must be unique lowercase names separated by hyphens.");
    }
    seen.add(slug);
    const sourceUrl = field("sourceUrl", 2048, false);
    if (sourceUrl) {
      const url = URL.canParse(sourceUrl) ? new URL(sourceUrl) : null;
      if (!url || url.protocol !== "https:" || url.username || url.password) {
        throw new Error("Skill source links must use HTTPS.");
      }
    }
    const { position, published } = skill;
    if (typeof position !== "number" || !Number.isSafeInteger(position) || position < 0 || typeof published !== "boolean") {
      throw new Error("Invalid skill position or publication status.");
    }
    return {
      slug, sourceUrl, position, published,
      title: field("title", 160),
      description: field("description", 600),
      installCommand: field("installCommand", 2000, false),
      markdown: field("markdown", 50000),
    };
  });
}
