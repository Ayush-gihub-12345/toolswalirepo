#include <stdio.h>

/* Greatest common divisor */
int gcd(int a, int b) { return b ? gcd(b, a % b) : a; }

int main(void) {
    printf("%d\n", gcd(84, 36)); /* 12 */
    return 0;
}
