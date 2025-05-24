package com.Teddy.backend.controller;

import com.Teddy.backend.model.HomeworkBO;
import com.Teddy.backend.service.HomeworkService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.charset.StandardCharsets;

import org.springframework.web.multipart.MultipartFile;
import org.springframework.http.MediaType;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.core.JsonProcessingException;
import java.util.List;
import java.util.Date;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;




@CrossOrigin(origins = "http://localhost:3000")  // Replace with your frontend origin
@RestController
@RequestMapping("/homework")
public class HomeworkController {
    private static final Logger logger = LoggerFactory.getLogger(HomeworkController.class);
    
    @Autowired
    private HomeworkService homeworkService;

    @PostMapping(value = "/add", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<Void> addHomework(
            @RequestPart("homework") String homeworkJson,
            @RequestPart("pdfFile") MultipartFile pdfFile,
            @RequestPart(value = "publicTestCaseFile", required = false) MultipartFile publicTestCaseFile,
            @RequestPart(value = "hiddenTestCaseFile", required = false) MultipartFile hiddenTestCaseFile) {
        
        try {
            ObjectMapper mapper = new ObjectMapper();
            HomeworkBO homeworkBO = mapper.readValue(homeworkJson, HomeworkBO.class);
            
            // Set PDF bytes
            homeworkBO.setPDF(pdfFile.getBytes());
            
            // Set test case file content as strings if they exist
            if (publicTestCaseFile != null && !publicTestCaseFile.isEmpty()) {
                homeworkBO.setPublicTestCaseFile(new String(publicTestCaseFile.getBytes(), StandardCharsets.UTF_8));
            }
            
            if (hiddenTestCaseFile != null && !hiddenTestCaseFile.isEmpty()) {
                homeworkBO.setHiddenTestCaseFile(new String(hiddenTestCaseFile.getBytes(), StandardCharsets.UTF_8));
            }
            
            boolean success = homeworkService.add(homeworkBO);
            
            if (success) {
                return new ResponseEntity<>(HttpStatus.CREATED);
            } else {
                return new ResponseEntity<>(HttpStatus.BAD_REQUEST);
            }
        } catch (IOException e) {
            e.printStackTrace();
            return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
    
    @PostMapping(value = "/{homeworkName}/uploadTestCases", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<Void> uploadTestCases(
            @PathVariable String homeworkName,
            @RequestPart(value = "publicTestCaseFile", required = false) MultipartFile publicTestCaseFile,
            @RequestPart(value = "hiddenTestCaseFile", required = false) MultipartFile hiddenTestCaseFile) {

        logger.info("開始處理上傳測試案例請求, 作業名稱: {}", homeworkName);
        
        try {
            boolean success = true;
            
            // Process public test case file if provided
            if (publicTestCaseFile != null && !publicTestCaseFile.isEmpty()) {
                logger.debug("處理公開測試文件: {}, 大小: {}", publicTestCaseFile.getOriginalFilename(), publicTestCaseFile.getSize());
                String content = new String(publicTestCaseFile.getBytes(), StandardCharsets.UTF_8);
                success = homeworkService.processTestCaseFile(homeworkName, content, true);
                logger.debug("公開測試文件處理結果: {}", success);
            }

            // Process hidden test case file if provided
            if (success && hiddenTestCaseFile != null && !hiddenTestCaseFile.isEmpty()) {
                logger.debug("處理隱藏測試文件: {}, 大小: {}", hiddenTestCaseFile.getOriginalFilename(), hiddenTestCaseFile.getSize());
                String content = new String(hiddenTestCaseFile.getBytes(), StandardCharsets.UTF_8);
                success = homeworkService.processTestCaseFile(homeworkName, content, false);
                logger.debug("隱藏測試文件處理結果: {}", success);
            }

            if (success) {
                logger.info("測試案例上傳成功");
                return new ResponseEntity<>(HttpStatus.OK);
            } else {
                logger.warn("測試案例上傳失敗");
                return new ResponseEntity<>(HttpStatus.BAD_REQUEST);
            }
        } catch (Exception e) {
            logger.error("上傳測試案例時發生異常", e);
            e.printStackTrace();
            return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    @GetMapping("/all")
    public ResponseEntity<List<HomeworkBO>> getAllHomework() {
        return new ResponseEntity<>(homeworkService.getAll(), HttpStatus.OK);
    }

    @GetMapping("/{homeworkName}/pdf")
    public ResponseEntity<byte[]> getHomeworkPdf(@PathVariable String homeworkName) {

        byte[] pdfBytes = homeworkService.getPdf(homeworkName);
        if (pdfBytes == null) {
            return new ResponseEntity<>(HttpStatus.NOT_FOUND);
        } else {
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_PDF);
            headers.setContentDispositionFormData("attachment", "homework.pdf");
            // headers.add(HttpHeaders.CONTENT_DISPOSITION, "inline; filename=\"" + homeworkName + ".pdf\"");
            // headers.add("Access-Control-Allow-Origin", "*");
            // headers.add("Access-Control-Allow-Methods", "GET, OPTIONS");
            // headers.add("Access-Control-Allow-Headers", "Content-Type");
            
            return new ResponseEntity<>(pdfBytes, headers, HttpStatus.OK);
        }
    }

    @GetMapping("/{homeworkName}")
    public ResponseEntity<HomeworkBO> getHomeworkByHomeworkName(@PathVariable String homeworkName) {
        HomeworkBO homeworkBo = homeworkService.getHomeworkByHomeworkName(homeworkName);
        if (homeworkBo == null) {
            return new ResponseEntity<>(HttpStatus.NOT_FOUND);
        }
        return new ResponseEntity<>(homeworkBo, HttpStatus.OK);
    }


    @PutMapping("/{homeworkName}/update/starttime")
    public ResponseEntity<Void> updateStartTime( @RequestParam("dateParam") @DateTimeFormat(pattern="yyyy-MM-dd") Date StartTime,@PathVariable String homeworkName) {

        Boolean date = homeworkService.updateStartTime(StartTime,homeworkName);
        if (date == false) {
            return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
        }
        else
        {
            return new ResponseEntity<>( HttpStatus.OK);
        }
    }

    @PutMapping("/{homeworkName}/update/endtime")
    public ResponseEntity<Void> updateEndTime( @RequestParam("dateParam") @DateTimeFormat(pattern="yyyy-MM-dd") Date EndTime,@PathVariable String homeworkName) {
        Boolean date = homeworkService.updateEndTime(EndTime,homeworkName);
        if (date == false) {
            return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
        }
        else
        {
            return new ResponseEntity<>( HttpStatus.OK);
        }
    }

    @PutMapping("/{homeworkName}/update/name")
    public ResponseEntity<Void> updateHomeworkName(@RequestParam("newName") String newName, @PathVariable String homeworkName) {
        Boolean success = homeworkService.updateHomeworkName(newName, homeworkName);
        if (success == false) {
            return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
        }
        else {
            return new ResponseEntity<>(HttpStatus.OK);
        }
    }

    @PutMapping(value = "/{homeworkName}/update/pdf", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<Void> updateHomeworkPdf(@RequestPart("pdfFile") MultipartFile newPdfFile, @PathVariable String homeworkName) {
        try {
            byte[] newPdfBytes = newPdfFile.getBytes();

            if (homeworkService.updatePdf( homeworkName,newPdfBytes)) {
                return new ResponseEntity<>(HttpStatus.OK);
            } else {
                return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
            }
        } catch (IOException e) {
            e.printStackTrace();
            return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    @DeleteMapping("/deleteByTitle/{homeworkTitle}")
    public ResponseEntity<String> deleteHomework(@PathVariable String homeworkTitle) {
        boolean deleted = homeworkService.deleteHomeworkWithTestCases(homeworkTitle);
        if (deleted) {
            return ResponseEntity.ok("Homework and test cases deleted successfully.");
        } else {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Homework not found.");
        }
    }

    @DeleteMapping("/{homeworkName}/delete/testcase/{index}")
    public ResponseEntity<Void> deletePublicTestCase(@PathVariable String homeworkName, @PathVariable int index) {
        boolean success = homeworkService.deletePublicTestCase(homeworkName, index);
        if (success) {
            return new ResponseEntity<>(HttpStatus.OK);
        } else {
            return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
    @DeleteMapping("/{homeworkName}/testcases/{type}")
    public ResponseEntity<Void> deleteTestCasesByType(@PathVariable String homeworkName, @PathVariable String type) {
        boolean success;
        if ("public".equals(type)) {
            success = homeworkService.deleteAllPublicTestCases(homeworkName);
        } else if ("hidden".equals(type)) {
            success = homeworkService.deleteAllHiddenTestCases(homeworkName);
        } else {
            return new ResponseEntity<>(HttpStatus.BAD_REQUEST);
        }
        
        if (success) {
            return new ResponseEntity<>(HttpStatus.OK);
        } else {
            return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
    // @DeleteMapping("/{homeworkName}/delete/testcaseanswer/{index}")
    // public ResponseEntity<Void> deleteHiddenTestCase(@PathVariable String homeworkName, @PathVariable int index) {
    //     boolean success = homeworkService.deleteHiddenTestCase(homeworkName, index);
    //     if (success) {
    //         return new ResponseEntity<>(HttpStatus.OK);
    //     } else {
    //         return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
    //     }
    // }

    // @PutMapping("/{homeworkName}/update/testcase/{index}")
    // public ResponseEntity<Void> updatePublicTestCase(@PathVariable String homeworkName, @PathVariable int index, @RequestBody String testCase) {
    //     boolean success = homeworkService.updatePublicTestCase(homeworkName, testCase, index);
    //     if (success) {
    //         return new ResponseEntity<>(HttpStatus.OK);
    //     } else {
    //         return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
    //     }
    // }

    // @PutMapping("/{homeworkName}/update/testcaseanswer/{index}")
    // public ResponseEntity<Void> updateHiddenTestCase(@PathVariable String homeworkName, @PathVariable int index, @RequestBody String testCase) {
    //     boolean success = homeworkService.updateHiddenTestCase(homeworkName, testCase, index);
    //     if (success) {
    //         return new ResponseEntity<>(HttpStatus.OK);
    //     } else {
    //         return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
    //     }
    // }

    @DeleteMapping("/{homeworkName}/testcases/public")
    public ResponseEntity<Void> deletePublicTestCases(@PathVariable String homeworkName) {
        boolean success = homeworkService.deleteAllPublicTestCases(homeworkName);
        if (success) {
            return new ResponseEntity<>(HttpStatus.OK);
        } else {
            return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    @DeleteMapping("/{homeworkName}/testcases/hidden")
    public ResponseEntity<Void> deleteHiddenTestCases(@PathVariable String homeworkName) {
        boolean success = homeworkService.deleteAllHiddenTestCases(homeworkName);
        if (success) {
            return new ResponseEntity<>(HttpStatus.OK);
        } else {
            return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    @GetMapping("/material/all")
    public ResponseEntity<List<HomeworkBO>> getAllMaterials() {
        return new ResponseEntity<>(homeworkService.getAllMaterials(), HttpStatus.OK);
    }

    @PostMapping(value = "/material/add", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<Void> addMaterial(
            @RequestPart("material") String materialJson,
            @RequestPart("pdfFile") MultipartFile pdfFile) {
        
        try {
            ObjectMapper mapper = new ObjectMapper();
            HomeworkBO materialBO = mapper.readValue(materialJson, HomeworkBO.class);
            
            // Set PDF bytes
            materialBO.setPDF(pdfFile.getBytes());
            
            boolean success = homeworkService.addMaterial(materialBO);
            
            if (success) {
                return new ResponseEntity<>(HttpStatus.CREATED);
            } else {
                return new ResponseEntity<>(HttpStatus.BAD_REQUEST);
            }
        } catch (IOException e) {
            e.printStackTrace();
            return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
}