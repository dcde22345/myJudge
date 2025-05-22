package com.Teddy.backend.entity;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.util.Date;
import java.util.List;
import jakarta.persistence.*;

/**
 * Author: Your Name
 *
 * This class represents the entity for a Homework.
 * It contains fields for the homework name, PDF content, start and end time, average score,
 * and associations with TestCase entities.
 *
 * @author Your Name
 */
@Entity
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Homework {

    /**
     * This is the unique identifier for the Homework entity.
     */
    @Id
    private String homeworkName;

    /**
     * This represents the PDF content associated with the homework.
     * Stored as a large object (Lob) in the database.
     */
    @Lob
    @Column(columnDefinition = "LONGBLOB")
    private byte[] PDF;

    /**
     * This represents the start time for the homework.
     */
    private Date startTime;

    /**
     * This represents the end time for the homework.
     */
    private Date endTime;

    /**
     * This represents the average score for the homework.
     */
    private float average;
    
    /**
     * Flag to determine if this is a homework or material.
     * True if it's a homework, false if it's material.
     */
    private boolean isHomework = true;

    /**
     * This represents a one-to-many association with the TestCase entity.
     */
    @OneToMany(mappedBy = "homework", cascade = CascadeType.ALL)
    private List<TestCase> testCases;

    /**
     * This represents the public test case file content.
     */
    @Lob
    @Column(columnDefinition = "LONGTEXT")
    private String publicTestCaseFile;

    /**
     * This represents the hidden test case file content.
     */
    @Lob
    @Column(columnDefinition = "LONGTEXT")
    private String hiddenTestCaseFile;
    
    /**
     * Sets whether this is a homework or material.
     * @param isHomework true if it's a homework, false if it's material
     */
    public void setHomework(boolean isHomework) {
        this.isHomework = isHomework;
    }
    
    /**
     * Gets whether this is a homework or material.
     * @return true if it's a homework, false if it's material
     */
    public boolean isHomework() {
        return this.isHomework;
    }
}
