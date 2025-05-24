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

    // 處理刪除項目的函數
    const handleItemDelete = (deletedTitle) => {
        console.log('Deleting item with title:', deletedTitle);
        setMaterialData(prevMaterials => {
            const updatedMaterials = prevMaterials.filter(material => material.title !== deletedTitle);
            console.log('Updated material data after deletion:', updatedMaterials);
            return updatedMaterials;
        });
    };

    return (
        <Container>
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
                            .map((hw, index) => (
                                <div key={index} className={styles.homeworkWrapper}>
                                    <TCourseListContainer
                                        fileTitle={hw.title}
                                        startDate={hw.startDate instanceof Date ? hw.startDate : new Date(hw.startDate)}
                                        dueDate={hw.dueDate instanceof Date ? hw.dueDate : new Date(hw.dueDate)}
                                        onDelete={handleItemDelete}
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
