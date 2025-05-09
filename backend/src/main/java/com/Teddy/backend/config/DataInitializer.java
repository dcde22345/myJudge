package com.Teddy.backend.config;

import com.Teddy.backend.dao.StudentDao;
import com.Teddy.backend.dao.TeacherDao;
import com.Teddy.backend.entity.Student;
import com.Teddy.backend.entity.Teacher;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

@Configuration
public class DataInitializer {

    @Autowired
    private BCryptPasswordEncoder passwordEncoder;
    
    @Autowired
    private JdbcTemplate jdbcTemplate;

    @Bean
    public CommandLineRunner initDatabase(StudentDao studentDao, TeacherDao teacherDao) {
        return args -> {
            System.out.println("======= 開始初始化測試數據 =======");
            
            // 清理已刪除實體類的相關表格，按正確順序處理外鍵約束
            try {
                System.out.println("正在清理不需要的表格...");
                
                // 先禁用外鍵約束檢查
                jdbcTemplate.execute("SET FOREIGN_KEY_CHECKS=0");
                
                // 刪除 contest 相關表格
                jdbcTemplate.execute("DROP TABLE IF EXISTS contest_rank_item_each_question_score");
                jdbcTemplate.execute("DROP TABLE IF EXISTS contest_rank_item_each_question");
                jdbcTemplate.execute("DROP TABLE IF EXISTS contest_rank_item");
                jdbcTemplate.execute("DROP TABLE IF EXISTS student_contest_box_questions");
                jdbcTemplate.execute("DROP TABLE IF EXISTS student_contest_box");
                jdbcTemplate.execute("DROP TABLE IF EXISTS leader_board_contest");
                jdbcTemplate.execute("DROP TABLE IF EXISTS contest");
                
                // 刪除 style_check 相關表格
                jdbcTemplate.execute("DROP TABLE IF EXISTS style_check_result");
                jdbcTemplate.execute("DROP TABLE IF EXISTS style_check");
                
                // 重新啟用外鍵約束檢查
                jdbcTemplate.execute("SET FOREIGN_KEY_CHECKS=1");
                
                System.out.println("不需要的表格清理完成");
            } catch (Exception e) {
                System.err.println("清理表格時發生錯誤: " + e.getMessage());
                e.printStackTrace();
            }
            
            // 添加測試學生
            Student student = new Student();
            student.setId(1234L);  // 使用您測試時的ID
            student.setName("測試學生");
            student.setPassword(passwordEncoder.encode("1234"));  // 使用您測試時的密碼
            student.setColor("blue");
            
            studentDao.save(student);
            System.out.println("已創建測試學生帳號: ID=1234, 密碼=1234");
            
            // 添加測試教師
            Teacher teacher = new Teacher();
            teacher.setId("0000");  // 將長整型 5678L 改為字符串 "5678"
            teacher.setName("測試教師");
            teacher.setPassword(passwordEncoder.encode("0000"));
            teacher.setColor("green");
            
            teacherDao.save(teacher);
            System.out.println("已創建測試教師帳號: ID=5678, 密碼=5678");
            
            System.out.println("======= 測試數據初始化完成 =======");
        };
    }
} 