package com.Teddy.backend.controller;

import com.Teddy.backend.entity.StudentHomeworkBox;
import com.Teddy.backend.model.StudentContestBoxBO;
import com.Teddy.backend.model.StudentHomeworkBoxBO;
import com.Teddy.backend.service.StudentHomeworkBoxService;
import com.Teddy.backend.service.HomeworkService;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@CrossOrigin(origins = "http://localhost:3000")
@RestController
@RequestMapping("/student_homework")
public class StudentHomeworkBoxController {

    @Autowired
    private StudentHomeworkBoxService studentHomeworkBoxService;
    
    @Autowired
    private HomeworkService homeworkService;

    @PostMapping("/add_student_homework")
    public ResponseEntity<Void> addStudentHomeworkBox(@RequestBody StudentHomeworkBoxBO studentBo) {
        if(studentHomeworkBoxService.add(studentBo)==false)
        {
            return new ResponseEntity<>(HttpStatus.UNAUTHORIZED);
        }
        return new ResponseEntity<>(HttpStatus.CREATED);
    }
    
    /**
     * 初始化學生的所有作業記錄
     * 當學生訪問作業頁面時，確保每個作業都有對應的 StudentHomeworkBox 記錄
     */
    @PostMapping("/init_all_records")
    public ResponseEntity<Void> initializeAllHomeworkRecords(@RequestParam("studentId") Long studentId) {
        System.out.println("初始化學生 " + studentId + " 的所有作業記錄");
        
        try {
            // 獲取所有作業
            var allHomeworks = homeworkService.getAll();
            
            if (allHomeworks != null && !allHomeworks.isEmpty()) {
                // 為每個作業創建學生記錄
                for (var homework : allHomeworks) {
                    System.out.println("為作業 " + homework.getHomeworkName() + " 創建學生記錄");
                    
                    // 創建或確保記錄存在
                    StudentHomeworkBoxBO box = new StudentHomeworkBoxBO();
                    box.setHomeworkName(homework.getHomeworkName());
                    box.setId(studentId);
                    
                    // 確保記錄存在
                    studentHomeworkBoxService.ensureStudentHomeworkBoxExists(homework.getHomeworkName(), studentId);
                }
                
                return new ResponseEntity<>(HttpStatus.CREATED);
            } else {
                System.out.println("沒有找到作業數據");
                return new ResponseEntity<>(HttpStatus.NO_CONTENT);
            }
        } catch (Exception e) {
            System.err.println("初始化學生作業記錄時出錯: " + e.getMessage());
            e.printStackTrace();
            return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    @PostMapping("/get_score_by_Id")
    public ResponseEntity<List<Double>> getScoreById(@RequestBody StudentHomeworkBoxBO studentBo) {
        return ResponseEntity.ok(studentHomeworkBoxService.getHomeworkScoreByID(studentBo));
    }

    @PostMapping("/get_result_by_Id")
    public ResponseEntity<String> getResultById(@RequestBody StudentHomeworkBoxBO studentBo) {
        return ResponseEntity.ok(studentHomeworkBoxService.getHomeworkResultByID(studentBo));
    }

    @PostMapping("/sourceCode")
    public ResponseEntity<String> getSourceCodeById(@RequestBody StudentHomeworkBoxBO studentBo) {
        return ResponseEntity.ok(studentHomeworkBoxService.getSoourceCodeByID(studentBo));
    }

    @PostMapping("/average")
    public ResponseEntity<Double> getAverageScoreByHomeworkName(@RequestBody StudentHomeworkBoxBO studentBo) {
        return ResponseEntity.ok(studentHomeworkBoxService.getAverageScoreByHomeworkName(studentBo));
    }
}

