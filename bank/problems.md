# Τράπεζα Θεμάτων | Ερωτήσεις συνέντευξης (progintro, 2026)

## Α6.27 | 6 | Πλήθος ψηφίων | interview-06-control-digit-count
S: Γράψτε μια συνάρτηση `digit_count` που δέχεται έναν ακέραιο `n` και επιστρέφει πόσα δεκαδικά ψηφία έχει.
X: `digit_count(425)` → 3
H: Διαιρείτε με το 10 μέχρι να μηδενιστεί ο αριθμός και μετράτε τα βήματα. Προσοχή στο 0 (έχει 1 ψηφίο) και στους αρνητικούς.
SOL:
```
#include <stdio.h>

int digit_count(int n) {
    int count = 1;
    if (n < 0) n = -n;
    while (n >= 10) {
        n /= 10;
        count++;
    }
    return count;
}

int main(void) {
    printf("%d\n", digit_count(425));
    return 0;
}
```
OUT: 3

## Α6.28 | 6 | Άθροισμα ψηφίων | interview-06-control-digit-sum
S: Γράψτε μια συνάρτηση `digit_sum` που δέχεται έναν ακέραιο `n` και επιστρέφει το άθροισμα των ψηφίων του.
X: `digit_sum(425)` → 11
H: Το `n % 10` δίνει το τελευταίο ψηφίο και το `n / 10` το «αφαιρεί».
SOL:
```
#include <stdio.h>

int digit_sum(int n) {
    int sum = 0;
    if (n < 0) n = -n;
    while (n > 0) {
        sum += n % 10;
        n /= 10;
    }
    return sum;
}

int main(void) {
    printf("%d\n", digit_sum(425));
    return 0;
}
```
OUT: 11

## Α6.29 | 6 | ΜΚΔ και ΕΚΠ | interview-06-control-gcd-lcm
S: Γράψτε δύο συναρτήσεις: `gcd`, που επιστρέφει τον Μέγιστο Κοινό Διαιρέτη δύο θετικών ακεραίων, και `lcm`, που επιστρέφει το Ελάχιστο Κοινό Πολλαπλάσιό τους.
X: `gcd(12, 18)` → 6, `lcm(4, 6)` → 12
H: Αλγόριθμος του Ευκλείδη: gcd(a, b) = gcd(b, a % b) μέχρι το b να γίνει 0. Και lcm(a, b) = a / gcd(a, b) · b (πρώτα διαίρεση, για να αποφύγετε υπερχείλιση).
SOL:
```
#include <stdio.h>

int gcd(int a, int b) {
    while (b != 0) {
        int r = a % b;
        a = b;
        b = r;
    }
    return a;
}

int lcm(int a, int b) {
    return a / gcd(a, b) * b;
}

int main(void) {
    printf("%d %d\n", gcd(12, 18), lcm(4, 6));
    return 0;
}
```
OUT: 6 12

## Α6.30 | 6 | Πρώτος αριθμός | interview-06-control-is-prime
S: Γράψτε μια συνάρτηση `is_prime` που δέχεται έναν ακέραιο `n` και επιστρέφει 1 αν είναι πρώτος, αλλιώς 0.
X: `is_prime(97)` → 1, `is_prime(91)` → 0 (91 = 7 · 13)
H: Αρκεί να δοκιμάσετε διαιρέτες μέχρι √n, άρα O(√n). Αριθμοί < 2 δεν είναι πρώτοι.
SOL:
```
#include <stdio.h>

int is_prime(int n) {
    if (n < 2) return 0;
    if (n % 2 == 0) return n == 2;
    for (int d = 3; (long)d * d <= n; d += 2)
        if (n % d == 0) return 0;
    return 1;
}

int main(void) {
    printf("%d %d\n", is_prime(97), is_prime(91));
    return 0;
}
```
OUT: 1 0

## Α6.31 | 6 | Παλίνδρομος αριθμός | interview-06-control-palindrome-number
S: Γράψτε μια συνάρτηση `is_palindrome_number` που ελέγχει αν ένας ακέραιος διαβάζεται ίδια από αριστερά προς τα δεξιά και αντίστροφα.
X: 12321 → ναι, 123 → όχι
H: Κατασκευάστε το «κάτοπτρο» του αριθμού (αντιστροφή ψηφίων με % 10 και / 10) και συγκρίνετέ το με τον αρχικό.
SOL:
```
#include <stdio.h>

int is_palindrome_number(int n) {
    if (n < 0) return 0;
    int original = n;
    long reversed = 0;
    while (n > 0) {
        reversed = reversed * 10 + n % 10;
        n /= 10;
    }
    return reversed == original;
}

int main(void) {
    printf("%d %d\n", is_palindrome_number(12321), is_palindrome_number(123));
    return 0;
}
```
OUT: 1 0

