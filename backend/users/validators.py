from rest_framework import serializers


def validate_ecuador_cedula(value: str) -> str:

    if not value.isdigit():
        raise serializers.ValidationError("National ID must contain only digits.")

    if len(value) != 10:
        raise serializers.ValidationError("National ID must be exactly 10 digits.")

    province = int(value[:2])
    if province < 1 or province > 24:
        raise serializers.ValidationError(
            "Invalid province code. First two digits must be between 01 and 24."
        )

    third_digit = int(value[2])
    if third_digit >= 6:
        raise serializers.ValidationError(
            "Invalid national ID: third digit must be less than 6."
        )

    # Checksum algorithm
    coefficients = [2, 1, 2, 1, 2, 1, 2, 1, 2]
    total = 0
    for i in range(9):
        product = int(value[i]) * coefficients[i]
        if product > 9:
            product -= 9
        total += product

    check_digit = (10 - (total % 10)) % 10

    if check_digit != int(value[9]):
        raise serializers.ValidationError("Invalid national ID: checksum does not match.")

    return value
