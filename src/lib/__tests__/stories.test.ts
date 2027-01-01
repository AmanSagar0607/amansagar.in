import { validateStories } from "@/lib/stories";

const picture = "https://res.cloudinary.com/demo/image/upload/v1/Aman-Portfolio/a.webp";
const story = { id: "one", mediaUrl: picture, title: " Launch ", visible: true };

describe("validateStories", () => {
  it("keeps a picture or video with an optional song and link", () => {
    const songUrl = "https://res.cloudinary.com/demo/video/upload/v1/Aman-Portfolio-Audio/b.mp3";
    const clip = "https://res.cloudinary.com/demo/video/upload/v1/Aman-Portfolio-Video/c.mp4";
    expect(validateStories([{ ...story, songUrl, link: "/projects", description: "" }]))
      .toEqual([{ id: "one", mediaUrl: picture, title: "Launch", visible: true, songUrl, link: "/projects" }]);
    expect(validateStories([{ ...story, mediaUrl: clip }])).toHaveLength(1);
  });

  it.each([
    { mediaUrl: "https://example.com/a.webp" },
    { title: "  " },
    { link: "javascript:alert(1)" },
    { link: "//evil.example" },
    { songUrl: picture },
  ])("rejects %o", (change) => {
    expect(() => validateStories([{ ...story, ...change }])).toThrow();
  });
});
