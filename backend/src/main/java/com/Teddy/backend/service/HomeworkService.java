package com.Teddy.backend.service;
import com.Teddy.backend.dao.TestCaseDao;
import com.Teddy.backend.entity.TestCase;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.Teddy.backend.dao.HomeworkDao;
import com.Teddy.backend.entity.Homework;
import com.Teddy.backend.model.HomeworkBO;

import java.util.Date;
import java.util.Optional;
import java.util.List;
import java.util.ArrayList;
import java.util.Scanner;

@Service
public class HomeworkService {
    @Autowired
    private HomeworkDao homeworkDao;

    @Autowired
    private TestCaseDao testCaseDao;

    public boolean add(HomeworkBO bo) {

        // Check if the homework already exists in the database
        if (homeworkDao.existsByHomeworkName(bo.getHomeworkName())) {
            // Homework already exists, return false or throw an exception
            return false;
        }

        Homework entity = new Homework();
        entity.setHomeworkName(bo.getHomeworkName());
        entity.setPDF(bo.getPDF()); // PDF is now a byte[]
        entity.setStartTime(bo.getStartTime());
        entity.setEndTime(bo.getEndTime());
        entity.setAverage(bo.getAverage());

        entity.setPublicTestCaseFile(bo.getPublicTestCaseFile());
        entity.setHiddenTestCaseFile(bo.getHiddenTestCaseFile());

        // Save the entity first to ensure we have a valid reference for test cases
        homeworkDao.save(entity);

        // Process test case files if they exist
        if (bo.getPublicTestCaseFile() != null && !bo.getPublicTestCaseFile().isEmpty()) {
            processTestCaseFile(bo.getHomeworkName(), bo.getPublicTestCaseFile(), true);
        }

        if (bo.getHiddenTestCaseFile() != null && !bo.getHiddenTestCaseFile().isEmpty()) {
            processTestCaseFile(bo.getHomeworkName(), bo.getHiddenTestCaseFile(), false);
        }

        // // Process traditional test cases if files aren't provided
        // if (!testCaseDao.existsByHomework(entity) && 
        //     (bo.getPublicTestCaseFile() == null || bo.getPublicTestCaseFile().isEmpty()) &&
        //     (bo.getHiddenTestCaseFile() == null || bo.getHiddenTestCaseFile().isEmpty())) {
        //     List<TestCase> testCases = new ArrayList<>();
        //     for (int i = 0; i < bo.getTestCase().size(); i++) {
        //         if(bo.getTestCase().get(i)!="" && bo.getTestCaseAnswer().get(i)!="") {
        //             TestCase testCase = new TestCase();
        //             testCase.setTestCase(bo.getTestCase().get(i));
        //             testCase.setTestCaseAnswer(bo.getTestCaseAnswer().get(i));
        //             testCase.setHomework(entity);
        //             testCase.setTestCaseIndex(i);
        //             testCase.setPublic(true); // Default to public for backward compatibility
        //             testCases.add(testCase);
        //         }
        //     }
        //     entity.setTestCases(testCases);
        //     homeworkDao.save(entity);
        // }

        return true;
    }

    /**
     * Process a test case file where alternating lines are input and output
     * @param homeworkName The name of the homework
     * @param fileContent The content of the test case file
     * @param isPublic Whether these test cases are public or hidden
     * @return true if processing succeeded, false otherwise
     */
    public boolean processTestCaseFile(String homeworkName, String fileContent, boolean isPublic) {
        System.out.println("[Service] processTestCaseFile: homeworkName=" + homeworkName + ", isPublic=" + isPublic);
        Optional<Homework> homeworkOpt = homeworkDao.findByHomeworkName(homeworkName);
        if (!homeworkOpt.isPresent()) {
            return false;
        }
        
        Homework homework = homeworkOpt.get();
        
        try {
            Scanner scanner = new Scanner(fileContent);
            List<TestCase> testCases = new ArrayList<>();
            int testCaseIndex = 0;
            
            // Find the highest existing index to append new test cases
            List<TestCase> existingTestCases = testCaseDao.findByHomework(homework);
            if (!existingTestCases.isEmpty()) {
                testCaseIndex = existingTestCases.stream()
                    .mapToInt(TestCase::getTestCaseIndex)
                    .max()
                    .orElse(-1) + 1;
            }
            
            // Process the file with alternating lines of input and output
            while (scanner.hasNextLine()) {
                String inputLine = scanner.nextLine();
                
                // Skip if the line is empty
                if (inputLine.trim().isEmpty()) {
                    continue;
                }
                
                // If we have an input line but no output line, break
                if (!scanner.hasNextLine()) {
                    break;
                }
                
                String outputLine = scanner.nextLine();
                
                // Create a new test case
                TestCase testCase = new TestCase();
                testCase.setTestCase(inputLine);
                testCase.setTestCaseAnswer(outputLine);
                testCase.setHomework(homework);
                testCase.setTestCaseIndex(testCaseIndex++);
                testCase.setPublic(isPublic);
                
                testCases.add(testCase);
            }
            
            // Save all the test cases
            if (!testCases.isEmpty()) {
                System.out.println("[DAO] saveAll testCases: " + testCases.size());
                testCaseDao.saveAll(testCases);
                System.out.println("saveAll 完成");
            }
            
            return true;
        } catch (Exception e) {
            e.printStackTrace();
            return false;
        }
    }

