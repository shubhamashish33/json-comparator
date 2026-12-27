import { useDebounce } from "./useDebounce";
import { PARSE_DEBOUNCE_MS, MONACO_COMPARE_TEXT_LIMIT, MONACO_COMPARE_COMBINED_LIMIT } from "../workbenchConfig";
import { useJsonWorker } from "./useJsonWorker";

export function useDocumentProcessing({ docs }) {
  const { leftText, rightText } = docs;
  const debouncedLeftText = useDebounce(leftText, PARSE_DEBOUNCE_MS);
  const debouncedRightText = useDebounce(rightText, PARSE_DEBOUNCE_MS);
  const { leftParsed, rightParsed, workerStatus, runWorkerTask, cancel } =
    useJsonWorker(debouncedLeftText, debouncedRightText);
  const isParsingPending =
    leftParsed.sourceText !== leftText ||
    rightParsed.sourceText !== rightText ||
    leftText !== debouncedLeftText ||
    rightText !== debouncedRightText ||
    [leftParsed, rightParsed].some((parsed) => parsed.status === "queued" || parsed.status === "working");
  const useLightweightCompareEditor =
    leftText.length > MONACO_COMPARE_TEXT_LIMIT ||
    rightText.length > MONACO_COMPARE_TEXT_LIMIT ||
    leftText.length + rightText.length > MONACO_COMPARE_COMBINED_LIMIT;
  const validJSON = Boolean(leftText.trim()) && !leftParsed.error && leftParsed.sourceText === leftText;

  return { leftParsed, rightParsed, workerStatus, runWorkerTask, cancel, isParsingPending,
    useLightweightCompareEditor, validJSON };
}
