#include <stdint.h>
#include <stdio.h>
#include <string.h>

#define FLAG_LEN 21

static uint8_t swap_neighbors(uint8_t value) {
    return (uint8_t)(((value & 0x55u) << 1) | ((value & 0xaau) >> 1));
}

static uint8_t rotate_left(uint8_t value, unsigned count) {
    return (uint8_t)((value << count) | (value >> (8u - count)));
}

static int valid(const char *candidate) {
    static const uint8_t salt[4] = {0x39, 0xa7, 0x52, 0xc1};
    static const uint8_t expected[FLAG_LEN] = {
        0x58, 0xc7, 0x9d, 0x96, 0x8b, 0x8f, 0x80,
        0x58, 0x37, 0x0a, 0x73, 0xa6, 0x63, 0x8b,
        0x88, 0xfa, 0x92, 0xa0, 0x67, 0x56, 0xd8
    };
    uint8_t state = 0x6d;

    if (strlen(candidate) != FLAG_LEN) {
        return 0;
    }

    for (size_t i = 0; i < FLAG_LEN; ++i) {
        uint8_t mixed = (uint8_t)((uint8_t)candidate[i] + salt[i % 4] + state);
        uint8_t transformed = rotate_left(swap_neighbors(mixed), (unsigned)(i % 5) + 1u);
        if (transformed != expected[i]) {
            return 0;
        }
        state = (uint8_t)(state + transformed + 0x13u);
    }
    return 1;
}

int main(void) {
    char input[128];

    fputs("Enter access code: ", stdout);
    fflush(stdout);
    if (fgets(input, sizeof(input), stdin) == NULL) {
        return 1;
    }
    input[strcspn(input, "\r\n")] = '\0';

    if (valid(input)) {
        puts("Access granted");
        return 0;
    }
    puts("Access denied");
    return 1;
}