## Α6.32 | 6 | Προπαίδεια σε στήλες | interview-06-control-times-table
S: Γράψτε μια συνάρτηση `print_matrix` που δέχεται έναν ακέραιο `n` και τυπώνει τον πίνακα πολλαπλασιασμού n × n: στη γραμμή i και στήλη j το γινόμενο i · j, με τους αριθμούς στοιχισμένους δεξιά σε στήλες.
X: Για n = 3: «1 2 3», «2 4 6», «3 6 9»
H: Δύο εμφωλευμένοι βρόχοι. Για στοίχιση χρησιμοποιήστε πλάτος πεδίου στην printf, π.χ. `%3d`.
SOL:
```
#include <stdio.h>

void print_matrix(int n) {
    for (int i = 1; i <= n; i++) {
        for (int j = 1; j <= n; j++)
            printf("%3d", i * j);
        printf("\n");
    }
}

int main(void) {
    print_matrix(3);
    return 0;
}
```
OUT:   1  2  3|  2  4  6|  3  6  9

## Α6.33 | 6 | Αριθμοί Fibonacci | interview-06-functions-fib-iterative
S: Γράψτε μια συνάρτηση `fib` που επιστρέφει τον n-οστό αριθμό Fibonacci, όπου fib(0) = 1, fib(1) = 1 και fib(n) = fib(n - 1) + fib(n - 2).
X: `fib(5)` → 8
H: Επαναληπτικά, κρατώντας μόνο τις δύο τελευταίες τιμές: O(n) χρόνος και O(1) χώρος, αντί για O(2^n) της αφελούς αναδρομής.
SOL:
```
#include <stdio.h>

long fib(int n) {
    long prev = 1, curr = 1;
    for (int i = 2; i <= n; i++) {
        long next = prev + curr;
        prev = curr;
        curr = next;
    }
    return curr;
}

int main(void) {
    printf("%ld\n", fib(5));
    return 0;
}
```
OUT: 8

## Α6.34 | 6 | Πλήθος bits που είναι 1 | interview-06-operators-bit-set
S: Γράψτε μια συνάρτηση `bit_set` που επιστρέφει πόσα bits είναι 1 στη δυαδική αναπαράσταση ενός ακεραίου.
X: `bit_set(5)` → 2 (5 = 101)
H: Ελέγξτε το χαμηλότερο bit με `& 1` και ολισθήστε δεξιά με `>> 1`. Δουλέψτε σε unsigned για να μην έχετε πρόβλημα με αρνητικούς. Κόλπο: το `x &= x - 1` σβήνει το χαμηλότερο 1.
SOL:
```
#include <stdio.h>

int bit_set(unsigned int x) {
    int count = 0;
    while (x) {
        count += x & 1;
        x >>= 1;
    }
    return count;
}

int main(void) {
    printf("%d\n", bit_set(5));
    return 0;
}
```
OUT: 2

## Α6.35 | 6 | Άρτια ισοτιμία bits | interview-06-operators-even-parity
S: Γράψτε μια συνάρτηση `even_parity` που ελέγχει αν το πλήθος των bits που είναι 1 σε έναν ακέραιο είναι άρτιο.
X: 5 (101) → ναι (δύο 1), 7 (111) → όχι (τρία 1)
H: Μετρήστε τα 1 όπως στο προηγούμενο θέμα και ελέγξτε το `% 2`. Ή κάντε XOR όλα τα bits μεταξύ τους.
SOL:
```
#include <stdio.h>

int even_parity(unsigned int x) {
    int parity = 0;
    while (x) {
        parity ^= x & 1;
        x >>= 1;
    }
    return parity == 0;
}

int main(void) {
    printf("%d %d\n", even_parity(5), even_parity(7));
    return 0;
}
```
OUT: 1 0

