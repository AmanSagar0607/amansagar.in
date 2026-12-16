import { getRegistryItem } from "../component-registry";

it("ships Pixel Aman and its stylesheet with the portfolio banner", async () => {
  const item = await getRegistryItem("portfolio-banner.json");
  const files = new Map(item?.files.map(({ path, content }) => [path, content]));

  expect(files.get("components/portfolio-banner.tsx")).toContain("./aman-registry-pixel-aman");
  expect(files.get("components/aman-registry-pixel-aman.tsx")).toContain("./pixel-aman.module.css");
  expect(files.get("components/pixel-aman.module.css")).toBeTruthy();
});
