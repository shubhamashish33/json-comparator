import React from "react";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { TreePanel } from "./TreePanel";

test("comparison trees stay collapsed until expanded or navigated independently", () => {
  const data = {items:[{name:"Ada"}]};
  const panels = navigation => ["Left tree","Right tree"].map(label =>
    <TreePanel key={label} label={label} value={data} navigation={navigation}
      selectedPath="items[0].name" selectedPaths={new Set()} matches={new Set()}/>);
  const view = render(panels(0));
  const left = within(screen.getByLabelText("Left tree"));
  const right = within(screen.getByLabelText("Right tree"));
  expect(screen.queryAllByText("name")).toHaveLength(0);
  fireEvent.click(left.getByTitle("Expand all"));
  expect(left.getByText("name")).toBeTruthy();
  expect(right.queryByText("name")).toBeNull();
  view.rerender(panels(1));
  expect(screen.getAllByText("name")).toHaveLength(2);
  fireEvent.click(right.getByTitle("Collapse all"));
  expect(right.queryByText("name")).toBeNull();
  expect(left.getByText("name")).toBeTruthy();
});
