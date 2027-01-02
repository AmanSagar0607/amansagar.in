/** @jest-environment jsdom */
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { WallItem } from "@/lib/work-wall";
import { PhotoWall, countTags, placePhotos } from "../photo-wall";

const photo = (id: string, title: string, tags?: string[]): WallItem => ({
  kind: "photos", id, title, tags, image: `https://res.cloudinary.com/example/image/upload/v1/${id}.jpg`, width: 100, height: 100,
});

beforeAll(() => {
  window.matchMedia = jest.fn().mockReturnValue({ matches: true, addEventListener: jest.fn(), removeEventListener: jest.fn() });
});

it("fills the first row in order, then the shortest column", () => {
  const { spots, height } = placePhotos([2, 1, 1.5, 1], 3);
  expect(spots.map(({ column }) => column)).toEqual([0, 1, 2, 1]);
  expect(spots[3].above).toBe(1);
  expect(height).toBe(2);
});

it("counts tags without regard to case, most used first", () => {
  expect(countTags([{ tags: ["Anime"] }, { tags: ["Memes", "anime"] }]).map(({ label, count }) => [label, count])).toEqual([["Anime", 2], ["Memes", 1]]);
});

it("filters photos by tag", async () => {
  const user = userEvent.setup();
  render(<PhotoWall items={[photo("a", "Luffy", ["anime"]), photo("b", "Cat", ["memes"]), photo("c", "Selfie")]} />);
  expect(screen.getAllByRole("button", { name: /^View photo/ })).toHaveLength(3);
  await user.click(screen.getByRole("button", { name: "anime" }));
  expect(screen.getAllByRole("button", { name: /^View photo/ }).map((button) => button.getAttribute("aria-label"))).toEqual(["View photo: Luffy"]);
  await user.click(screen.getByRole("button", { name: "Recent" }));
  expect(screen.getAllByRole("button", { name: /^View photo/ })).toHaveLength(3);
});
