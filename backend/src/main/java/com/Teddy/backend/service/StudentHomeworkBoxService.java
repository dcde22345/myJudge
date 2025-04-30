package com.Teddy.backend.service;

import com.Teddy.backend.entity.Course;
import com.Teddy.backend.entity.StudentContestBox;
import com.Teddy.backend.model.ValidContributor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;

import com.Teddy.backend.dao.StudentHomeworkBoxDao;
import com.Teddy.backend.entity.StudentHomeworkBox;
import com.Teddy.backend.model.StudentHomeworkBoxBO;
import org.springframework.web.bind.annotation.PathVariable;

import java.lang.Math;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;


@Service
public class StudentHomeworkBoxService {

    @Autowired
    private StudentHomeworkBoxDao studenthomeworkboxDao;


    public boolean add(StudentHomeworkBoxBO bo) {
        StudentHomeworkBox entity = new StudentHomeworkBox();
        entity.setHomeworkName(bo.getHomeworkName());
        entity.setId(bo.getId()); 
        studenthomeworkboxDao.save(entity);
        return true;
    }
    
    /**
     * 確保學生的作業記錄存在，如果不存在則創建一個空記錄
     * @param homeworkName 作業名稱
     * @param studentId 學生ID
     * @return 已存在或新創建的 StudentHomeworkBox 對象
     */
    public StudentHomeworkBox ensureStudentHomeworkBoxExists(String homeworkName, Long studentId) {
        System.out.println("檢查/創建學生作業記錄: 作業=" + homeworkName + ", 學生ID=" + studentId);
        
        Optional<StudentHomeworkBox> existingBox = studenthomeworkboxDao.findByHomeworkNameAndId(homeworkName, studentId);
        
        if (existingBox.isPresent()) {
            System.out.println("找到現有學生作業記錄");
            return existingBox.get();
        } else {
            System.out.println("未找到學生作業記錄，創建新記錄");
            StudentHomeworkBox newBox = new StudentHomeworkBox();
            newBox.setHomeworkName(homeworkName);
            newBox.setId(studentId);
            newBox.setScores(new ArrayList<>()); // 初始化空分數列表
            
            // 保存並返回新創建的記錄
            return studenthomeworkboxDao.save(newBox);
        }
    }

    public List<Double> getHomeworkScoreByID(StudentHomeworkBoxBO bo) {
        // 確保學生作業記錄存在
        StudentHomeworkBox studenthomeworkbox = ensureStudentHomeworkBoxExists(bo.getHomeworkName(), bo.getId());
        
        List<Double> originalScores = studenthomeworkbox.getScores();
        if (originalScores == null) {
            return new ArrayList<>();
        }
        
        List<Double> roundedScores = new ArrayList<>();
        for (Double score : originalScores) {
            roundedScores.add((double) Math.round(score)); // 對每個元素進行四捨五入並轉換為Double類型
        }
        System.out.println("學生分數: " + roundedScores);
        return roundedScores;
    }


    public String getHomeworkResultByID(StudentHomeworkBoxBO bo) {
        // 確保學生作業記錄存在
        StudentHomeworkBox studenthomeworkbox = ensureStudentHomeworkBoxExists(bo.getHomeworkName(), bo.getId());
        
        String result = studenthomeworkbox.getResult();
        System.out.println("獲取學生作業結果: " + (result != null ? result : "無結果"));
        return result != null ? result : "";
    }

    public String getSoourceCodeByID(StudentHomeworkBoxBO bo) {
        // 確保學生作業記錄存在
        StudentHomeworkBox studenthomeworkbox = ensureStudentHomeworkBoxExists(bo.getHomeworkName(), bo.getId());
        
        String sourceCode = studenthomeworkbox.getSourceCode();
        System.out.println("獲取學生作業代碼: " + (sourceCode != null ? "代碼長度=" + sourceCode.length() : "無代碼"));
        return sourceCode != null ? sourceCode : "";
    }

    public Double getAverageScoreByHomeworkName(StudentHomeworkBoxBO bo) {
        List<StudentHomeworkBox> studentHomeworkBoxes = studenthomeworkboxDao.findByHomeworkName(bo.getHomeworkName());

        double totalScore = 0.0;
        int totalEntries = 0;

        for (StudentHomeworkBox studentHomeworkBox : studentHomeworkBoxes) {
            List<Double> scoresList = studentHomeworkBox.getScores();
            if (scoresList != null) {
                for (Double score : scoresList) {
                    totalScore += score;
                }
                totalEntries++;
            }
        }

        if (totalEntries == 0) {
            return 0.0; // 返回0而不是null，避免前端處理錯誤
        }

        return totalScore / totalEntries;
    }
}