package com.Teddy.backend.service;

import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.Teddy.backend.dao.TeacherDao;
import com.Teddy.backend.entity.Teacher;
import com.Teddy.backend.model.TeacherBO;

import java.util.Optional;

@Service
public class TeacherService {

    @Autowired
    private TeacherDao teacherDao;

    @Autowired
    private BCryptPasswordEncoder bCryptPasswordEncoder;

    public boolean validateLogin(TeacherBO teacherbo) {
        Optional<Teacher> teacherOptional = teacherDao.findById(teacherbo.getId());
        if (teacherOptional.isPresent()) {
            Teacher teacher = teacherOptional.get();
            // Use the password encoder to check if the raw password matches the hashed one
            return bCryptPasswordEncoder.matches(teacherbo.getPassword(), teacher.getPassword());
        }
        return false;
    }

    public void registerTeacher(TeacherBO teacherbo) {
        teacherbo.setPassword(bCryptPasswordEncoder.encode(teacherbo.getPassword()));
        Teacher teacher = new Teacher();
        teacher.setId(teacherbo.getId());
        teacher.setPassword(teacherbo.getPassword());
        teacher.setColor(teacherbo.getColor());
        teacher.setName(teacherbo.getName());
        teacherDao.save(teacher);
    }

    public boolean updateTeacher(TeacherBO teacherbo) {
        Optional<Teacher> teacherOptional = teacherDao.findById(teacherbo.getId());
        if (teacherOptional.isPresent()) {
            Teacher teacher = teacherOptional.get();
            
            // 如果提供了新密码，验证旧密码
            if (teacherbo.getNewPassword() != null && !teacherbo.getNewPassword().isEmpty()) {
                // 检查是否提供了旧密码
                if (teacherbo.getOldPassword() == null || teacherbo.getOldPassword().isEmpty()) {
                    return false; // 如果没有提供旧密码，则拒绝更新
                }
                
                // 验证旧密码是否正确
                if (!bCryptPasswordEncoder.matches(teacherbo.getOldPassword(), teacher.getPassword())) {
                    return false; // 如果旧密码不正确，则拒绝更新
                }
                
                // 旧密码验证通过，加密并设置新密码
                teacher.setPassword(bCryptPasswordEncoder.encode(teacherbo.getNewPassword()));
            }
            
            // 更新其他信息
            if (teacherbo.getName() != null && !teacherbo.getName().isEmpty()) {
                teacher.setName(teacherbo.getName());
            }
            
            if (teacherbo.getColor() != null) {
                teacher.setColor(teacherbo.getColor());
            }
            
            teacherDao.save(teacher);
            return true;
        } else {
            // 处理教师不存在的情况
            return false;
        }
    }

    public String getTeacherNameById(String id){
        Optional<Teacher> teacherOptional = teacherDao.findById(id);
        if (teacherOptional.isPresent()) {
            Teacher teacher = teacherOptional.get();
            return teacher.getName();
        }
        return "";
    }


}

