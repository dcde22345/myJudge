import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Form } from 'react-bootstrap';
import AltNavbar from '../../components/Navbar/AltNavbar';
import styles from '../../styles/pages/Course_CoursePage_CoursePage.module.css';
import CourseListContainer from '../../components/Course/CourseListContainer';
import api from '../../services/api';

const CoursePage = () => {
    const [materials, setMaterials] = useState([]);

    useEffect(() => {
        async function fetchData() {
            try {
                const data = await api.getMaterialData();
                setMaterials(data || []);
            } catch (error) {
                console.error('Error fetching material data:', error);
                setMaterials([]);
            }
        }

        fetchData();
    }, []);

    return (
        <Container className={styles.courseContainer}>
            <AltNavbar />
            <Row>
                <Col lg={4} className="text-center">
                    <h2>講義</h2>
                </Col>
            </Row>

            <Row>
                    {materials.length > 0 ? (
                        materials.map((material, index) => (
                            <CourseListContainer
                                key={index}
                                fileTitle={material.title || material.homeworkName}
                            />
                        ))
                    ) : (
                        <div className="text-center p-4">
                            <p>暫無講義資料</p>
                        </div>
                    )}
            </Row>
        </Container>
    );
};

export default CoursePage;
