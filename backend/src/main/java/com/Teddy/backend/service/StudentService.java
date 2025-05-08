package com.Teddy.backend.service;

import com.Teddy.backend.model.ValidContributor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;

import com.Teddy.backend.dao.StudentDao;
import com.Teddy.backend.entity.Student;
import com.Teddy.backend.model.StudentBO;

import java.util.Optional;

@Service
public class StudentService {

    @Autowired
    private StudentDao studentDao;

    @Autowired
    private ValidContributor validContributor;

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
        Optional<Student> studentOptional = studentDao.findById(id);
        if (studentOptional.isPresent()) {
            Student student = studentOptional.get();
            // Use the password encoder to check if the raw password matches the hashed one
            return bCryptPasswordEncoder.matches(password, student.getPassword());
        }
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
            
            if (studentbo.getColor() != null) {
                student.setColor(studentbo.getColor());
            }
            
            studentDao.save(student);
            return true;
        } else {
            // 处理学生不存在的情况
            return false;
        }
    }


}