## Α6.36 | 6 | Θέση του υψηλότερου bit | interview-06-operators-msb-pos
S: Γράψτε μια συνάρτηση `msb_pos` που επιστρέφει τη θέση (μετρώντας από 0) του πιο σημαντικού bit που είναι 1.
X: `msb_pos(12)` → 3 (12 = 1100)
H: Ολισθήστε δεξιά μέχρι ο αριθμός να γίνει 1 και μετρήστε τις ολισθήσεις. Αποφασίστε τι επιστρέφετε για το 0 (π.χ. -1).
SOL:
```
#include <stdio.h>

int msb_pos(unsigned int x) {
    if (x == 0) return -1;
    int pos = 0;
    while (x >>= 1)
        pos++;
    return pos;
}

int main(void) {
    printf("%d\n", msb_pos(12));
    return 0;
}
```
OUT: 3

## Α7.3 | 7 | Τέλειοι αριθμοί | interview-07-control-perfect-numbers
S: Γράψτε μια συνάρτηση `print_perfect` που τυπώνει όλους τους τέλειους αριθμούς μέχρι το `n`. Τέλειος είναι ένας θετικός ακέραιος που ισούται με το άθροισμα των γνήσιων διαιρετών του (π.χ. 6 = 1 + 2 + 3).
X: Για n = 500: 6 28 496
H: Για κάθε αριθμό αθροίστε τους διαιρέτες του. Οι διαιρέτες έρχονται σε ζεύγη (d, k/d), οπότε αρκεί να φτάσετε μέχρι √k.
SOL:
```
#include <stdio.h>

int is_perfect(int k) {
    if (k < 2) return 0;
    int sum = 1;
    for (int d = 2; d * d <= k; d++) {
        if (k % d == 0) {
            sum += d;
            if (d != k / d) sum += k / d;
        }
    }
    return sum == k;
}

void print_perfect(int n) {
    for (int k = 2; k <= n; k++)
        if (is_perfect(k))
            printf("%d ", k);
    printf("\n");
}

int main(void) {
    print_perfect(500);
    return 0;
}
```
OUT: 6 28 496 

## Α9.32 | 9 | Μετατροπή σε κεφαλαία | interview-09-io-capitalize
S: Γράψτε ένα πρόγραμμα που διαβάζει χαρακτήρες από την πρότυπη είσοδο μέχρι το EOF και τους τυπώνει, μετατρέποντας τα πεζά λατινικά γράμματα (a–z) σε κεφαλαία. Όλοι οι άλλοι χαρακτήρες μένουν ίδιοι.
X: `Hello, World 42!` → `HELLO, WORLD 42!`
H: getchar/putchar σε βρόχο, με το ch δηλωμένο ως int (για το EOF). Αν `'a' <= ch && ch <= 'z'`, αφαιρέστε `'a' - 'A'`.
SOL:
```
#include <stdio.h>

int main(void) {
    int ch;
    while ((ch = getchar()) != EOF) {
        if (ch >= 'a' && ch <= 'z')
            ch -= 'a' - 'A';
        putchar(ch);
    }
    return 0;
}
```
IN: Hello, World 42!
OUT: HELLO, WORLD 42!

## Α10.25 | 10 | Άθροισμα πίνακα | interview-10-arrays-array-sum
S: Γράψτε μια συνάρτηση `matrix_sum` που επιστρέφει το άθροισμα όλων των στοιχείων ενός πίνακα ακεραίων.
X: `{3, 5, 7}` → 15
H: Στη C ο πίνακας δεν «ξέρει» το μέγεθός του όταν περνά σε συνάρτηση, οπότε περάστε και το μήκος n.
SOL:
```
#include <stdio.h>

long matrix_sum(const int a[], int n) {
    long sum = 0;
    for (int i = 0; i < n; i++)
        sum += a[i];
    return sum;
}

int main(void) {
    int a[] = {3, 5, 7};
    printf("%ld\n", matrix_sum(a, 3));
    return 0;
}
```
OUT: 15

## Α10.26 | 10 | Μέγιστη απόσταση διαδοχικών στοιχείων | interview-10-arrays-max-distance
S: Γράψτε μια συνάρτηση `max_distance` που δέχεται έναν ταξινομημένο πίνακα ακεραίων και επιστρέφει τη μεγαλύτερη διαφορά ανάμεσα σε δύο γειτονικά στοιχεία.
X: `{1, 3, 8, 9, 10, 16, 19, 23}` → 6 (από 10 σε 16)
H: Ένα πέρασμα στον πίνακα, συγκρίνοντας `a[i] - a[i-1]` με το τρέχον μέγιστο: O(n).
SOL:
```
#include <stdio.h>

int max_distance(const int a[], int n) {
    int best = 0;
    for (int i = 1; i < n; i++)
        if (a[i] - a[i - 1] > best)
            best = a[i] - a[i - 1];
    return best;
}

int main(void) {
    int a[] = {1, 3, 8, 9, 10, 16, 19, 23};
    printf("%d\n", max_distance(a, 8));
    return 0;
}
```
OUT: 6

