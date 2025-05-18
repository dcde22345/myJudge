def reverse_string():
    input_string = input() # 拿掉 "Enter Input:"
    reversed_string = input_string[::-1]
    print(reversed_string)

# 測試
reverse_string()