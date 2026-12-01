export type StepKind = "compare" | "swap";

export interface Step {
  kind: StepKind;
  i: number;
  j: number;
}

export interface SortResult {
  sorted: number[];
  comparisons: number;
  swaps: number;
  passes: number;
  steps: Step[];
}

export function cocktailSort(input: readonly number[], recordSteps = false): SortResult {
  const a = [...input];
  const steps: Step[] = [];
  let comparisons = 0;
  let swaps = 0;
  let passes = 0;
  let start = 0;
  let end = a.length - 1;
  let swapped = true;

  const swap = (i: number, j: number): void => {
    const tmp = a[i] as number;
    a[i] = a[j] as number;
    a[j] = tmp;
    swaps++;
    swapped = true;
    if (recordSteps) steps.push({ kind: "swap", i, j });
  };

  const compare = (i: number, j: number): boolean => {
    comparisons++;
    if (recordSteps) steps.push({ kind: "compare", i, j });
    return (a[i] as number) > (a[j] as number);
  };

  while (swapped) {
    swapped = false;
    for (let i = start; i < end; i++) {
      if (compare(i, i + 1)) swap(i, i + 1);
    }
    passes++;
    if (!swapped) break;
    end--;

    swapped = false;
    for (let i = end - 1; i >= start; i--) {
      if (compare(i, i + 1)) swap(i, i + 1);
    }
    passes++;
    start++;
  }

  return { sorted: a, comparisons, swaps, passes, steps };
}