## Α10.27 | 10 | Μέγιστο και δεύτερο μεγαλύτερο στοιχείο | interview-10-arrays-max-element
S: Γράψτε μια συνάρτηση `max_element` που επιστρέφει το μεγαλύτερο στοιχείο ενός πίνακα ακεραίων. Μετά εξηγήστε πώς θα την αλλάζατε ώστε να επιστρέφει και το δεύτερο μεγαλύτερο.
X: `{3, 9, 2}` → 9 (δεύτερο: 3)
H: Ξεκινήστε από το a[0], όχι από το 0, γιατί μπορεί όλα να είναι αρνητικά. Για το δεύτερο κρατήστε δύο μεταβλητές: όταν βρείτε νέο μέγιστο, το παλιό γίνεται δεύτερο. Επιστροφή δύο τιμών γίνεται με δείκτες.
SOL:
```
#include <stdio.h>

int max_element(const int a[], int n) {
    int max = a[0];
    for (int i = 1; i < n; i++)
        if (a[i] > max) max = a[i];
    return max;
}

/* Variant: returns the max and writes the second largest to *second */
int max_two(const int a[], int n, int *second) {
    int first = a[0] > a[1] ? a[0] : a[1];
    int sec   = a[0] > a[1] ? a[1] : a[0];
    for (int i = 2; i < n; i++) {
        if (a[i] > first) { sec = first; first = a[i]; }
        else if (a[i] > sec) sec = a[i];
    }
    *second = sec;
    return first;
}

int main(void) {
    int a[] = {3, 9, 2}, second;
    int first = max_two(a, 3, &second);
    printf("%d %d %d\n", max_element(a, 3), first, second);
    return 0;
}
```
OUT: 9 9 3

## Α10.28 | 10 | Αντίθετα στοιχεία | interview-10-arrays-opposite
S: Γράψτε μια συνάρτηση `opposite` που επιστρέφει ένα στοιχείο του πίνακα του οποίου ο αντίθετος (−x) υπάρχει επίσης στον πίνακα. Υπάρχει σίγουρα τουλάχιστον ένα τέτοιο.
X: `{1, 2, -3, 4, -2, 5}` → 2 (υπάρχουν τα 2 και −2)
H: Η απλή λύση με δύο βρόχους είναι O(n²). Με ταξινόμηση και δύο δείκτες (ή δυαδική αναζήτηση για το −x) πάτε σε O(n log n).
SOL:
```
#include <stdio.h>

int opposite(const int a[], int n) {
    for (int i = 0; i < n; i++)
        for (int j = i + 1; j < n; j++)
            if (a[i] == -a[j] && a[i] != 0)
                return a[i] > 0 ? a[i] : a[j];
    return 0;
}

int main(void) {
    int a[] = {1, 2, -3, 4, -2, 5};
    printf("%d\n", opposite(a, 6));
    return 0;
}
```
OUT: 2

## Α10.29 | 10 | Συχνότητες ψηφίων | interview-10-control-freq-dig
S: Γράψτε μια συνάρτηση `freq_dig` που δέχεται έναν ακέραιο και συμπληρώνει έναν πίνακα 10 θέσεων, όπου η θέση i λέει πόσες φορές εμφανίζεται το ψηφίο i.
X: 323210 → {1, 1, 2, 2, 0, 0, 0, 0, 0, 0}
H: Περάστε τον πίνακα ως όρισμα (`int freq[10]`), μηδενίστε τον και μετά `freq[n % 10]++` σε κάθε βήμα. Μην ξεχάσετε το 0 (έχει ένα ψηφίο 0).
SOL:
```
#include <stdio.h>

void freq_dig(int n, int freq[10]) {
    for (int i = 0; i < 10; i++) freq[i] = 0;
    if (n < 0) n = -n;
    do {
        freq[n % 10]++;
        n /= 10;
    } while (n > 0);
}

int main(void) {
    int f[10];
    freq_dig(323210, f);
    for (int i = 0; i < 10; i++) printf("%d ", f[i]);
    printf("\n");
    return 0;
}
```
OUT: 1 1 2 2 0 0 0 0 0 0 