    public List<HomeworkBO> getAll() {
        List<Homework> homeworks = homeworkDao.findByIsHomeworkTrue();
        List<HomeworkBO> homeworkBOs = new ArrayList<>();

        for (Homework homework : homeworks) {
            HomeworkBO bo = new HomeworkBO();
            // 将所有的 Homework 属性复制到 HomeworkBO
            bo.setHomeworkName(homework.getHomeworkName());

            // Get test cases from homework entity
            List<TestCase> testCases = homework.getTestCases();

            // Transform the test cases and their answers to lists
            List<String> testCaseList = new ArrayList<>();
            List<String> testCaseAnswerList = new ArrayList<>();
            for (TestCase testCase : testCases) {
                testCaseList.add(testCase.getTestCase());
                testCaseAnswerList.add(testCase.getTestCaseAnswer());
            }
            // bo.setTestCase(testCaseList);
            // bo.setTestCaseAnswer(testCaseAnswerList);

            bo.setStartTime(homework.getStartTime());
            bo.setEndTime(homework.getEndTime());
            bo.setAverage(homework.getAverage());

            // Add the URL for the PDF file
            bo.setPdfUrl("/homework/" + homework.getHomeworkName() + "/pdf");
            homeworkBOs.add(bo);
        }
        return homeworkBOs;
    }



    public boolean updateStartTime(Date StartTime,String homeworkName) {
        Optional<Homework> homework = homeworkDao.findByHomeworkName(homeworkName);
        if (homework.isPresent()) {
             homework.get().setStartTime(StartTime);
             homeworkDao.save(homework.get());
            return true;
        }
        else
        {
            return false;
        }
    }

    public boolean updateEndTime(Date EndTime,String homeworkName) {
        Optional<Homework> homework = homeworkDao.findByHomeworkName(homeworkName);
        if (homework.isPresent()) {
            homework.get().setEndTime(EndTime);
            homeworkDao.save(homework.get());
            return true;
        }
        else
        {
            return false;
        }
    }
    public boolean updateAverage(float average,String homeworkName) {
        Optional<Homework> homework = homeworkDao.findByHomeworkName(homeworkName);
        if (homework.isPresent()) {
            homework.get().setAverage(average);
            homeworkDao.save(homework.get());
            return true;
        }
        else
        {
            return false;
        }
    }

    public boolean updateHomeworkName(String HomeworkName,String homeworkName) {
        Optional<Homework> homework = homeworkDao.findByHomeworkName(homeworkName);
        if (homework.isPresent()) {
            homework.get().setHomeworkName(HomeworkName);
            homeworkDao.save(homework.get());
            return true;
        }
        else
        {
            return false;
        }
    }

    public byte[] getPdf(String homeworkName) {
        Optional<Homework> homework = homeworkDao.findByHomeworkName(homeworkName);
        if (homework.isPresent()) {
            return homework.get().getPDF();
        } else {
            return null;
        }
    }


    public boolean deletePdf(String homeworkName) {
        Optional<Homework> homework = homeworkDao.findByHomeworkName(homeworkName);
        if (homework.isPresent()) {
            Homework homeworkEntity = homework.get();
            byte[] pdfData = homeworkEntity.getPDF();
            homeworkEntity.setPDF(null);
            homeworkDao.save(homeworkEntity);
            return true;
        }
        else
        return false;
    }

    public boolean updatePdf(String homeworkName, byte[] newPdfData) {
        Optional<Homework> homework = homeworkDao.findByHomeworkName(homeworkName);
        if (homework.isPresent()) {
            Homework homeworkEntity = homework.get();
            homeworkEntity.setPDF(newPdfData);
            homeworkDao.save(homeworkEntity);
            return true;
        } else {
            return false;
        }
    }

