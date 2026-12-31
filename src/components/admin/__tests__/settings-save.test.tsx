/** @jest-environment jsdom */
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import "@testing-library/jest-dom";
import { SettingsScreen } from "../settings-screen";
import { defaultSiteSettings } from "@/lib/admin/site-settings";
import { saveContent } from "@/lib/admin/client";

jest.mock("@/lib/admin/client", () => ({ saveContent: jest.fn(), listDocuments: jest.fn(async () => []) }));
jest.mock("@/components/ui/rare-toast", () => ({ toast: { warning: jest.fn(), success: jest.fn() } }));
global.ResizeObserver = class { observe() {} unobserve() {} disconnect() {} };

beforeEach(() => jest.clearAllMocks());

test("saves an updated Zappa sharing link from Widgets settings", async () => {
  const user = userEvent.setup();
  jest.mocked(saveContent).mockImplementation(async (_kind, record) => ({ record, revalidated: true }));
  render(<SettingsScreen initial={{ ...defaultSiteSettings }} />);
  await user.click(screen.getByRole("button", { name: /^Widgets/ }));
  const link = "https://www.zappa.in/api/public/insights?token=new-public-share";
  fireEvent.change(screen.getByLabelText("Public analytics sharing link"), { target: { value: link } });
  fireEvent.change(screen.getByLabelText("Analytics card style"), { target: { value: "embed" } });
  await user.click(screen.getByRole("button", { name: "Save settings" }));
  await waitFor(() => expect(saveContent).toHaveBeenCalledWith("settings", expect.objectContaining({ zappaAnalyticsSharingUrl: link, zappaAnalyticsCardStyle: "embed" }), "site"));
});

test("saves updated profile and work experience with existing settings intact", async () => {
  const user = userEvent.setup();
  jest.mocked(saveContent).mockImplementation(async (_kind, record) => ({ record, revalidated: true }));
  render(<SettingsScreen initial={{ ...defaultSiteSettings }} />);
  expect(screen.getByRole("heading", { name: "Settings", level: 1 })).toBeVisible();
  await user.click(screen.getByRole("button", { name: /^General/ }));
  fireEvent.change(screen.getByLabelText("Content width (px)"), { target: { value: "880" } });
  await user.click(screen.getByRole("button", { name: "All settings" }));
  await user.click(screen.getByRole("button", { name: /^Profile/ }));
  const role = screen.getByLabelText("Profile role");
  fireEvent.change(role, { target: { value: "Product Engineer" } });
  await user.click(screen.getByRole("button", { name: "All settings" }));
  await user.click(screen.getByRole("button", { name: /^Experience/ }));
  const companies = screen.getAllByLabelText("Company");
  fireEvent.change(companies[0], { target: { value: "New company name" } });
  await user.click(screen.getByRole("button", { name: "Save settings" }));
  await waitFor(() => expect(saveContent).toHaveBeenCalledWith("settings", expect.objectContaining({ contentWidth: 880, profileRole: "Product Engineer", workExperience: expect.arrayContaining([expect.objectContaining({ companyName: "New company name" })]), socialLinks: defaultSiteSettings.socialLinks }), "site"));
  expect(await screen.findByRole("status")).toHaveTextContent("Settings saved.");
});

test("saves the homepage Notepad text, visibility and completed tasks", async () => {
  const user = userEvent.setup();
  jest.mocked(saveContent).mockImplementation(async (_kind, record) => ({ record, revalidated: true }));
  render(<SettingsScreen initial={{ ...defaultSiteSettings }} />);
  await user.click(screen.getByRole("button", { name: /^Homepage/ }));
  fireEvent.change(screen.getByLabelText("Note title"), { target: { value: "Project notes" } });
  fireEvent.change(screen.getByLabelText("Note", { exact: true }), { target: { value: "First release is out." } });
  await user.click(screen.getByRole("button", { name: "Add checklist item" }));
  await user.type(screen.getByRole("textbox", { name: "Task 1" }), "Ship release");
  await user.click(screen.getByRole("checkbox", { name: "Complete task 1" }));
  await user.click(screen.getByRole("checkbox", { name: "Show Notepad on the homepage" }));
  await user.click(screen.getByRole("button", { name: "Save settings" }));
  await waitFor(() => expect(saveContent).toHaveBeenCalledWith("settings", expect.objectContaining({
    notepad: { enabled: false, title: "Project notes", note: "First release is out.", author: "", checklist: [{ text: "Ship release", done: true }] },
  }), "site"));
});

