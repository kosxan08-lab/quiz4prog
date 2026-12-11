# 18 | Ταξινόμηση και Δομές

Q: Πόσος χώρος δεσμεύεται από τη δήλωση `int array[5][10];` και ποιο είναι το `sizeof(array[3])` (sizeof(int) = 4);
A) 50 bytes και 10
*B) 200 bytes και 40
C) 200 bytes και 4
D) 50 bytes και 40
E: 5·10·4 = 200 bytes συνολικά. Το array[3] είναι μια γραμμή: 10·sizeof(int) = 40.

Q: Πώς αναγνωρίζουμε πολυπλοκότητα O(log n) από τη συμπεριφορά ενός προγράμματος;
A) Οι επαναλήψεις διπλασιάζονται όταν διπλασιάζεται το N
*B) Οι επαναλήψεις αυξάνονται κατά σταθερό αριθμό όταν το N πολλαπλασιάζεται επί σταθερά (π.χ. N=10 δίνει 1, N=100 δίνει 2, N=1000 δίνει 3)
C) Οι επαναλήψεις μένουν σταθερές
D) Οι επαναλήψεις τετραγωνίζονται
E: Το πρόβλημα «σπάει» σε μικρότερο υποπρόβλημα κατά σταθερό παράγοντα σε κάθε βήμα.

Q: Πώς προσπελαύνουμε το πεδίο year της μεταβλητής `struct student st1`;
A) `st1->year`
*B) `st1.year`
C) `st1[year]`
D) `student.year`
E: Η τελεία `.` χρησιμοποιείται για μεταβλητή δομής, και το `->` για δείκτη σε δομή.

Q: Αν `Student *p = &st1;`, ποια έκφραση είναι ισοδύναμη με το `p->year`;
A) `*p.year`
*B) `(*p).year`
C) `p.year`
D) `&p.year`
E: Το `*p.year` σημαίνει `*(p.year)` λόγω προτεραιότητας, γι' αυτό χρειάζονται παρενθέσεις ή το `->`.

Q: Σε τυπικό σύστημα (32-bit με -m32), τι τυπώνει το `sizeof(pixel)`;
CODE:
```
struct pixel_tag {
  char red;
  char green;
  char blue;
  int alpha;
} pixel;
```
A) 7
*B) 8
C) 16
D) 4
E: 3 chars, 1 byte padding και 4 bytes int: ο compiler στοιχίζει το int σε πολλαπλάσιο του 4 (memory alignment).

Q: Τι τυπώνει το `sizeof(pixel)` εδώ (τυπικό σύστημα);
CODE:
```
struct {
  char red;   int alpha;
  char green; int beta;
  char blue;  int gamma;
} pixel;
```
A) 15
B) 12
*C) 24
D) 18
E: Κάθε char ακολουθείται από 3 bytes padding πριν από το int: 3·(1+3+4) = 24. Μόνο τα 15 bytes χρησιμοποιούνται, και η σειρά των πεδίων μετράει.

Q: Τι ισχύει για την ανάθεση `pt2 = pt1;` όπου και τα δύο είναι `struct point`;
*A) Επιτρέπεται και αντιγράφει όλα τα πεδία
B) Απαγορεύεται, όπως στους πίνακες
C) Αντιγράφει μόνο το πρώτο πεδίο
D) Κάνει το pt2 να δείχνει στο pt1
E: Αντίθετα με τους πίνακες, οι δομές ίδιου τύπου ανατίθενται. Δομές διαφορετικού τύπου όμως (ακόμα και με ίδια πεδία) δίνουν σφάλμα.

Q: Μπορούμε να γράψουμε `if (pt1 == pt2)` για δύο δομές `struct point`;
A) Ναι, συγκρίνει όλα τα πεδία
B) Ναι, συγκρίνει τις διευθύνσεις
*C) Όχι, δίνει σφάλμα μεταγλώττισης, και πρέπει να συγκρίνουμε τα πεδία ένα-ένα
D) Μόνο αν οι δομές έχουν int πεδία
E: `invalid operands to binary ==`.

Q: Μετά από `typedef int page[1024];` και `page mypage;`, τι τυπώνει το `sizeof(mypage)` (int = 4 bytes);
A) 1024
*B) 4096
C) 4
D) 8
E: Το mypage είναι πίνακας 1024 int.

Q: Τι τυπώνει το πρόγραμμα;
CODE:
```
typedef struct { int day; int month; int year; } Date;
Date d1 = {1, 10, 2023};
Date *d2 = &d1;
d2->day = 2;
Date *d3 = malloc(sizeof(Date));
*d3 = *d2;
d3->month = 12; d3->day = 11;
printf("Diff: %d/%d/%d\n", d3->day - d1.day,
       d3->month - d1.month, d3->year - d1.year);
```
A) Diff: 10/2/0
*B) Diff: 9/2/0
C) Diff: 0/0/0
D) Diff: 9/0/0
E: Το d2 δείχνει στο d1, άρα d1.day = 2. Το d3 είναι αντίγραφο που μετά αλλάζει: 11-2 = 9, 12-10 = 2, 2023-2023 = 0.

Q: Τι τιμή παίρνει το πεδίο grade;
CODE:
```
struct student {
  char first_name[128];
  char last_name[128];
  unsigned int year;
  double grade;
};
struct student st1 = {"Thanos", "Barbounis", 1};
```
*A) 0.0
B) Σκουπίδια (απροσδιόριστη τιμή)
C) 1
D) Σφάλμα μεταγλώττισης
E: Σε αρχικοποίηση με { }, τα πεδία που παραλείπονται γίνονται 0.

Q: Πώς αλλάζουμε το έτος ενημέρωσης σε εμφωλευμένη δομή;
CODE:
```
struct date { int day, month, year; };
struct product {
  char *name;
  double price;
  struct date created;
  struct date updated;
} prod;
```
A) `prod->updated->year = 2023;`
*B) `prod.updated.year = 2023;`
C) `prod.year = 2023;`
D) `updated.year = 2023;`
E: Χρησιμοποιούμε την τελεία όσες φορές χρειάζεται.

Q: Ποια από τα παρακάτω είναι έγκυρη χρήση του typedef;
A) `typedef Student struct student;`
*B) `typedef struct student Student;`
C) `typedef = struct student Student;`
D) `struct typedef student Student;`
E: Σύνταξη: `typedef υπάρχων_τύπος νέος_τύπος;`. Η ετικέτα μπορεί και να παραλειφθεί: `typedef struct { ... } Student;`.

Q: Ποια είναι η χωρική πολυπλοκότητα του selection sort της διάλεξης;
*A) O(1)
B) O(n)
C) O(log n)
D) O(n²)
E: Ταξινομεί επί τόπου (in-place), χρειάζεται μόνο λίγες βοηθητικές μεταβλητές.

Q: Τι γίνεται στο insertion sort σε κάθε επανάληψη του εξωτερικού βρόχου;
A) Βρίσκουμε το ελάχιστο και το βάζουμε μπροστά
*B) Το νέο στοιχείο «κατεβαίνει» προς τα αριστερά με ανταλλαγές μέχρι να μπει στη σωστή θέση του ήδη ταξινομημένου τμήματος
C) Χωρίζουμε τον πίνακα στη μέση
D) Επιλέγουμε pivot
E: `while (j >= 0 && x[j] > x[j+1]) { swap(&x[j], &x[j+1]); j--; }`
