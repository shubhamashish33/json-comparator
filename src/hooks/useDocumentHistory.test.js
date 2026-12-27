import { act, renderHook } from "@testing-library/react";
import { useDocumentHistory } from "./useDocumentHistory";

test("restore keeps the replaced content available to undo", () => {
  const {result} = renderHook(() => useDocumentHistory("a"));
  act(() => result.current.commitText("first"));
  act(() => result.current.commitText("second"));
  act(() => result.current.commitText(result.current.history[0]));
  expect(result.current.leftText).toBe("first");
  act(() => result.current.undo());
  expect(result.current.leftText).toBe("second");
  act(() => result.current.redo());
  expect(result.current.leftText).toBe("first");
});