## Α10.30 | 10 | Διάβασμα μέχρι την τελεία | interview-10-io-read-token
S: Γράψτε μια συνάρτηση `read_token` που διαβάζει χαρακτήρες από την πρότυπη είσοδο μέχρι να συναντήσει `'.'` ή EOF και επιστρέφει όσα διάβασε ως συμβολοσειρά (χωρίς την τελεία).
X: Είσοδος `hello.world` → "hello"
H: Γράψτε σε buffer που δίνει ο καλών (με μέγιστο μέγεθος, για να μην υπερχειλίσει) και τερματίστε με '\0'.
SOL:
```
#include <stdio.h>

/* Reads into buf (size bytes); returns buf */
char *read_token(char *buf, int size) {
    int ch, i = 0;
    while (i < size - 1 && (ch = getchar()) != EOF && ch != '.')
        buf[i++] = ch;
    buf[i] = '\0';
    return buf;
}

int main(void) {
    char buf[64];
    printf("%s\n", read_token(buf, sizeof(buf)));
    return 0;
}
```
IN: hello.world
OUT: hello

## Α11.23 | 11 | Αναδρομικό παραγοντικό | interview-11-functions-factorial-recursive
S: Γράψτε μια αναδρομική συνάρτηση `factorial` που υπολογίζει το n!.
X: `factorial(5)` → 120
H: Βάση: 0! = 1. Αναδρομή: n! = n · (n - 1)!. Σκεφτείτε τι κάνετε για αρνητικά n και ότι το int υπερχειλίζει μετά το 12!.
SOL:
```
#include <stdio.h>

long long factorial(int n) {
    if (n <= 1) return 1;
    return n * factorial(n - 1);
}

int main(void) {
    printf("%lld\n", factorial(5));
    return 0;
}
```
OUT: 120

## Α13.12 | 13 | Άθροισμα πινάκων | interview-13-arrays-array-add
S: Γράψτε μια συνάρτηση `matrix_sum` που δέχεται δύο πίνακες ακεραίων `a` και `b` (ίδιου μήκους) και επιστρέφει νέο πίνακα `c` με c[i] = a[i] + b[i].
X: a = {4, 1, 7}, b = {-1, 3, 8} → c = {3, 4, 15}
H: Ο νέος πίνακας πρέπει να ζει μετά την επιστροφή, άρα malloc (όχι τοπικός πίνακας!). Ελέγξτε για NULL, και ο καλών κάνει free.
SOL:
```
#include <stdio.h>
#include <stdlib.h>

int *matrix_sum(const int *a, const int *b, int n) {
    int *c = malloc(n * sizeof(int));
    if (c == NULL) return NULL;
    for (int i = 0; i < n; i++)
        c[i] = a[i] + b[i];
    return c;
}

int main(void) {
    int a[] = {4, 1, 7}, b[] = {-1, 3, 8};
    int *c = matrix_sum(a, b, 3);
    if (!c) return 1;
    for (int i = 0; i < 3; i++) printf("%d ", c[i]);
    printf("\n");
    free(c);
    return 0;
}
```
OUT: 3 4 15 

## Α13.13 | 13 | Συνένωση πινάκων | interview-13-arrays-concat
S: Γράψτε μια συνάρτηση `concat` που δέχεται δύο πίνακες ακεραίων `a` και `b` και επιστρέφει νέο πίνακα με τα στοιχεία του a ακολουθούμενα από αυτά του b.
X: a = {4, 2, 23}, b = {17, 2, 8} → {4, 2, 23, 17, 2, 8}
H: malloc((na + nb) * sizeof(int)), αντιγράψτε τον a στις θέσεις 0..na-1 και τον b από τη θέση na.
SOL:
```
#include <stdio.h>
#include <stdlib.h>

int *concat(const int *a, int na, const int *b, int nb) {
    int *c = malloc((na + nb) * sizeof(int));
    if (c == NULL) return NULL;
    for (int i = 0; i < na; i++) c[i] = a[i];
    for (int j = 0; j < nb; j++) c[na + j] = b[j];
    return c;
}

int main(void) {
    int a[] = {4, 2, 23}, b[] = {17, 2, 8};
    int *c = concat(a, 3, b, 3);
    if (!c) return 1;
    for (int i = 0; i < 6; i++) printf("%d ", c[i]);
    printf("\n");
    free(c);
    return 0;
}
```
OUT: 4 2 23 17 2 8 

