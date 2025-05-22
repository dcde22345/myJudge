package com.Teddy.backend.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import com.Teddy.backend.dao.StudentDao;
import com.Teddy.backend.entity.Student;
import com.Teddy.backend.model.StudentBO;
import com.Teddy.backend.utils.CSVParser;
import com.Teddy.backend.utils.StudentPasswordGenerator;

import java.io.IOException;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;
import java.util.stream.StreamSupport;

@Service
public class StudentService {

    @Autowired
    private StudentDao studentDao;

    @Autowired
    private BCryptPasswordEncoder bCryptPasswordEncoder;

    public boolean add(StudentBO bo) {
        //if (validContributor.isStudentValidId(bo.getId()) == false) {
        //    return false;
        //}
        System.out.println("正在add service" );
        Student entity = new Student();
        entity.setId(bo.getId());
        entity.setName("同學");
        // Encrypt password before saving to database
        String encodedPassword = bCryptPasswordEncoder.encode(bo.getPassword());
        entity.setPassword(encodedPassword);
        studentDao.save(entity);
        return true;
    }

    public boolean validateLogin(Long id, String password) {
        System.out.println("嘗試驗證學生: ID=" + id + ", 密碼長度=" + (password != null ? password.length() : 0));
        Optional<Student> studentOptional = studentDao.findById(id);
        if (studentOptional.isPresent()) {
            Student student = studentOptional.get();
            System.out.println("找到學生: " + student.getName());
            // Use the password encoder to check if the raw password matches the hashed one
            boolean matches = bCryptPasswordEncoder.matches(password, student.getPassword());
            System.out.println("密碼匹配結果: " + matches);
            return matches;
        }
        System.out.println("學生ID不存在: " + id);
        return false;
    }

    public String getStudentNameById(Long id) {
        Optional<Student> studentOptional = studentDao.findById(id);
        if (studentOptional.isPresent()) {
            Student student = studentOptional.get();
            return student.getName();
        }
        return "";
    }

    public boolean updateStudent(StudentBO studentbo) {
        Optional<Student> studentOptional = studentDao.findById(studentbo.getId());
        if (studentOptional.isPresent()) {
            Student student = studentOptional.get();
            
            // 如果提供了新密码，验证旧密码
            if (studentbo.getNewPassword() != null && !studentbo.getNewPassword().isEmpty()) {
                // 检查是否提供了旧密码
                if (studentbo.getOldPassword() == null || studentbo.getOldPassword().isEmpty()) {
                    return false; // 如果没有提供旧密码，则拒绝更新
                }
                
                // 验证旧密码是否正确
                if (!bCryptPasswordEncoder.matches(studentbo.getOldPassword(), student.getPassword())) {
                    return false; // 如果旧密码不正确，则拒绝更新
                }
                
                // 旧密码验证通过，加密并设置新密码
                student.setPassword(bCryptPasswordEncoder.encode(studentbo.getNewPassword()));
            }
            
            // 更新其他信息
            if (studentbo.getName() != null && !studentbo.getName().isEmpty()) {
                student.setName(studentbo.getName());
            }
            
            studentDao.save(student);
            return true;
        } else {
            // 处理学生不存在的情况
            return false;
        }
    }

    /**
     * Get all students with limited information (no passwords or color)
     * @return List of Student objects with only id and name
     */
    public List<Student> getAllStudents() {
        Iterable<Student> studentsIterable = studentDao.findAll();
        List<Student> students = StreamSupport.stream(studentsIterable.spliterator(), false)
            .map(student -> {
                Student filteredStudent = new Student();
                filteredStudent.setId(student.getId());
                filteredStudent.setName(student.getName());
                return filteredStudent;
            })
            .collect(Collectors.toList());
        return students;
    }
    
    /**
     * Get all students with complete information including passwords
     * @return List of Student objects with all data
     */
    public List<Student> getAllStudentsWithPasswords() {
        Iterable<Student> studentsIterable = studentDao.findAll();
        List<Student> students = new ArrayList<>();
        studentsIterable.forEach(students::add);
        return students;
    }
    
    /**
     * Import students from CSV file with auto-generated passwords
     * 
     * @param file CSV file containing student data
     * @return Map containing import results
     * @throws IOException If there's an error reading the file
     */
    public Map<String, Object> importStudentsFromCSV(MultipartFile file) throws IOException {
        Map<String, Object> result = new HashMap<>();
        
        try {
            // Parse CSV file to get student records with auto-generated passwords
            Map<String, Object> parseResult = CSVParser.parseStudentCSV(file);
            
            @SuppressWarnings("unchecked")
            List<Student> studentsToImport = (List<Student>) parseResult.get("students");
            List<String> errorMessages = (List<String>) parseResult.get("errorMessages");
            int parsedCount = (int) parseResult.get("importedCount");
            
            if (studentsToImport.isEmpty()) {
                result.put("importedCount", 0);
                result.put("message", "No valid student records found in CSV");
                return result;
            }
            
            int successCount = 0;
            List<Map<String, String>> importedStudents = new ArrayList<>();
            
            // Process each student
            for (Student student : studentsToImport) {
                try {
                    // Check if student with this ID already exists
                    Optional<Student> existingStudent = studentDao.findById(student.getId());
                    String originalPassword = student.getPassword();
                    
                    // Encrypt password before saving
                    student.setPassword(bCryptPasswordEncoder.encode(student.getPassword()));
                    
                    // Save the student entity
                    studentDao.save(student);
                    successCount++;
                    
                    // Add to imported students list with plaintext password for display
                    Map<String, String> studentInfo = new HashMap<>();
                    studentInfo.put("id", student.getId().toString());
                    studentInfo.put("name", student.getName());
                    studentInfo.put("password", originalPassword);
                    importedStudents.add(studentInfo);
                    
                } catch (Exception e) {
                    errorMessages.add("Error importing student ID " + student.getId() + ": " + e.getMessage());
                }
            }
            
            // Build the result
            result.put("importedCount", successCount);
            result.put("totalParsed", parsedCount);
            result.put("students", importedStudents);
            
            // Build the message
            StringBuilder message = new StringBuilder("Successfully imported " + successCount + " students");
            if (!errorMessages.isEmpty()) {
                result.put("errors", errorMessages);
                message.append(". There were ").append(errorMessages.size()).append(" errors.");
            }
            
            result.put("message", message.toString());
            
        } catch (IllegalArgumentException e) {
            result.put("importedCount", 0);
            result.put("message", e.getMessage());
        }
        
        return result;
    }

}
