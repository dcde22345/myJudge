package com.Teddy.backend.utils;

import java.security.SecureRandom;
import java.util.Arrays;
import java.util.Collections;
import java.util.List;
import java.util.stream.Collectors;

/**
 * Utility class for generating secure random passwords
 */
public class StudentPasswordGenerator {
    
    private static final String LOWERCASE = "abcdefghijklmnopqrstuvwxyz";
    private static final String UPPERCASE = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    private static final String DIGITS = "0123456789";
    private static final String SPECIAL = "!@#$%^&*()_-+=<>?";
    
    private static final SecureRandom random = new SecureRandom();
    
    /**
     * Generate a random password with specified length and complexity
     *
     * @param length Password length
     * @param includeUppercase Include uppercase letters
     * @param includeDigits Include digits
     * @param includeSpecial Include special characters
     * @return Generated password
     */
    public static String generatePassword(int length, boolean includeUppercase, 
                                         boolean includeDigits, boolean includeSpecial) {
        StringBuilder chars = new StringBuilder(LOWERCASE);
        
        if (includeUppercase) {
            chars.append(UPPERCASE);
        }
        
        if (includeDigits) {
            chars.append(DIGITS);
        }
        
        if (includeSpecial) {
            chars.append(SPECIAL);
        }
        
        String allChars = chars.toString();
        return random.ints(length, 0, allChars.length())
                .mapToObj(i -> String.valueOf(allChars.charAt(i)))
                .collect(Collectors.joining());
    }
    
    /**
     * Generate a random password with default settings
     * (8 characters, with uppercase and digits, no special characters)
     *
     * @return Generated password
     */
    public static String generatePassword() {
        return generatePassword(8, true, true, false);
    }
    
    /**
     * Generate a secure random password with required character classes
     * 
     * @param length Password length (minimum 8)
     * @return Secure random password
     */
    public static String generateSecurePassword(int length) {
        if (length < 8) {
            length = 8; // Minimum secure length
        }
        
        // Generate base parts of password to ensure it has at least one of each required type
        String lower = String.valueOf(LOWERCASE.charAt(random.nextInt(LOWERCASE.length())));
        String upper = String.valueOf(UPPERCASE.charAt(random.nextInt(UPPERCASE.length())));
        String digit = String.valueOf(DIGITS.charAt(random.nextInt(DIGITS.length())));
        String special = String.valueOf(SPECIAL.charAt(random.nextInt(SPECIAL.length())));
        
        // Generate remaining characters
        String remaining = random.ints(length - 4, 0, 
                (LOWERCASE + UPPERCASE + DIGITS + SPECIAL).length())
                .mapToObj(i -> String.valueOf((LOWERCASE + UPPERCASE + DIGITS + SPECIAL).charAt(i)))
                .collect(Collectors.joining());
        
        // Combine all parts
        String password = lower + upper + digit + special + remaining;
        
        // Shuffle the password
        List<Character> chars = password.chars()
                .mapToObj(c -> (char)c)
                .collect(Collectors.toList());
        Collections.shuffle(chars, random);
        
        return chars.stream()
                .map(String::valueOf)
                .collect(Collectors.joining());
    }
} 