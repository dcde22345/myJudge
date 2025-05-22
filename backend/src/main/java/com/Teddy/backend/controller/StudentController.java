package com.Teddy.backend.controller;

import com.Teddy.backend.entity.Student;
import com.Teddy.backend.model.StudentBO;
import com.Teddy.backend.service.StudentService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.Map;

@CrossOrigin(origins = "http://localhost:3000")
@RestController
@RequestMapping("/student")
public class StudentController {
    @Autowired
    private StudentService studentService;

    @PostMapping("/add")
    public ResponseEntity<Void> addStudent(@RequestBody StudentBO studentBo) {
        System.out.println("正在add" );
        if(studentService.add(studentBo)==false)
        {
            return new ResponseEntity<>(HttpStatus.UNAUTHORIZED);
        }

        return new ResponseEntity<>(HttpStatus.CREATED);
    }

    @PostMapping("/login")
    public ResponseEntity<Void> studentLogin(@RequestBody StudentBO studentBo) {
        System.out.println("===== 接收到學生登入請求 =====");
        System.out.println("原始請求數據: " + studentBo.toString());
        System.out.println("學生ID: " + studentBo.getId());
        System.out.println("密碼長度: " + (studentBo.getPassword() != null ? studentBo.getPassword().length() : 0));
        
        try {
            if (studentService.validateLogin(studentBo.getId(), studentBo.getPassword())) {
                System.out.println("學生驗證成功！");
                return new ResponseEntity<>(HttpStatus.ACCEPTED);
            } else {
                System.out.println("學生驗證失敗！");
                return new ResponseEntity<>(HttpStatus.UNAUTHORIZED);
            }
        } catch (Exception e) {
            System.out.println("學生登入處理過程中發生錯誤: " + e.getMessage());
            e.printStackTrace();
            return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    @GetMapping("/getNameById/{studentId}")
    public ResponseEntity<String> getStudentNameById(@PathVariable("studentId") Long id) {
        return ResponseEntity.ok(studentService.getStudentNameById(id));
    }

    @PutMapping("/update")
    public ResponseEntity<Void> updateStudent(@RequestBody StudentBO studentBo) {
        boolean success = studentService.updateStudent(studentBo);
        if (success) {
            return new ResponseEntity<>(HttpStatus.OK);
        } else {
            return new ResponseEntity<>(HttpStatus.UNAUTHORIZED);
        }
    }
    
    /**
     * Get all students with limited information (id and name only)
     * 
     * @return List of students with only id and name fields
     */
    @GetMapping("/all")
    public ResponseEntity<List<Student>> getAllStudents() {
        List<Student> students = studentService.getAllStudents();
        return new ResponseEntity<>(students, HttpStatus.OK);
    }
    
    /**
     * Get all students with complete information (including passwords)
     * This endpoint should be secured and used only by administrative interfaces
     * 
     * @return List of students with all fields including password and color
     */
    @GetMapping("/all-with-passwords")
    public ResponseEntity<List<Student>> getAllStudentsWithPasswords() {
        List<Student> students = studentService.getAllStudentsWithPasswords();
        return new ResponseEntity<>(students, HttpStatus.OK);
    }
    
    /**
     * Import students from a CSV file
     * 
     * @param file The CSV file containing student data (id, name)
     * @return ResponseEntity with import results
     */
    @PostMapping("/import")
    public ResponseEntity<?> importStudentsFromCSV(@RequestParam("file") MultipartFile file) {
        try {
            if (file.isEmpty()) {
                return new ResponseEntity<>(
                    Map.of("importedCount", 0, "message", "CSV file is empty"), 
                    HttpStatus.BAD_REQUEST);
            }
            
            String contentType = file.getContentType();
            String filename = file.getOriginalFilename();
            
            // Check if it's a CSV file
            if ((contentType != null && !contentType.equals("text/csv") && !contentType.equals("application/vnd.ms-excel")) 
                    && (filename != null && !filename.toLowerCase().endsWith(".csv"))) {
                return new ResponseEntity<>(
                    Map.of("importedCount", 0, "message", "File must be a CSV"), 
                    HttpStatus.BAD_REQUEST);
            }
            
            Map<String, Object> response = studentService.importStudentsFromCSV(file);
            return new ResponseEntity<>(response, HttpStatus.OK);
            
        } catch (IOException e) {
            return new ResponseEntity<>(
                Map.of("importedCount", 0, "message", "Error reading CSV file: " + e.getMessage()), 
                HttpStatus.INTERNAL_SERVER_ERROR);
        } catch (Exception e) {
            return new ResponseEntity<>(
                Map.of("importedCount", 0, "message", "Error importing students: " + e.getMessage()), 
                HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
    
    /**
     * Download the password CSV file for imported students
     * 
     * @param ids Comma-separated list of student IDs
     * @param passwords Comma-separated list of plaintext passwords
     * @param names Comma-separated list of student names
     * @return CSV file with student credentials
     */
    @GetMapping("/download-passwords")
    public ResponseEntity<byte[]> downloadPasswordsCSV(
            @RequestParam("ids") List<String> ids,
            @RequestParam("passwords") List<String> passwords,
            @RequestParam("names") List<String> names) {
        
        try {
            if (ids.isEmpty() || passwords.isEmpty() || names.isEmpty() || 
                ids.size() != passwords.size() || ids.size() != names.size()) {
                return new ResponseEntity<>(HttpStatus.BAD_REQUEST);
            }
            
            // Generate CSV content
            StringBuilder csvContent = new StringBuilder();
            csvContent.append("學號,姓名,初始密碼\n");
            
            for (int i = 0; i < ids.size(); i++) {
                csvContent.append(ids.get(i)).append(",")
                        .append(names.get(i)).append(",")
                        .append(passwords.get(i)).append("\n");
            }
            
            // Prepare response
            byte[] csvBytes = csvContent.toString().getBytes(StandardCharsets.UTF_8);
            
            // Configure headers for file download
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.parseMediaType("text/csv"));
            headers.setContentDispositionFormData("attachment", "student_passwords.csv");
            headers.setContentLength(csvBytes.length);
            
            return new ResponseEntity<>(csvBytes, headers, HttpStatus.OK);
            
        } catch (Exception e) {
            return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
}
