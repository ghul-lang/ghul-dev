#include <stdio.h>
#include "calling-ghul-3.h"

int main(void) {
    int id = average_new();

    average_add(id, 2.0);
    average_add(id, 5.0);

    printf("%.1f\n", average_value(id));
    printf("%d\n", average_add(99, 1.0));
}
