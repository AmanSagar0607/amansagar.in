/** @jest-environment jsdom */
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import "@testing-library/jest-dom";
import { SettingsScreen } from "../settings-screen";
import { defaultSiteSettings } from "@/lib/admin/site-settings";

jest.mock("@/lib/admin/client", () => ({ saveContent: jest.fn(), listDocuments: jest.fn(async () => []) }));
jest.mock("@/components/ui/rare-toast", () => ({ toast: { warning: jest.fn(), success: jest.fn() } }));
global.ResizeObserver = class { observe() {} unobserve() {} disconnect() {} };

test("removing a technology group keeps the remaining group's items", async () => {
  const user = userEvent.setup();
  render(<SettingsScreen initial={{ ...defaultSiteSettings, technologyStack: [{ label: "First", items: ["Alpha"] }, { label: "Second", items: ["Beta"] }] }} />);
  await user.click(screen.getByRole("button", { name: /^Stack/ }));
  const stack = screen.getByRole("group", { name: "Technology stack" });
  await user.click(within(stack).getByRole("button", { name: "Remove First" }));
  expect(within(stack).getByLabelText("Group name")).toHaveValue("Second");
  expect(within(stack).getByLabelText("Technologies (one per line)")).toHaveValue("Beta");
});