    public HomeworkBO getHomeworkByHomeworkName(String homeworkName){
        var homeworkOptional =  homeworkDao.findByHomeworkName(homeworkName);
        if(!homeworkOptional.isPresent()){return null;}
        var homework = homeworkOptional.get();

        HomeworkBO bo = new HomeworkBO();
        bo.setHomeworkName(homework.getHomeworkName());

        // Get test cases from homework entity
        List<TestCase> testCases = homework.getTestCases();

        // Transform the test cases and their answers to lists
        List<String> testCaseList = new ArrayList<>();
        List<String> testCaseAnswerList = new ArrayList<>();
        for (TestCase testCase : testCases) {
            testCaseList.add(testCase.getTestCase());
            testCaseAnswerList.add(testCase.getTestCaseAnswer());
        }
        // bo.setTestCase(testCaseList);
        // bo.setTestCaseAnswer(testCaseAnswerList);

        bo.setStartTime(homework.getStartTime());
        bo.setEndTime(homework.getEndTime());
        bo.setAverage(homework.getAverage());


        // Add the URL for the PDF file
        bo.setPdfUrl("/homework/" + homework.getHomeworkName() + "/pdf");

        return bo;
    }
    public boolean deleteHomeworkWithTestCases(String homeworkTitle) {
        Optional<Homework> optionalHomework = homeworkDao.findByHomeworkName(homeworkTitle);
        if (optionalHomework.isPresent()) {
            Homework homework = optionalHomework.get();
    
            // 先刪除所有關聯的 TestCase（JPA 關聯未設置 cascade delete 時需手動）
            List<TestCase> testCases = testCaseDao.findByHomework(homework);
            testCaseDao.deleteAll(testCases);
    
            // 再刪除 Homework 本體
            homeworkDao.delete(homework);
            return true;
        } else {
            return false;
        }
    }    

    /**
     * Delete a public test case by index
     * @param homeworkName The name of the homework
     * @param index The index of the test case to delete
     * @return true if deletion succeeded, false otherwise
     */
    public boolean deletePublicTestCase(String homeworkName, int index) {
        Optional<Homework> optionalHomework = homeworkDao.findByHomeworkName(homeworkName);
        if (optionalHomework.isPresent()) {
            Homework homework = optionalHomework.get();
            
            // Find the test case with the specified index and public flag
            List<TestCase> testCases = testCaseDao.findByHomework(homework);
            List<TestCase> matchingTestCases = testCases.stream()
                .filter(tc -> tc.getTestCaseIndex() == index && tc.isPublic())
                .toList();
            
            if (!matchingTestCases.isEmpty()) {
                testCaseDao.deleteAll(matchingTestCases);
                return true;
            }
        }
        return false;
    }

    /**
     * Delete a hidden test case by index
     * @param homeworkName The name of the homework
     * @param index The index of the test case to delete
     * @return true if deletion succeeded, false otherwise
     */
    public boolean deleteHiddenTestCase(String homeworkName, int index) {
        Optional<Homework> optionalHomework = homeworkDao.findByHomeworkName(homeworkName);
        if (optionalHomework.isPresent()) {
            Homework homework = optionalHomework.get();
            
            // Find the test case with the specified index and not public flag
            List<TestCase> testCases = testCaseDao.findByHomework(homework);
            List<TestCase> matchingTestCases = testCases.stream()
                .filter(tc -> tc.getTestCaseIndex() == index && !tc.isPublic())
                .toList();
            
            if (!matchingTestCases.isEmpty()) {
                testCaseDao.deleteAll(matchingTestCases);
                return true;
            }
        }
        return false;
    }

    /**
     * Update a public test case
     * @param homeworkName The name of the homework
     * @param testCase The new test case content
     * @param index The index of the test case to update
     * @return true if update succeeded, false otherwise
     */
    public boolean updatePublicTestCase(String homeworkName, String testCase, int index) {
        Optional<Homework> optionalHomework = homeworkDao.findByHomeworkName(homeworkName);
        if (optionalHomework.isPresent()) {
            Homework homework = optionalHomework.get();
            
            // Parse test case content (assuming alternating lines of input and output)
            try {
                Scanner scanner = new Scanner(testCase);
                if (scanner.hasNextLine()) {
                    String input = scanner.nextLine();
                    if (scanner.hasNextLine()) {
                        String output = scanner.nextLine();
                        
                        // Create and save a new test case
                        TestCase newTestCase = new TestCase();
                        newTestCase.setTestCase(input);
                        newTestCase.setTestCaseAnswer(output);
                        newTestCase.setHomework(homework);
                        newTestCase.setTestCaseIndex(index);
                        newTestCase.setPublic(true);
                        
                        testCaseDao.save(newTestCase);
                        return true;
                    }
                }
            } catch (Exception e) {
                e.printStackTrace();
            }
        }
        return false;
    }