test("opens the section containing an invalid required field", async () => {
  const user = userEvent.setup();
  render(<SettingsScreen initial={{ ...defaultSiteSettings }} />);
  await user.click(screen.getByRole("button", { name: /^Profile/ }));
  await user.clear(screen.getByLabelText("Profile role"));
  await user.click(screen.getByRole("button", { name: "All settings" }));
  await user.click(screen.getByRole("button", { name: /^General/ }));
  await user.click(screen.getByRole("button", { name: "Save settings" }));
  expect(await screen.findByRole("heading", { name: "Profile", level: 1 })).toBeVisible();
  expect(screen.getByRole("alert")).toHaveTextContent("Profile role");
  expect(screen.getByRole("alert").textContent).toMatch(/.+: .+/);
  expect(saveContent).not.toHaveBeenCalled();
});

test("saves winter snow speed, decorations and schedule", async () => {
  const user = userEvent.setup();
  jest.mocked(saveContent).mockImplementation(async (_kind, record) => ({ record, revalidated: true }));
  jest.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
  render(<SettingsScreen initial={{ ...defaultSiteSettings }} />);
  await user.click(screen.getByRole("button", { name: /^Winter theme/ }));
  await user.click(screen.getByRole("button", { name: /^Christmas/ }));
  fireEvent.change(screen.getByLabelText("Fall speed"), { target: { value: "50" } });
  await user.click(screen.getByLabelText("Santa cap on profile photo"));
  fireEvent.change(screen.getByLabelText("When to show it"), { target: { value: "always" } });
  await user.click(screen.getByRole("button", { name: "Save settings" }));
  await waitFor(() => expect(saveContent).toHaveBeenCalledWith("settings", expect.objectContaining({
    winterTheme: expect.objectContaining({ schedule: "always", speed: 50, lights: true, photoCap: false, characterCap: true }),
  }), "site"));
}, 20000);

test("switches the site version at once without publishing unsaved edits", async () => {
  const user = userEvent.setup();
  jest.mocked(saveContent).mockImplementation(async (_kind, record) => ({ record, revalidated: true }));
  render(<SettingsScreen initial={{ ...defaultSiteSettings }} />);
  await user.click(screen.getByRole("button", { name: /^General/ }));
  fireEvent.change(screen.getByLabelText("Site title"), { target: { value: "Unsaved title" } });
  await user.click(screen.getByRole("button", { name: "All settings" }));
  await user.click(screen.getByRole("button", { name: "Switch to version 1" }));
  await waitFor(() => expect(saveContent).toHaveBeenLastCalledWith("settings", expect.objectContaining({ siteDesign: "classic", siteTitle: defaultSiteSettings.siteTitle }), "site"));
  await user.click(await screen.findByRole("button", { name: "Switch to version 2" }));
  await waitFor(() => expect(saveContent).toHaveBeenLastCalledWith("settings", expect.objectContaining({ siteDesign: "studio" }), "site"));
  await user.click(screen.getByRole("button", { name: "Save settings" }));
  await waitFor(() => expect(saveContent).toHaveBeenLastCalledWith("settings", expect.objectContaining({ siteDesign: "studio", siteTitle: "Unsaved title" }), "site"));
}, 20000);

test("keeps the live version when a switch fails", async () => {
  const user = userEvent.setup();
  jest.mocked(saveContent).mockRejectedValue(new Error("Not signed in"));
  render(<SettingsScreen initial={{ ...defaultSiteSettings }} />);
  await user.click(screen.getByRole("button", { name: "Switch to version 1" }));
  expect(await screen.findByRole("alert")).toHaveTextContent("Not signed in");
  expect(screen.getByRole("button", { name: "Switch to version 1" })).toBeEnabled();
});
