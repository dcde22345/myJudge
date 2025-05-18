import math

def prime_checker():
    number = int(input()) # 拿掉 "Enter Input:"

    if number <= 1:
        print("NO")
        return

    for i in range(2, int(math.sqrt(number)) + 1):
        if number % i == 0:
            print("NO")
            return

    print("YES")

# 測試
prime_checker()