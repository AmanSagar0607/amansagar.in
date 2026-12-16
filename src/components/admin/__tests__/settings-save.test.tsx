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

test("saves updated profile and work experience with existing settings intact", async () => {
  const user = userEvent.setup();
  jest.mocked(saveContent).mockImplementation(async (_kind, record) => ({ record, revalidated: true }));
  render(<SettingsScreen initial={{ ...defaultSiteSettings }} />);
  expect(screen.getByRole("heading", { name: "Settings", level: 1 })).toBeVisible();
  await user.click(screen.getByRole("button", { name: /^Profile/ }));
  const role = screen.getByLabelText("Profile role");
  fireEvent.change(role, { target: { value: "Product Engineer" } });
  await user.click(screen.getByRole("button", { name: "All settings" }));
  await user.click(screen.getByRole("button", { name: /^Experience/ }));
  const companies = screen.getAllByLabelText("Company");
  fireEvent.change(companies[0], { target: { value: "New company name" } });
  await user.click(screen.getByRole("button", { name: "Save settings" }));
  await waitFor(() => expect(saveContent).toHaveBeenCalledWith("settings", expect.objectContaining({ profileRole: "Product Engineer", workExperience: expect.arrayContaining([expect.objectContaining({ companyName: "New company name" })]), socialLinks: defaultSiteSettings.socialLinks }), "site"));
  expect(await screen.findByRole("status")).toHaveTextContent("Settings saved.");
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
