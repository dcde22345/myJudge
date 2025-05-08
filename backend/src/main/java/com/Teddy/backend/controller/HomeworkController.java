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




@CrossOrigin(origins = "http://localhost:3000")  // Replace with your frontend origin
@RestController
@RequestMapping("/homework")
public class HomeworkController {
    @Autowired
    private HomeworkService homeworkService;

    @PostMapping(value = "/add", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<Void> addHomework(
            @RequestPart("homework") String homeworkJson,
            @RequestPart("pdfFile") MultipartFile pdfFile,
            @RequestPart(value = "publicTestCaseFile", required = false) MultipartFile publicTestCaseFile,
            @RequestPart(value = "hiddenTestCaseFile", required = false) MultipartFile hiddenTestCaseFile) {
        try {
            // Convert JSON string to HomeworkBO object
            ObjectMapper mapper = new ObjectMapper();
            HomeworkBO homeworkBO = mapper.readValue(homeworkJson, HomeworkBO.class);
            
            // Set PDF file bytes
            homeworkBO.setPDF(pdfFile.getBytes());
            
            // Set test case file contents if provided
            if (publicTestCaseFile != null && !publicTestCaseFile.isEmpty()) {
                homeworkBO.setPublicTestCaseFile(new String(publicTestCaseFile.getBytes(), StandardCharsets.UTF_8));
            }
            
            if (hiddenTestCaseFile != null && !hiddenTestCaseFile.isEmpty()) {
                homeworkBO.setHiddenTestCaseFile(new String(hiddenTestCaseFile.getBytes(), StandardCharsets.UTF_8));
            }
            
            // Add the homework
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

        try {
            boolean success = true;
            
            // Process public test case file if provided
            if (publicTestCaseFile != null && !publicTestCaseFile.isEmpty()) {
                String content = new String(publicTestCaseFile.getBytes(), StandardCharsets.UTF_8);
                success = homeworkService.processTestCaseFile(homeworkName, content, true);
            }

            // Process hidden test case file if provided
            if (success && hiddenTestCaseFile != null && !hiddenTestCaseFile.isEmpty()) {
                String content = new String(hiddenTestCaseFile.getBytes(), StandardCharsets.UTF_8);
                success = homeworkService.processTestCaseFile(homeworkName, content, false);
            }

            if (success) {
                return new ResponseEntity<>(HttpStatus.OK);
            } else {
                return new ResponseEntity<>(HttpStatus.BAD_REQUEST);
            }
        } catch (IOException e) {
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
}