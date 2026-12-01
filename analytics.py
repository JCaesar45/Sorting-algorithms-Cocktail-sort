#!/usr/bin/env python3
"""Measure how cocktail sort behaves on random input of increasing size."""

from __future__ import annotations

import argparse
import json
import random
import statistics
import sys
from dataclasses import asdict, dataclass


@dataclass(frozen=True)
class Run:
    comparisons: int
    swaps: int
    passes: int


@dataclass(frozen=True)
class Summary:
    size: int
    trials: int
    mean_comparisons: float
    mean_swaps: float
    mean_passes: float
    stdev_swaps: float
    swaps_over_expected: float


def cocktail_sort(values: list[int]) -> tuple[list[int], Run]:
    a = list(values)
    comparisons = swaps = passes = 0
    start, end = 0, len(a) - 1
    swapped = True
    while swapped:
        swapped = False
        for i in range(start, end):
            comparisons += 1
            if a[i] > a[i + 1]:
                a[i], a[i + 1] = a[i + 1], a[i]
                swaps += 1
                swapped = True
        passes += 1
        if not swapped:
            break
        end -= 1
        swapped = False
        for i in range(end - 1, start - 1, -1):
            comparisons += 1
            if a[i] > a[i + 1]:
                a[i], a[i + 1] = a[i + 1], a[i]
                swaps += 1
                swapped = True
        passes += 1
        start += 1
    return a, Run(comparisons, swaps, passes)


def summarize(size: int, trials: int, rng: random.Random) -> Summary:
    runs: list[Run] = []
    for _ in range(trials):
        data = list(range(size))
        rng.shuffle(data)
        result, run = cocktail_sort(data)
        if result != sorted(data):
            raise RuntimeError(f"cocktail_sort failed for size {size}")
        runs.append(run)
    swaps = [r.swaps for r in runs]
    expected_swaps = size * (size - 1) / 4  # mean inversions in a random permutation
    mean_swaps = statistics.fmean(swaps)
    return Summary(
        size=size,
        trials=trials,
        mean_comparisons=statistics.fmean(r.comparisons for r in runs),
        mean_swaps=mean_swaps,
        mean_passes=statistics.fmean(r.passes for r in runs),
        stdev_swaps=statistics.pstdev(swaps),
        swaps_over_expected=mean_swaps / expected_swaps if expected_swaps else 1.0,
    )


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--sizes", type=int, nargs="+", default=[16, 32, 64, 128])
    parser.add_argument("--trials", type=int, default=200)
    parser.add_argument("--seed", type=int, default=7)
    parser.add_argument("--json", metavar="PATH", help="also write the summaries to PATH")
    args = parser.parse_args(argv)

    if any(s < 0 for s in args.sizes) or args.trials < 1:
        parser.error("sizes must be non-negative and trials must be at least 1")

    rng = random.Random(args.seed)
    summaries = [summarize(size, args.trials, rng) for size in args.sizes]

    header = f"{'size':>6} {'comparisons':>12} {'swaps':>10} {'passes':>8} {'swaps/n(n-1)/4':>16}"
    print(header)
    print("-" * len(header))
    for s in summaries:
        print(f"{s.size:>6} {s.mean_comparisons:>12.1f} {s.mean_swaps:>10.1f} "
              f"{s.mean_passes:>8.1f} {s.swaps_over_expected:>16.3f}")

    if args.json:
        with open(args.json, "w", encoding="utf-8") as fh:
            json.dump([asdict(s) for s in summaries], fh, indent=2)
        print(f"\nWrote {args.json}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
