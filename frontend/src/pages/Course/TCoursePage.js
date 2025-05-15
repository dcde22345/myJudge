import React, { useEffect, useState } from 'react';
import { Container, Row, Col, Button } from 'react-bootstrap';
import AltNavbar from '../../components/Navbar/AltNavbar';
import styles from '../../styles/pages/Course_TCoursePage_TCoursePage.module.css';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import TCourseListContainer from '../../components/Course/TCourseListContainer';

const TCoursePage = () => {
    const navigate = useNavigate();
    const [courseData, setCourseData] = useState([]);

    useEffect(() => {
        const fetchData = async () => {
            const data = await api.getAllCourses();
            if (data && Array.isArray(data)) {
                setCourseData(data);
            } else {
                console.warn('API 回傳資料格式錯誤或為 null');
            }
        };
    
        fetchData();
    }, []);

    return (
        <Container>
            <AltNavbar />
            <Row className="position-relative mb-4">
                <Col className="text-center">
                    <h2 className="fw-bold">講義清單</h2>
                </Col>
                <Button
                    className={`${styles.btnDetail} position-absolute end-0 me-3 w-0`}
                    variant="primary"
                    onClick={() => navigate('input')}
                >
                    Upload
                </Button>
            </Row>
            <Row>
                <div className={styles.sectionContent}>
                    {courseData.length > 0 ? (
                        courseData.map((course, index) => (
                            <div key={index} className={styles.courseWrapper}>
                                <TCourseListContainer 
                                    fileTitle={course.coursename} 
                                    nextRouter={`/tcourse/modify`} 
                                />
                            </div>
                        ))
                    ) : (
                        <div className="text-center p-4 fw-bold">
                            <p>暫無講義資料</p>
                        </div>
                    )}
                </div>
            </Row>
        </Container>
    );
};

export default TCoursePage;
