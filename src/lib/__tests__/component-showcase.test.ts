import { componentBadgeFor, validateComponentShowcase } from "../component-showcase";

const existingSettings = { hidden: ["sponsor"], list: ["route-card"], grid: ["ai-orb"] };
const customBadge = { id: "updated", label: "Updated", style: "outline" } as const;

describe("component gallery badges", () => {
  it("preserves settings saved before badges existed", () => {
    const settings = validateComponentShowcase(existingSettings);

    expect(settings).toEqual(existingSettings);
    expect(componentBadgeFor("ai-orb", settings)).toBeUndefined();
  });

  it("resolves a built-in and custom badge without changing visibility or order", () => {
    const settings = validateComponentShowcase({
      ...existingSettings,
      badges: [{ ...customBadge, label: " Updated " }],
      componentBadges: { "route-card": "new", "ai-orb": "updated" },
    });

    expect(settings).toMatchObject(existingSettings);
    expect(componentBadgeFor("route-card", settings)).toEqual({
      id: "new",
      label: "New",
      style: "subtle",
    });
    expect(componentBadgeFor("ai-orb", settings)).toEqual(customBadge);
  });

  it.each([
    { badges: [{ ...customBadge, id: "new" }] },
    { badges: [customBadge, customBadge] },
    { badges: [{ ...customBadge, style: "red" }] },
    { componentBadges: { "ai-orb": "missing" } },
    { componentBadges: { "unknown-component": "new" } },
  ])("rejects invalid badge settings %j", (settings) => {
    expect(() => validateComponentShowcase(settings)).toThrow();
  });
});
