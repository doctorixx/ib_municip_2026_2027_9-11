
#!/usr/bin/env python3

FLAG_LEN = 21

salt = [0x39, 0xA7, 0x52, 0xC1]

expected = [
    0x58, 0xC7, 0x9D, 0x96, 0x8B, 0x8F, 0x80,
    0x58, 0x37, 0x0A, 0x73, 0xA6, 0x63, 0x8B,
    0x88, 0xFA, 0x92, 0xA0, 0x67, 0x56, 0xD8
]


# Страшная фигня

def ZEXT816(value):
    return value & ((1 << 128) - 1)


def SUB161(value, offset):
    return (value >> (offset * 8)) & 0xFF

# Конец страшной фигни

def swap_neighbors(value):
    return (
        ((value * 2) & 0xAA) |
        ((value >> 1) & 0x55)
    ) & 0xFF


def rotate_left(value, count):
    count &= 7
    return (
        (value << count) |
        (value >> (8 - count))
    ) & 0xFF




def get_bVar3(uVar8):
    auVar1 = ZEXT816(uVar8)

    magic = ZEXT816(0xCCCCCCCCCCCCCCCD)

    product = ZEXT816(auVar1 * magic)

    bVar3 = (
        (
            uVar8 -
            (
                (SUB161(product, 8) & 0xFC)
                + (uVar8 // 5)
            )
        ) + 1
    ) & 7

    return bVar3


# Итого

def valid(candidate):
    if len(candidate) != FLAG_LEN:
        return False

    iVar9 = 0x6D

    for uVar8 in range(FLAG_LEN):

        uVar4 = (
            candidate[uVar8]
            + salt[uVar8 & 3]
            + iVar9
        ) & 0xFF

        bVar2 = swap_neighbors(uVar4)

        bVar3 = get_bVar3(uVar8)

        bVar3 = rotate_left(bVar2, bVar3)

        if bVar3 != expected[uVar8]:
            return uVar8

        iVar9 = (
            iVar9 + 0x13 + bVar3
        ) & 0xFF

    return -1


def brute():
    candidate = bytearray(b"0" * FLAG_LEN)
    for i in range(FLAG_LEN):
        for char in range(32, 127):
            candidate[i] = char
            result = valid(candidate)
            if result == -1 or result > i:
                break
    print(candidate.decode())


if __name__ == "__main__":
    brute()