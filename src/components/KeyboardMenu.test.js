import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { ActionMenu } from "./KeyboardMenu";

test("menus navigate enabled actions and restore trigger focus", () => {
  const run = jest.fn();
  render(<ActionMenu label="More"><button disabled>Unavailable</button><button onClick={run}>Format</button><button>Copy</button></ActionMenu>);
  const trigger = screen.getByRole("button", { name: "More" });
  trigger.focus();
  fireEvent.keyDown(trigger, { key: "ArrowDown" });
  expect(screen.getByRole("menuitem", { name: "Format" }).matches(":focus")).toBe(true);
  fireEvent.keyDown(screen.getByRole("menuitem", { name: "Format" }), { key: "ArrowDown" });
  expect(screen.getByRole("menuitem", { name: "Copy" }).matches(":focus")).toBe(true);
  fireEvent.keyDown(screen.getByRole("menuitem", { name: "Copy" }), { key: "Home" });
  expect(screen.getByRole("menuitem", { name: "Format" }).matches(":focus")).toBe(true);
  fireEvent.click(screen.getByRole("menuitem", { name: "Format" }));
  expect(run).toHaveBeenCalledTimes(1);
  expect(screen.queryByRole("menu")).toBeNull();
  expect(trigger.matches(":focus")).toBe(true);
  fireEvent.click(trigger);
  fireEvent.keyDown(screen.getByRole("menuitem", { name: "Format" }), { key: "Escape" });
  expect(screen.queryByRole("menu")).toBeNull();
  expect(trigger.matches(":focus")).toBe(true);
});

test("an all-disabled menu can still close with Escape", () => {
  render(<ActionMenu label="Export"><button disabled>Download</button></ActionMenu>);
  const trigger = screen.getByRole("button", { name: "Export" });
  trigger.focus();
  fireEvent.click(trigger);
  expect(screen.getByRole("menu").matches(":focus")).toBe(true);
  fireEvent.keyDown(screen.getByRole("menu"), { key: "Escape" });
  expect(screen.queryByRole("menu")).toBeNull();
  expect(trigger.matches(":focus")).toBe(true);
});
test("clicking an open menu trigger closes it without reopening", () => {
  render(<ActionMenu label="More"><button>Format</button></ActionMenu>);
  const trigger = screen.getByRole("button", { name: "More" });
  fireEvent.click(trigger);
  fireEvent.mouseDown(trigger);
  fireEvent.click(trigger);
  expect(screen.queryByRole("menu")).toBeNull();
});