    /**
     * Update a hidden test case
     * @param homeworkName The name of the homework
     * @param testCase The new test case content
     * @param index The index of the test case to update
     * @return true if update succeeded, false otherwise
     */
    public boolean updateHiddenTestCase(String homeworkName, String testCase, int index) {
        Optional<Homework> optionalHomework = homeworkDao.findByHomeworkName(homeworkName);
        if (optionalHomework.isPresent()) {
            Homework homework = optionalHomework.get();
            
            // Parse test case content (assuming alternating lines of input and output)
            try {
                Scanner scanner = new Scanner(testCase);
                if (scanner.hasNextLine()) {
                    String input = scanner.nextLine();
                    if (scanner.hasNextLine()) {
                        String output = scanner.nextLine();
                        
                        // Create and save a new test case
                        TestCase newTestCase = new TestCase();
                        newTestCase.setTestCase(input);
                        newTestCase.setTestCaseAnswer(output);
                        newTestCase.setHomework(homework);
                        newTestCase.setTestCaseIndex(index);
                        newTestCase.setPublic(false);
                        
                        testCaseDao.save(newTestCase);
                        return true;
                    }
                }
            } catch (Exception e) {
                e.printStackTrace();
            }
        }
        return false;
    }

    /**
     * Delete all public test cases for a homework
     * @param homeworkName The name of the homework
     * @return true if successful, false otherwise
     */
    public boolean deleteAllPublicTestCases(String homeworkName) {
        Optional<Homework> optionalHomework = homeworkDao.findByHomeworkName(homeworkName);
        if (optionalHomework.isPresent()) {
            Homework homework = optionalHomework.get();
            
            // Find all test cases with isPublic=true for this homework
            List<TestCase> testCases = testCaseDao.findByHomeworkAndIsPublic(homework, true);
            
            if (!testCases.isEmpty()) {
                testCaseDao.deleteAll(testCases);
                return true;
            }
            return true; // Return true even if no test cases found (nothing to delete)
        }
        return false; // Homework not found
    }

    /**
     * Delete all hidden test cases for a homework
     * @param homeworkName The name of the homework
     * @return true if successful, false otherwise
     */
    public boolean deleteAllHiddenTestCases(String homeworkName) {
        Optional<Homework> optionalHomework = homeworkDao.findByHomeworkName(homeworkName);
        if (optionalHomework.isPresent()) {
            Homework homework = optionalHomework.get();
            
            // Find all test cases with isPublic=false for this homework
            List<TestCase> testCases = testCaseDao.findByHomeworkAndIsPublic(homework, false);
            
            if (!testCases.isEmpty()) {
                testCaseDao.deleteAll(testCases);
                return true;
            }
            return true; // Return true even if no test cases found (nothing to delete)
        }
        return false; // Homework not found
    }

    /**
     * Get all materials (records with isHomework=false)
     * @return List of HomeworkBO representing materials
     */
    public List<HomeworkBO> getAllMaterials() {
        List<Homework> materials = homeworkDao.findByIsHomeworkFalse();
        List<HomeworkBO> materialBOs = new ArrayList<>();

        for (Homework material : materials) {
            HomeworkBO bo = new HomeworkBO();
            bo.setHomeworkName(material.getHomeworkName());
            bo.setStartTime(material.getStartTime());
            bo.setEndTime(material.getEndTime());
            bo.setAverage(material.getAverage());

            // Add the URL for the PDF file
            bo.setPdfUrl("/homework/" + material.getHomeworkName() + "/pdf");
            materialBOs.add(bo);
        }
        return materialBOs;
    }

    /**
     * Add a new material
     * @param bo The material business object
     * @return true if addition succeeded, false otherwise
     */
    public boolean addMaterial(HomeworkBO bo) {
        // Check if the material already exists in the database
        if (homeworkDao.existsByHomeworkName(bo.getHomeworkName())) {
            return false;
        }

        Homework entity = new Homework();
        entity.setHomeworkName(bo.getHomeworkName());
        entity.setPDF(bo.getPDF());
        entity.setStartTime(bo.getStartTime());
        entity.setEndTime(bo.getEndTime());
        entity.setAverage(bo.getAverage());
        entity.setHomework(false); // This is a material, not a homework

        // Save the entity
        homeworkDao.save(entity);

        return true;
    }
}

