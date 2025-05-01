package com.Teddy.backend.dao;

import com.Teddy.backend.entity.Course;
import com.Teddy.backend.entity.CourseStudentList;
import com.Teddy.backend.entity.Student;
import org.springframework.data.repository.CrudRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

/**
 * Repository interface for CourseStudentList entity that provides CRUD operations.
 */
@Repository
public interface CourseStudentListDao extends CrudRepository<CourseStudentList, Long> {

    /**
     * Find all course student list entries by course.
     *
     * @param course the course to find students for
     * @return a list of CourseStudentList entries
     */
    List<CourseStudentList> findByCourse(Course course);

    /**
     * Find all course student list entries by student.
     *
     * @param student the student to find courses for
     * @return a list of CourseStudentList entries
     */
    List<CourseStudentList> findByStudent(Student student);

    /**
     * Find a specific course student list entry by course and student.
     *
     * @param course the course
     * @param student the student
     * @return Optional containing the CourseStudentList if found
     */
    Optional<CourseStudentList> findByCourseAndStudent(Course course, Student student);
} 