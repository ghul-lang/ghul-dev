#include <stdio.h>
#include "calling-ghul-2.h"

int main(void) {
    char buffer[32];

    if (sort_words("pear apple fig", buffer, sizeof buffer) >= 0) {
        printf("%s\n", buffer);
    }

    printf("%d\n", sort_words("pear apple fig", buffer, 4));
}
