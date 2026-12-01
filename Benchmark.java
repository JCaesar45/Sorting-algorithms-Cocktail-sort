import java.util.Arrays;
import java.util.Random;
import java.util.function.Consumer;

public class Benchmark {

    static void cocktail(int[] a) {
        int start = 0, end = a.length - 1;
        boolean swapped = true;
        while (swapped) {
            swapped = false;
            for (int i = start; i < end; i++) {
                if (a[i] > a[i + 1]) { swap(a, i, i + 1); swapped = true; }
            }
            if (!swapped) break;
            end--;
            swapped = false;
            for (int i = end - 1; i >= start; i--) {
                if (a[i] > a[i + 1]) { swap(a, i, i + 1); swapped = true; }
            }
            start++;
        }
    }

    static void bubble(int[] a) {
        int end = a.length - 1;
        boolean swapped = true;
        while (swapped) {
            swapped = false;
            for (int i = 0; i < end; i++) {
                if (a[i] > a[i + 1]) { swap(a, i, i + 1); swapped = true; }
            }
            end--;
        }
    }

    static void insertion(int[] a) {
        for (int i = 1; i < a.length; i++) {
            int key = a[i], j = i - 1;
            while (j >= 0 && a[j] > key) { a[j + 1] = a[j]; j--; }
            a[j + 1] = key;
        }
    }

    static void swap(int[] a, int i, int j) {
        int t = a[i]; a[i] = a[j]; a[j] = t;
    }

    static int[] randomInput(int n, long seed) {
        Random rng = new Random(seed);
        int[] a = new int[n];
        for (int i = 0; i < n; i++) a[i] = rng.nextInt(1_000_000);
        return a;
    }

    static double timeMillis(Consumer<int[]> sorter, int[] source, int rounds) {
        long best = Long.MAX_VALUE;
        for (int r = 0; r < rounds; r++) {
            int[] copy = source.clone();
            long t0 = System.nanoTime();
            sorter.accept(copy);
            best = Math.min(best, System.nanoTime() - t0);
            int[] expected = source.clone();
            Arrays.sort(expected);
            if (!Arrays.equals(copy, expected)) {
                throw new IllegalStateException("Sorter produced wrong output");
            }
        }
        return best / 1_000_000.0;
    }

    public static void main(String[] args) {
        int[] sizes = {500, 2_000, 5_000};
        System.out.printf("%8s %12s %12s %12s%n", "size", "cocktail ms", "bubble ms", "insertion ms");
        for (int n : sizes) {
            int[] data = randomInput(n, 42L);
            for (int warm = 0; warm < 3; warm++) {
                cocktail(data.clone()); bubble(data.clone()); insertion(data.clone());
            }
            System.out.printf("%8d %12.3f %12.3f %12.3f%n", n,
                timeMillis(Benchmark::cocktail, data, 5),
                timeMillis(Benchmark::bubble, data, 5),
                timeMillis(Benchmark::insertion, data, 5));
        }
    }
}
