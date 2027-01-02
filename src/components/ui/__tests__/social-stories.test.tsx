/** @jest-environment jsdom */
import { act, fireEvent, render, waitFor } from "@testing-library/react";
import { SocialStories, ago } from "../social-stories";

beforeAll(() => {
  HTMLDialogElement.prototype.showModal = function () { this.open = true; };
  HTMLDialogElement.prototype.close = function () { this.open = false; };
  HTMLMediaElement.prototype.play = async () => {};
  HTMLMediaElement.prototype.pause = () => {};
  window.matchMedia = jest.fn().mockReturnValue({ matches: false });
});

it("shows one picture at a time when stories have songs", async () => {
  const stories = ["one", "two"].map((id) => ({ id, label: "Story", title: id, mediaUrl: `/${id}.jpg`, songUrl: `/${id}.mp3`, songStart: 0, songEnd: 5 }));
  const { container } = render(<SocialStories stories={stories} profile={{ name: "Aman", avatarUrl: "/a.jpg" }} />);
  act(() => { fireEvent.click(container.querySelector(".story-trigger")!); });
  // It opens once the press has been shown.
  await waitFor(() => expect(container.querySelector(".story-media")).not.toBeNull());
  act(() => { fireEvent.keyDown(container.querySelector("dialog")!, { key: "ArrowRight" }); });
  expect([...container.querySelectorAll(".story-media")].map((media) => media.getAttribute("src"))).toEqual(["/two.jpg"]);
  expect(container.querySelectorAll("audio")).toHaveLength(1);
});

it("says how long ago a story was posted", () => {
  const minute = 60_000;
  expect([0, 1, 5, 59, 60, 150, 1440, 4320, 10080, 30240].map((minutes) => ago(0, minutes * minute))).toEqual([
    "Just now", "1 minute ago", "5 minutes ago", "59 minutes ago", "1 hour ago", "2 hours ago", "1 day ago", "3 days ago", "1 week ago", "3 weeks ago",
  ]);
});
