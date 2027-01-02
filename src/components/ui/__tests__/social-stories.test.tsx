/** @jest-environment jsdom */
import { act, fireEvent, render } from "@testing-library/react";
import { SocialStories } from "../social-stories";

beforeAll(() => {
  HTMLDialogElement.prototype.showModal = function () { this.open = true; };
  HTMLDialogElement.prototype.close = function () { this.open = false; };
  HTMLMediaElement.prototype.play = async () => {};
  HTMLMediaElement.prototype.pause = () => {};
  window.matchMedia = jest.fn().mockReturnValue({ matches: false });
});

it("shows one picture at a time when stories have songs", () => {
  const stories = ["one", "two"].map((id) => ({ id, label: "Story", title: id, mediaUrl: `/${id}.jpg`, songUrl: `/${id}.mp3`, songStart: 0, songEnd: 5 }));
  const { container } = render(<SocialStories stories={stories} profile={{ name: "Aman", avatarUrl: "/a.jpg" }} />);
  act(() => { fireEvent.click(container.querySelector(".story-trigger")!); });
  act(() => { fireEvent.keyDown(container.querySelector("dialog")!, { key: "ArrowRight" }); });
  expect([...container.querySelectorAll(".story-media")].map((media) => media.getAttribute("src"))).toEqual(["/two.jpg"]);
  expect(container.querySelectorAll("audio")).toHaveLength(1);
});