## Α13.14 | 13 | Διαίρεση στοιχείων με το 4 | interview-13-arrays-div4
S: Γράψτε μια συνάρτηση `div4` που δέχεται πίνακα ακεραίων και επιστρέφει νέο πίνακα ίδιου μήκους, όπου κάθε στοιχείο έχει διαιρεθεί με το 4.
X: `{8, 32, 4}` → `{2, 8, 1}`
H: Νέος πίνακας με malloc. Σκεφτείτε αν θέλετε ακέραια διαίρεση ή double, και ότι για μη αρνητικούς το `x >> 2` είναι ισοδύναμο με το `x / 4`.
SOL:
```
#include <stdio.h>
#include <stdlib.h>

int *div4(const int *a, int n) {
    int *c = malloc(n * sizeof(int));
    if (c == NULL) return NULL;
    for (int i = 0; i < n; i++)
        c[i] = a[i] / 4;
    return c;
}

int main(void) {
    int a[] = {8, 32, 4};
    int *c = div4(a, 3);
    if (!c) return 1;
    for (int i = 0; i < 3; i++) printf("%d ", c[i]);
    printf("\n");
    free(c);
    return 0;
}
```
OUT: 2 8 1 

## Α13.15 | 13 | Γινόμενο των άλλων στοιχείων | interview-13-arrays-product
S: Γράψτε μια συνάρτηση `product` που δέχεται πίνακα ακεραίων και επιστρέφει νέο πίνακα, όπου η θέση i περιέχει το γινόμενο όλων των ΑΛΛΩΝ στοιχείων (εκτός από το a[i]).
X: `{2, 3, 6}` → `{18, 12, 6}`
H: Η αφελής λύση είναι O(n²). Αν διαιρέσετε το συνολικό γινόμενο με a[i] πάτε σε O(n), αλλά προσέξτε τα μηδενικά! Ιδανικά: γινόμενα «από αριστερά» και «από δεξιά», χωρίς διαίρεση.
SOL:
```
#include <stdio.h>
#include <stdlib.h>

long *product(const int *a, int n) {
    long *c = malloc(n * sizeof(long));
    if (c == NULL) return NULL;
    long left = 1;
    for (int i = 0; i < n; i++) {   /* c[i] = product of a[0..i-1] */
        c[i] = left;
        left *= a[i];
    }
    long right = 1;
    for (int i = n - 1; i >= 0; i--) { /* times product of a[i+1..n-1] */
        c[i] *= right;
        right *= a[i];
    }
    return c;
}

int main(void) {
    int a[] = {2, 3, 6};
    long *c = product(a, 3);
    if (!c) return 1;
    for (int i = 0; i < 3; i++) printf("%ld ", c[i]);
    printf("\n");
    free(c);
    return 0;
}
```
OUT: 18 12 6 

## Α13.16 | 13 | Αντιστροφή πίνακα | interview-13-arrays-reverse-array
S: Γράψτε μια συνάρτηση `reverse_array` που δέχεται πίνακα ακεραίων και επιστρέφει ΝΕΟ πίνακα με τα στοιχεία σε αντίστροφη σειρά (ο αρχικός μένει ίδιος).
X: `{1, 3, 6}` → `{6, 3, 1}`
H: c[i] = a[n - 1 - i]. Προσοχή στο off-by-one!
SOL:
```
#include <stdio.h>
#include <stdlib.h>

int *reverse_array(const int *a, int n) {
    int *c = malloc(n * sizeof(int));
    if (c == NULL) return NULL;
    for (int i = 0; i < n; i++)
        c[i] = a[n - 1 - i];
    return c;
}

int main(void) {
    int a[] = {1, 3, 6};
    int *c = reverse_array(a, 3);
    if (!c) return 1;
    for (int i = 0; i < 3; i++) printf("%d ", c[i]);
    printf("\n");
    free(c);
    return 0;
}
```
OUT: 6 3 1 

## Α14.23 | 14 | Συνένωση strings | interview-14-arrays-concat-string
S: Γράψτε μια συνάρτηση `concat_string` που δέχεται δύο συμβολοσειρές `a` και `b` και επιστρέφει νέα συμβολοσειρά με το a ακολουθούμενο από το b.
X: `concat_string("hello ", "world")` → "hello world"
H: Δεσμεύστε strlen(a) + strlen(b) + 1 bytes (μην ξεχάσετε το '\0'!) και αντιγράψτε.
SOL:
```
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

char *concat_string(const char *a, const char *b) {
    size_t la = strlen(a), lb = strlen(b);
    char *c = malloc(la + lb + 1);
    if (c == NULL) return NULL;
    memcpy(c, a, la);
    memcpy(c + la, b, lb + 1);   /* +1 copies the '\0' */
    return c;
}

int main(void) {
    char *s = concat_string("hello ", "world");
    if (!s) return 1;
    printf("%s\n", s);
    free(s);
    return 0;
}
```
OUT: hello world

