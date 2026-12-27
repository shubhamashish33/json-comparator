import { act, renderHook } from "@testing-library/react";
import { useQuery } from "./useQuery";

test("pending JSON clears the previous result and a missing path yields valid null", () => {
  jest.useFakeTimers();
  const props = { active:true, documentId:"a", ready:true, value:{name:"Ada"}, commitValue:jest.fn() };
  const { result, rerender, unmount } = renderHook(useQuery, { initialProps:props });
  try {
    act(() => result.current.panel.setQuery("name"));
    act(() => jest.advanceTimersByTime(150));
    expect(result.current.panel.queryResult).toBe('"Ada"');
    rerender({...props, ready:false});
    expect(result.current.panel.queryResult).toBe("");
    act(() => result.current.panel.setQueryLanguage("path"));
    rerender({...props, value:{}});
    act(() => jest.advanceTimersByTime(150));
    expect(result.current.panel.queryResult).toBe("null");
  } finally {
    unmount();
    jest.useRealTimers();
  }
});

test("switching tabs cancels a pending import", async () => {
  const original = global.fetch;
  let finish;
  global.fetch = jest.fn(() => new Promise(resolve => { finish = resolve; }));
  const props = {active:true,documentId:"a",ready:false,commitValue:jest.fn()};
  const {result, rerender, unmount} = renderHook(useQuery, {initialProps:props});
  try {
    const task = result.current.panel.fetchRemote();
    rerender({...props,documentId:"b"});
    finish({ok:true,text:async () => "{}"});
    await task;
    expect(props.commitValue).not.toHaveBeenCalled();
  } finally {
    unmount();
    global.fetch = original;
  }
});
