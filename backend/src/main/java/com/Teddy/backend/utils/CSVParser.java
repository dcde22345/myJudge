package com.Teddy.backend.utils;

import com.Teddy.backend.entity.Student;
import org.springframework.web.multipart.MultipartFile;

import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * Utility class for parsing CSV files
 */
public class CSVParser {

    /**
     * Parse CSV file containing student data and convert to Student entities
     * with auto-generated passwords
     * 
     * @param file CSV file with student data
     * @return Map containing parsed students and import statistics
     * @throws IOException If an I/O error occurs during file reading
     * @throws IllegalArgumentException If the CSV format is invalid
     */
    public static Map<String, Object> parseStudentCSV(MultipartFile file) throws IOException {
        List<Student> students = new ArrayList<>();
        Map<String, Object> result = new HashMap<>();
        int importedCount = 0;
        List<String> errorMessages = new ArrayList<>();
        
        try (BufferedReader reader = new BufferedReader(new InputStreamReader(file.getInputStream()))) {
            // Read header to get column indexes
            String headerLine = reader.readLine();
            if (headerLine == null) {
                throw new IllegalArgumentException("CSV file is empty");
            }
            
            String[] headers = headerLine.split(",");
            int idIndex = -1, nameIndex = -1, colorIndex = -1;
            
            for (int i = 0; i < headers.length; i++) {
                String header = headers[i].trim().toLowerCase();
                switch (header) {
                    case "id":
                    case "student_id":
                    case "studentid":
                        idIndex = i;
                        break;
                    case "name":
                    case "student_name":
                    case "studentname":
                        nameIndex = i;
                        break;
                    case "color":
                        colorIndex = i;
                        break;
                }
            }
            
            // Validate required columns are present
            if (idIndex == -1 || nameIndex == -1) {
                throw new IllegalArgumentException("CSV must contain at least id and name columns");
            }
            
            // Parse data rows
            String line;
            int lineNumber = 1; // Starting from 1 to account for header
            
            while ((line = reader.readLine()) != null) {
                lineNumber++;
                if (line.trim().isEmpty()) {
                    continue;  // Skip empty lines
                }
                
                try {
                    String[] values = line.split(",");
                    if (values.length <= Math.max(idIndex, nameIndex)) {
                        errorMessages.add("Line " + lineNumber + ": Row contains fewer columns than expected");
                        continue;
                    }
                    
                    Student student = new Student();
                    
                    // Parse and set student ID
                    try {
                        student.setId(Long.parseLong(values[idIndex].trim()));
                    } catch (NumberFormatException e) {
                        errorMessages.add("Line " + lineNumber + ": Invalid student ID format: " + values[idIndex]);
                        continue;
                    }
                    
                    // Set student name
                    student.setName(values[nameIndex].trim());
                    
                    // Generate a random password
                    student.setPassword(StudentPasswordGenerator.generatePassword());
                    
                    // Set color if available
                    if (colorIndex != -1 && colorIndex < values.length) {
                        student.setColor(values[colorIndex].trim());
                    } else {
                        student.setColor("#000000"); // Default color
                    }
                    
                    students.add(student);
                    importedCount++;
                } catch (Exception e) {
                    errorMessages.add("Line " + lineNumber + ": " + e.getMessage());
                }
            }
        }
        
        result.put("students", students);
        result.put("importedCount", importedCount);
        result.put("errorMessages", errorMessages);
        
        return result;
    }
} 