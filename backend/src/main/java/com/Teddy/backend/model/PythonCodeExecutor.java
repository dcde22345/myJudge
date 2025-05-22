package com.Teddy.backend.model;

import com.Teddy.backend.entity.TestCase;
import org.springframework.stereotype.Component;

import java.io.BufferedWriter;
import java.io.IOException;
import java.io.OutputStreamWriter;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.List;

@Component
public class PythonCodeExecutor {

    private static final String PROJECT_PATH = System.getProperty("user.dir");
    private static final Path PYTHON_FILE_PATH =
            Paths.get(PROJECT_PATH, "src", "main", "resources", "solution.py");

    /**
     * 把 sourceCode 寫到 solution.py，逐一執行 testCases，並把分數填入 results。
     *
     * @param sourceCode   使用者提交的 Python 原始碼
     * @param id           作業或使用者 ID（若要依此命名檔案也可）
     * @param testCases    從 HomeworkDao 拿到的測資列表
     * @param results      傳入一個空的 List<Double>，跑完後裡面會放每一題的分數
     * @return             每個測資的 AC/WA 結果，以及最終總分
     */
    public String runPythonCode(
            String sourceCode,
            Long id,
            List<TestCase> testCases,
            List<Double> results
    ) {
        try {
            // 1. 寫入 solution.py
            Files.write(PYTHON_FILE_PATH, sourceCode.getBytes(StandardCharsets.UTF_8));

            StringBuilder outputLog = new StringBuilder();
            double totalScore = 0;
            double scorePerCase = 100.0 / testCases.size();

            // 2. 依序跑每個 test case
            for (int i = 0; i < testCases.size(); i++) {
                TestCase tc = testCases.get(i);
                String inputData = tc.getTestCase();               // 假設 TestCase 有 getInput()
                String expected = tc.getTestCaseAnswer();       // 假設 TestCase 有 getExpectedOutput()
                boolean isPublic = tc.isPublic();

                // 啟動 Python 解譯器
                ProcessBuilder pb = new ProcessBuilder("python", PYTHON_FILE_PATH.toString());
                Process process = pb.start();

                // 把 input 寫入 process stdin
                try (BufferedWriter writer = new BufferedWriter(
                        new OutputStreamWriter(process.getOutputStream(), StandardCharsets.UTF_8))) {
                    writer.write(inputData);
                    writer.newLine();
                    writer.flush();
                }

                // 等待結束並讀 exit code
                int exitCode = process.waitFor();

                if (exitCode == 0) {
                    // 讀 stdout
                    String actual = new String(
                            process.getInputStream().readAllBytes(),
                            StandardCharsets.UTF_8
                    ).trim();
                    System.out.println("actual value:");
                    System.out.println(actual);
                    
                    // String testCaseType = isPublic ? "公開測資" : "隱藏測資";
                    
                    if (actual.equals(expected)) {
                        results.add(scorePerCase);
                        totalScore += scorePerCase;
                        // outputLog.append("Test case ").append(i + 1).append(" (").append(testCaseType).append("): AC\n");
                    } else {
                        results.add(0.0);
                        // outputLog.append("Test case ").append(i + 1).append(" (").append(testCaseType).append("): WA\n");
                        // For public test cases, provide more details
                        if (isPublic) {
                            outputLog.append("Test case ").append(i+1).append(", WA\n");
                            outputLog.append("輸入: ").append(inputData).append("\n");
                            outputLog.append("期望輸出: ").append(expected).append("\n");
                            outputLog.append("實際輸出: ").append(actual).append("\n\n");
                        }
                    }
                } else {
                    // 讀 stderr
                    String err = new String(
                            process.getErrorStream().readAllBytes(),
                            StandardCharsets.UTF_8
                    );
                    return "Runtime Error on case " + (i + 1) + ":\n" + err;
                }
            }

            // 3. 加上總分
            outputLog.append("最終得分：")
                    .append(String.format("%.2f", totalScore));
            return outputLog.toString();

        } catch (IOException | InterruptedException e) {
            return "Exception: " + e.getMessage();
        } finally {
            // 4. 清理：刪掉 solution.py
            try {
                Files.deleteIfExists(PYTHON_FILE_PATH);
            } catch (IOException ignore) { }
        }
    }
}