## Α14.24 | 14 | Συχνότητες γραμμάτων | interview-14-arrays-freq-letter
S: Γράψτε μια συνάρτηση `freq_letter` που δέχεται μια συμβολοσειρά και συμπληρώνει πίνακα 26 θέσεων με τη συχνότητα κάθε (λατινικού) γράμματος.
X: "banana" → a: 3, n: 2, b: 1
H: freq[ch - 'a']++ για πεζά (και ch - 'A' για κεφαλαία). Διατρέξτε μέχρι το '\0'.
SOL:
```
#include <stdio.h>

void freq_letter(const char *s, int freq[26]) {
    for (int i = 0; i < 26; i++) freq[i] = 0;
    for (; *s; s++) {
        if (*s >= 'a' && *s <= 'z') freq[*s - 'a']++;
        else if (*s >= 'A' && *s <= 'Z') freq[*s - 'A']++;
    }
}

int main(void) {
    int f[26];
    freq_letter("banana", f);
    for (int i = 0; i < 26; i++)
        if (f[i]) printf("%c:%d ", 'a' + i, f[i]);
    printf("\n");
    return 0;
}
```
OUT: a:3 b:1 n:2 

## Α14.25 | 14 | Η δική σας strcpy | interview-14-arrays-mystrcpy
S: Γράψτε μια συνάρτηση `mystrcpy(dest, src)` που αντιγράφει τη συμβολοσειρά src στη dest, μαζί με το '\0', χωρίς να χρησιμοποιήσετε τη strcpy.
X: src = "hello" → μετά την κλήση dest = "hello"
H: Αντιγράφετε χαρακτήρα-χαρακτήρα μέχρι και το '\0'. Ο καλών εξασφαλίζει ότι η dest έχει αρκετό χώρο.
SOL:
```
#include <stdio.h>

char *mystrcpy(char *dest, const char *src) {
    char *d = dest;
    while ((*d++ = *src++) != '\0')
        ;
    return dest;
}

int main(void) {
    char dest[16];
    printf("%s\n", mystrcpy(dest, "hello"));
    return 0;
}
```
OUT: hello

## Α14.26 | 14 | Η δική σας strlen | interview-14-arrays-mystrlen
S: Γράψτε μια συνάρτηση `mystrlen` που επιστρέφει το μήκος μιας συμβολοσειράς (χωρίς το '\0'), όπως η strlen.
X: "hello" → 5
H: Προχωρήστε έναν δείκτη μέχρι το '\0'. Το μήκος είναι η διαφορά των δύο δεικτών.
SOL:
```
#include <stdio.h>
#include <stddef.h>

size_t mystrlen(const char *s) {
    const char *p = s;
    while (*p) p++;
    return p - s;
}

int main(void) {
    printf("%zu\n", mystrlen("hello"));
    return 0;
}
```
OUT: 5

## Α14.27 | 14 | Αντιστροφή string | interview-14-arrays-reverse-string
S: Γράψτε μια συνάρτηση `reverse` που δέχεται μια συμβολοσειρά και την επιστρέφει αντεστραμμένη.
X: "hello" → "olleh"
H: Επί τόπου με δύο δείκτες (αρχή/τέλος) που ανταλλάσσουν χαρακτήρες και πλησιάζουν: O(n) χρόνος, O(1) χώρος. Δεν μπορείτε να αλλάξετε string literal, οπότε χρησιμοποιήστε char[].
SOL:
```
#include <stdio.h>
#include <string.h>

char *reverse(char *s) {
    size_t n = strlen(s);
    if (n == 0) return s;
    for (size_t i = 0, j = n - 1; i < j; i++, j--) {
        char t = s[i];
        s[i] = s[j];
        s[j] = t;
    }
    return s;
}

int main(void) {
    char s[] = "hello";
    printf("%s\n", reverse(s));
    return 0;
}
```
OUT: olleh

