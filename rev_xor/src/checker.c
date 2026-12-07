#define _POSIX_C_SOURCE 200809L
#include <stdint.h>
#include <stdio.h>
#include <stdlib.h>
#include <sys/types.h>

enum { FLAG_LEN = 33 };

static const uint8_t key_seed[FLAG_LEN] = {
    0x92, 0xc6, 0x67, 0x20, 0xbd, 0x2e, 0x03, 0x9e, 0xc3, 0x97, 0x00,
    0x6d, 0x79, 0x44, 0x1a, 0x87, 0x0e, 0xbe, 0xb7, 0xe9, 0xb3, 0x8c,
    0xcc, 0x93, 0xc1, 0x22, 0x21, 0xd3, 0xde, 0x4f, 0x1a, 0xfa, 0xf9,
};

static const uint8_t sealed[FLAG_LEN] = {
    0x13, 0x63, 0x86, 0x0c, 0xb1, 0x24, 0xd1, 0x50, 0x5d, 0x6a, 0xfc,
    0x8b, 0xac, 0xa2, 0xf4, 0x5e, 0xe7, 0x7c, 0x54, 0x24, 0x1d, 0x9a,
    0xf5, 0x46, 0x5f, 0xb3, 0xdc, 0x2c, 0xe7, 0x66, 0x6f, 0xc4, 0xf0,
};

static void assemble(uint8_t key[FLAG_LEN], uint8_t target[FLAG_LEN])
{
    for (size_t j = 0; j < FLAG_LEN; ++j) {
        size_t i = (7 * j + 5) % FLAG_LEN;
        key[i] = key_seed[j] ^ (uint8_t)(0x5d + 13 * j);
        target[i] = sealed[j] ^ (uint8_t)(0xa7 + 17 * j);
    }
}

static int check(const unsigned char *input, size_t length)
{
    uint8_t key[FLAG_LEN];
    uint8_t target[FLAG_LEN];
    assemble(key, target);

    if (length != FLAG_LEN)
        return 0;

    unsigned int mismatch = 0;
    for (size_t i = 0; i < FLAG_LEN; ++i)
        mismatch |= (uint8_t)(input[i] ^ key[i]) ^ target[i];
    return mismatch == 0;
}

int main(void)
{
    char *line = NULL;
    size_t capacity = 0;
    puts("Enter the access code:");
    ssize_t count = getline(&line, &capacity, stdin);
    if (count < 0) {
        free(line);
        return 1;
    }

    size_t length = (size_t)count;
    if (length && line[length - 1] == '\n')
        --length;

    int valid = check((const unsigned char *)line, length);
    free(line);
    puts(valid ? "Access granted." : "Access denied.");
    return valid ? 0 : 1;
}
