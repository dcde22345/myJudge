import React, { useEffect, useState } from 'react';
import { Container, Row, Col, Button } from 'react-bootstrap';
import AltNavbar from '../../components/Navbar/AltNavbar';
import styles from '../../styles/pages/Course_TCoursePage_TCoursePage.module.css';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import TCourseListContainer from '../../components/Course/TCourseListContainer';

const TCoursePage = () => {
    const navigate = useNavigate();
    const [materialData, setMaterialData] = useState([]);

    useEffect(() => {
        const fetchData = async () => {
            const data = await api.getMaterialData();
            if (data && Array.isArray(data)) {
                const mappedData = data.map(material => ({
                    title: material.homeworkName ?? '未命名講義',
                    startDate: material.startTime ? new Date(material.startTime) : null,
                    dueDate: material.endTime ? new Date(material.endTime) : null
                }));
                console.log('[Mapped Material Data]:', mappedData);
                setMaterialData(mappedData);
            } else {
                console.warn('API 回傳資料格式錯誤或為 null');
            }
        };
    
        fetchData();
    }, []);

    return (
        <Container className={styles.courseContainer}>
            <AltNavbar />
            <Row className="position-relative mb-4">
                <Col className="text-center">
                    <h2 className="fw-bold">講義清單</h2>
                </Col>
                <Button
                    className={`${styles.btnDetail} position-absolute end-0 me-3 mb-0`}
                    variant="primary"
                    onClick={() => navigate('input')}
                >
                    Upload
                </Button>
            </Row>
            <Row>
                <div className={styles.sectionContent}>
                    {materialData.length > 0 ? (
                        materialData
                            .sort((a, b) => {
                                // 確保 dueDate 為 Date 物件後再排序
                                const dateA = a.dueDate instanceof Date ? a.dueDate : new Date(a.dueDate);
                                const dateB = b.dueDate instanceof Date ? b.dueDate : new Date(b.dueDate);
                                return dateB - dateA; // 由新到舊排序
                            })
                            .map((material, index) => (
                                <div key={index} className={styles.courseWrapper}>
                                    <TCourseListContainer
                                        fileTitle={material.title}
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
            
            {/* Add Student Import Button */}
            <Row className="mt-4">
                <Col className="text-end">
                    <Button
                        className={styles.btnImport}
                        variant="outline-primary"
                        onClick={() => navigate('/tadd-student-list')}
                    >
                        Import Students
                    </Button>
                </Col>
            </Row>
        </Container>
    );
};

export default TCoursePage;
