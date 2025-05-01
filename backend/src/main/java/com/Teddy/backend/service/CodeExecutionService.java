package com.Teddy.backend.service;

import com.Teddy.backend.dao.*;
import com.Teddy.backend.entity.Student;
import com.Teddy.backend.entity.StudentHomeworkBox;
import com.Teddy.backend.entity.StyleCheck;
import com.Teddy.backend.entity.StyleCheckResult;
import com.Teddy.backend.model.JavaCodeExecutor;
import com.Teddy.backend.model.PythonCodeExecutor;
import com.Teddy.backend.model.StyleCheckExecutor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import com.Teddy.backend.model.ExecuteCodeRequest;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Optional;

@Service
public class CodeExecutionService {
    @Autowired
    private JavaCodeExecutor javaCodeExecutor;

    @Autowired
    private PythonCodeExecutor pythonCodeExecutor;

    @Autowired
    private HomeworkDao homeworkDao;

    @Autowired
    private StudentHomeworkBoxDao studentHomeworkBoxDao;

    @Autowired
    private StyleCheckExecutor styleCheckExecutor;

    @Autowired
    private StyleCheckDao styleCheckDao;

    @Autowired
    private StyleCheckResultDao styleCheckResultDao;

    @Autowired
    private StudentDao studentDao;

    @Autowired
    private LeaderBoardHomeworkService leaderBoardHomeworkService;

    /**
     * 編譯並執行Java代碼
     * @param request 包含學生ID、作業名稱、源代碼和語言類型的請求對象
     * @return 執行結果字符串
     */
    public String compileAndRunJavaCode(ExecuteCodeRequest request) {
        // 獲取作業信息
        var homeWorkOptional = homeworkDao.findByHomeworkName(request.getHomeworkName());
        var homework = homeWorkOptional.get();
        var testCases = homework.getTestCases();
        // 初始化結果列表，預設所有測試案例得分為0
        List<Double> results = new ArrayList<>(Collections.nCopies(testCases.size(), 0.0));

        // 根據語言類型選擇對應的執行器
        String compilerOut;
        if ("python".equalsIgnoreCase(request.getLanguage())) {
            System.out.println("Execute python");
            compilerOut = pythonCodeExecutor.runPythonCode(request.getSourceCode(), request.getId(), testCases, results);
        } else {
            System.out.println("Execute java");
            compilerOut = javaCodeExecutor.compileAndRunJavaCode(request.getSourceCode(), request.getId(), testCases, results);
        }

        System.out.println("results before save: " + results);

        // 更新學生作業箱信息
        StudentHomeworkBox studentHomeworkBox = new StudentHomeworkBox();
        studentHomeworkBox.setId(request.getId());
        studentHomeworkBox.setHomeworkName(request.getHomeworkName());
        studentHomeworkBox.setScores(results);
        studentHomeworkBox.setResult(compilerOut);
        studentHomeworkBox.setSourceCode(request.getSourceCode());
        studentHomeworkBoxDao.save(studentHomeworkBox);

        // 更新作業排行榜
        leaderBoardHomeworkService.update(request.getHomeworkName());

        // 獲取該作業的所有代碼風格檢查要求
        List<StyleCheck> styleChecks = styleCheckDao.findByHomework(homework);

        // 準備代碼風格檢查的參數
        List<String> functionNames = new ArrayList<>();
        List<String> functionTypes = new ArrayList<>();

        // 收集所有需要檢查的函數名稱和類型
        for (StyleCheck styleCheck : styleChecks) {
            functionNames.add(styleCheck.getFunctionName());
            functionTypes.add(styleCheck.getFunctionType());
        }

        // 執行代碼風格檢查
        List<String> styleCheckResults = styleCheckExecutor.checkStyle(request.getSourceCode(), functionNames, functionTypes);

        // 獲取學生信息
        Student student = studentDao.findById(request.getId()).get();
        Long id = 1L;

        // 保存代碼風格檢查結果
        for (String styleCheckResult : styleCheckResults) {
            // 查找是否已存在該學生的代碼風格檢查結果
            Optional<StyleCheckResult> existingResultOptional = styleCheckResultDao.findByHomeworkAndStudentAndId(homework, student, id);

            StyleCheckResult result;

            // 如果結果已存在，則更新；否則創建新的結果記錄
            if (existingResultOptional.isPresent()) {
                result = existingResultOptional.get();
            } else {
                result = new StyleCheckResult();
                result.setId(id);
            }

            // 設置結果信息
            result.setResult(styleCheckResult);
            result.setHomework(homework);
            result.setStudent(student);

            // 保存結果
            styleCheckResultDao.save(result);
            id++;
        }

        return compilerOut;
    }
}
