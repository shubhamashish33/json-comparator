import { Divider } from "./PaneViews";
import { TreeView } from "./TreeView";
import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { DocumentTabs } from "./DocumentTabs";
import SourcePane from "./SourcePane";

jest.mock("@monaco-editor/react", () => ({ loading }) => loading);

test("an empty document accepts input and hides stale tree data while checking", () => {
  const onChange = jest.fn();
  const pane = (text, pending) => <SourcePane split text={text} pending={pending} onChange={onChange}>Parsed tree</SourcePane>;
  const view = render(pane("", false));
  fireEvent.change(screen.getByRole("textbox"), { target: { value: "{}" } });
  expect(onChange).toHaveBeenCalledWith("{}");
  view.rerender(pane("{}", true));
  expect(screen.queryByText("Parsed tree")).toBeNull();
  view.rerender(pane("{}", false));
  expect(screen.getByText("Parsed tree")).not.toBeNull();
});

test("rename by keyboard and cancel without changing the document", () => {
  const rename = jest.fn();
  render(<DocumentTabs activeId="x" documents={[{id:"x",name:"input.json"}]} onRename={rename}/>);
  fireEvent.keyDown(screen.getByText("input.json"), {key:"F2"});
  fireEvent.keyDown(screen.getByRole("textbox"), {key:"Escape"});
  expect(rename).not.toHaveBeenCalled();
  fireEvent.doubleClick(screen.getByText("input.json"));
  fireEvent.change(screen.getByRole("textbox"), {target:{value:" response.json "}});
  fireEvent.keyDown(screen.getByRole("textbox"), {key:"Enter"});
  expect(rename).toHaveBeenCalledWith("x","response.json");
});

test("each panel chooses its own view", () => {
  render(<SourcePane split text="[]" parsed={[]} second={{text:"{}",value:{}}} />);
  fireEvent.change(screen.getByLabelText("Right document"),{target:{value:"second"}});
  fireEvent.change(screen.getByLabelText("Left view"),{target:{value:"Table"}});
  fireEvent.change(screen.getByLabelText("Right view"),{target:{value:"Tree"}});
  expect(screen.getByLabelText("Left view").value).toBe("Table");
  expect(screen.getByRole("tree")).not.toBeNull();
});

test("the divider responds to arrow keys", () => {
  const resize = jest.fn();
  render(<Divider width={55} resize={resize}/>);
  const divider = screen.getByLabelText("Resize panels");
  fireEvent.keyDown(divider,{key:"ArrowRight"});
  expect(resize).toHaveBeenCalledWith(57);
});

test("linked tree controls reset nested branches, including after manual changes", () => {
  const value = {items:[{name:"Ada"}]};
  render(<SourcePane split text={JSON.stringify(value)} parsed={value}>
    <TreeView value={value} selectedPath="" selectedPaths={new Set()} matches={new Set()} onSelect={() => {}}/>
  </SourcePane>);
  const items = () => screen.getByRole("treeitem", {name:"items: array"});
  const expand = screen.getByRole("button", {name:"Expand all"});
  expect(items().getAttribute("aria-expanded")).toBe("false");
  fireEvent.click(expand);
  expect(screen.getByText("name")).toBeTruthy();
  fireEvent.keyDown(items(), {key:"ArrowLeft"});
  fireEvent.click(expand);
  expect(screen.getByText("name")).toBeTruthy();
  fireEvent.click(screen.getByRole("button", {name:"Collapse all"}));
  expect(items().getAttribute("aria-expanded")).toBe("false");
  expect(screen.queryByText("name")).toBeNull();
});
