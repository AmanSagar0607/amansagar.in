/** @jest-environment jsdom */
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import "@testing-library/jest-dom";
import { MediaScreen } from "../media-screen";
import { listDocuments, savePhotoGallery } from "@/lib/admin/client";
import type { MediaAsset } from "@/lib/admin/media-service";

jest.mock("@/lib/admin/client", () => ({ listMedia: jest.fn(async () => ({ assets: [] })), listDocuments: jest.fn(async () => []), uploadMedia: jest.fn(), renameMedia: jest.fn(), deleteMedia: jest.fn(), savePhotoGallery: jest.fn(async (gallery) => ({ gallery, revalidated: true })) }));
jest.mock("@/components/ui/rare-toast", () => ({ toast: { success: jest.fn(), warning: jest.fn(), error: jest.fn() } }));
jest.mock("../media-library", () => ({
  MediaLibrary: ({ onSelect, selectLabel }: { onSelect?: (asset: MediaAsset) => void; selectLabel: string }) => <div>Image library
    {onSelect && <button type="button" onClick={() => onSelect({
      id: "mountain", url: "https://res.cloudinary.com/demo/image/upload/mountain.jpg",
      publicId: "mountain", format: "jpg", bytes: 100, createdAt: "2026-12-16",
    })}>{selectLabel}</button>}
  </div>,
}));
jest.mock("../document-library", () => ({ DocumentLibrary: () => <div>PDF library</div> }));

test("navigates the separate workspace and labels loaded storage accurately", async () => {
  const user = userEvent.setup();
  render(<MediaScreen initial={{ assets: [] }} />);
  expect(screen.getByRole("button", { name: "Grid view" })).toHaveAttribute("aria-pressed", "true");
  expect(screen.getByRole("link", { name: "Back to Studio" })).toHaveAttribute("href", "/admin");
  expect(screen.getByText(/not total storage usage/)).toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: "Private PDFs" }));
  expect(screen.getByText("PDF library")).toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: "Public images" }));
  expect(screen.getByText("Image library")).toBeInTheDocument();
});

test("sorts and switches layouts for loaded files", async () => {
  const user = userEvent.setup();
  jest.mocked(listDocuments).mockResolvedValueOnce([
    { id: "1", originalFilename: "Z.pdf", byteSize: 20, createdAt: "2026-11-01" },
    { id: "2", originalFilename: "A.pdf", byteSize: 10, createdAt: "2026-11-02" },
  ]);
  render(<MediaScreen initial={{ assets: [] }} />);
  await screen.findByText("A.pdf");
  expect(screen.getByTitle("Thumbnail: A.pdf")).toHaveAttribute("src", expect.stringContaining("/api/admin/documents/2/preview"));
  await user.selectOptions(screen.getByLabelText("Sort by"), "name");
  await user.click(screen.getByRole("button", { name: "Grid view" }));
  expect(screen.getByRole("button", { name: "Grid view" })).toHaveAttribute("aria-pressed", "true");
  const section = screen.getByRole("region", { name: "Loaded files" });
  expect(within(section).getAllByRole("listitem").map((item) => item.textContent)).toEqual([expect.stringContaining("A.pdf"), expect.stringContaining("Z.pdf")]);
});

test("reports failed PDF loads and retries", async () => {
  const user = userEvent.setup();
  jest.mocked(listDocuments).mockRejectedValueOnce(new Error("offline")).mockResolvedValueOnce([]);
  render(<MediaScreen initial={{ assets: [] }} />);
  expect(await screen.findByRole("alert")).toHaveTextContent("Could not load private PDFs.");
  await user.click(screen.getByRole("button", { name: "Retry" }));
  expect(await screen.findByText(/No files loaded yet/)).toBeInTheDocument();
});

test("publishes selected photos from a gallery folder without a full settings save", async () => {
  const user = userEvent.setup();
  render(<MediaScreen initial={{ assets: [] }} />);
  await user.click(screen.getByRole("button", { name: "Public images" }));
  await user.type(screen.getByLabelText("New folder name"), "Weekend photos");
  await user.click(screen.getByRole("button", { name: "Add folder" }));
  await user.click(screen.getByRole("button", { name: "Add photo" }));
  expect(screen.getByRole("checkbox", { name: "Show photo 1" })).not.toBeChecked();
  await user.click(screen.getByRole("checkbox", { name: "Show photo 1" }));
  await user.click(screen.getByRole("button", { name: "Save homepage photos" }));
  expect(savePhotoGallery).toHaveBeenCalledWith({
    activeFolder: expect.any(String),
    folders: [{ id: expect.any(String), name: "Weekend photos", photos: [expect.objectContaining({ id: "mountain", visible: true })] }],
  });
});

test("publishes a Polaroid and Film Strip with no gallery folder", async () => {
  const user = userEvent.setup();
  render(<MediaScreen initial={{ assets: [] }} />);
  await user.click(screen.getByRole("button", { name: "Public images" }));
  const destination = screen.getByLabelText("Add images from the library to");
  await user.selectOptions(destination, "polaroid");
  await user.click(screen.getByRole("button", { name: "Add photo" }));
  await user.type(screen.getByLabelText("Polaroid caption"), "Mountain view");
  await user.selectOptions(destination, "film-strip");
  await user.click(screen.getByRole("button", { name: "Add photo" }));
  await user.type(screen.getByLabelText("Film Strip label"), "Weekend roll");
  await user.click(screen.getByRole("button", { name: "Save homepage photos" }));
  expect(savePhotoGallery).toHaveBeenLastCalledWith({
    folders: [],
    activeFolder: "",
    polaroid: expect.objectContaining({ id: "mountain", alt: "Mountain view" }),
    filmStrip: { label: "Weekend roll", frames: [expect.objectContaining({ id: "mountain" })] },
  });
});
