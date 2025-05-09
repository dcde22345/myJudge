package com.Teddy.backend.controller;

import com.Teddy.backend.entity.Student;
import com.Teddy.backend.model.StudentBO;
import com.Teddy.backend.service.StudentService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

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
    
    @GetMapping("/all")
    public ResponseEntity<List<Student>> getAllStudents() {
        List<Student> students = studentService.getAllStudents();
        return new ResponseEntity<>(students, HttpStatus.OK);
    }
}