## Α16.28 | 16 | Το διπλό στοιχείο | interview-16-algorithms-find-duplicate
S: Γράψτε μια συνάρτηση `find_duplicate` που δέχεται πίνακα ακεραίων όπου όλα τα στοιχεία είναι διαφορετικά εκτός από ένα που εμφανίζεται δύο φορές, και επιστρέφει αυτό το στοιχείο.
X: `{8, 1, 5, 42, 7, 3, 42}` → 42
H: Δύο βρόχοι: O(n²). Ταξινόμηση και έλεγχος γειτόνων: O(n log n). Αν οι τιμές είναι σε μικρό εύρος, πίνακας «σημαδιών» δίνει O(n).
SOL:
```
#include <stdio.h>
#include <stdlib.h>

static int cmp(const void *x, const void *y) {
    int a = *(const int *)x, b = *(const int *)y;
    return (a > b) - (a < b);
}

int find_duplicate(int *a, int n) {   /* note: sorts a in place */
    qsort(a, n, sizeof(int), cmp);
    for (int i = 1; i < n; i++)
        if (a[i] == a[i - 1]) return a[i];
    return -1;
}

int main(void) {
    int a[] = {8, 1, 5, 42, 7, 3, 42};
    printf("%d\n", find_duplicate(a, 7));
    return 0;
}
```
OUT: 42

## Α16.29 | 16 | Το στοιχείο χωρίς ζευγάρι | interview-16-algorithms-find-unique
S: Γράψτε μια συνάρτηση `find_unique` που δέχεται πίνακα ακεραίων όπου κάθε τιμή εμφανίζεται ακριβώς δύο φορές εκτός από μία, και επιστρέφει αυτή τη μοναδική τιμή.
X: `{8, 1, 5, 42, 8, 5, 2, 2, 1}` → 42
H: x ^ x = 0 και x ^ 0 = x, οπότε το XOR όλων των στοιχείων αφήνει μόνο το μοναδικό: O(n) χρόνος, O(1) χώρος.
SOL:
```
#include <stdio.h>

int find_unique(const int *a, int n) {
    int r = 0;
    for (int i = 0; i < n; i++)
        r ^= a[i];
    return r;
}

int main(void) {
    int a[] = {8, 1, 5, 42, 8, 5, 2, 2, 1};
    printf("%d\n", find_unique(a, 9));
    return 0;
}
```
OUT: 42

## Α16.30 | 16 | Η get_two_chars | interview-16-pointers-get-two-chars
S: Γράψτε μια συνάρτηση `get_two_chars` που διαβάζει δύο χαρακτήρες από την πρότυπη είσοδο και τους «επιστρέφει» στον καλούντα.
X: Είσοδος `ok` → c1 = 'o', c2 = 'k'
H: Μια συνάρτηση C επιστρέφει μία τιμή, οπότε περάστε δείκτες (`int *c1, int *c2`) και γράψτε σε αυτούς. Επιστρέψτε πόσους χαρακτήρες διαβάσατε, για τον χειρισμό του EOF.
SOL:
```
#include <stdio.h>

/* Returns how many chars were read (0, 1 or 2) */
int get_two_chars(int *c1, int *c2) {
    if ((*c1 = getchar()) == EOF) return 0;
    if ((*c2 = getchar()) == EOF) return 1;
    return 2;
}

int main(void) {
    int a, b;
    if (get_two_chars(&a, &b) == 2)
        printf("%c %c\n", a, b);
    return 0;
}
```
IN: ok
OUT: o k

## Α17.14 | 17 | Δημοφιλές στοιχείο | interview-17-algorithms-popular-element
S: Γράψτε μια συνάρτηση `popular_element` που δέχεται ΤΑΞΙΝΟΜΗΜΕΝΟ πίνακα ακεραίων και επιστρέφει ένα στοιχείο που αποτελεί τουλάχιστον το 25% των στοιχείων του. Υπάρχει σίγουρα τέτοιο στοιχείο.
X: `{2, 3, 3, 3, 4, 5, 6, 7, 8, 9}` → 3
H: Εφόσον ο πίνακας είναι ταξινομημένος, οι ίδιες τιμές είναι συνεχόμενες. Για κάθε i αρκεί να ελέγξετε αν a[i] == a[i + n/4]: O(n). Με δυαδική αναζήτηση στα σημεία n/4, n/2, 3n/4 φτάνετε σε O(log n).
SOL:
```
#include <stdio.h>

int popular_element(const int *a, int n) {
    int span = (n + 3) / 4 - 1;   /* ceil(n/4) - 1 */
    if (span < 0) span = 0;
    for (int i = 0; i + span < n; i++)
        if (a[i] == a[i + span])
            return a[i];
    return a[0];
}

int main(void) {
    int a[] = {2, 3, 3, 3, 4, 5, 6, 7, 8, 9};
    printf("%d\n", popular_element(a, 10));
    return 0;
}
```
OUT: 3
