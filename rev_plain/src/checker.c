#include <stdio.h>
#include <string.h>

int main(int argc, char **argv) {
    const char *expected = "vsosh{kot0akula_lyubit_rybku}";

    if (argc != 2) {
        fprintf(stderr, "Usage: %s <flag>\n", argv[0]);
        return 2;
    }

    if (strcmp(argv[1], expected) == 0) {
        puts("Correct!");
        return 0;
    }

    puts("Wrong flag.");
    return 1;
}
