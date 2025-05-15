// THomeworkPage.js

import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Container, Row, Col, Button } from 'react-bootstrap';
import styles from '../../styles/pages/Homework_THomeworkPage_THomeworkPage.module.css';
import AltNavbar from '../../components/Navbar/AltNavbar';
import THomeworkContainer from '../../components/Homework/THomeworkContainer';
import api from '../../services/api';

const THomeworkPage = () => {
    const navigate = useNavigate();
    const [homeworkData, setHomeworkData] = useState([]);

    useEffect(() => {
        const fetchData = async () => {
            const data = await api.getHomeworkData();
            if (data && Array.isArray(data)) {
                const mappedData = data.map(hw => ({
                    title: hw.homeworkName ?? '未命名作業',
                    startDate: hw.startTime ? new Date(hw.startTime) : null,
                    dueDate: hw.endTime ? new Date(hw.endTime) : null
                }));
                console.log('[Mapped Homework Data]:', mappedData);
                setHomeworkData(mappedData);
            } else {
                console.warn('API 回傳資料格式錯誤或為 null');
            }
        };
    
        fetchData();
    }, []);    

    return (
        <Container className={styles.thomeworkPageContainer}>
            <AltNavbar />
            <Row className="position-relative mb-4">
                <Col className="text-center">
                    <h2 className="fw-bold">作業清單</h2>
                </Col>
                <Button
                    className={`${styles.btnDetail} position-absolute end-0 me-3`}
                    variant="primary"
                    onClick={() => navigate('input')}
                >
                    Upload
                </Button>
            </Row>
            <Row>
                <div className={`${styles.sectionContent} bg-primary`}>
                    {homeworkData.length > 0 ? (
                        homeworkData
                            .sort((a, b) => {
                                // 確保 dueDate 為 Date 物件後再排序
                                const dateA = a.dueDate instanceof Date ? a.dueDate : new Date(a.dueDate);
                                const dateB = b.dueDate instanceof Date ? b.dueDate : new Date(b.dueDate);
                                return dateB - dateA; // 由新到舊排序
                            })
                            .map((hw, index) => (
                                <div key={index} className={styles.homeworkWrapper}>
                                    <THomeworkContainer
                                        homeworkTitle={hw.title}
                                        startDate={hw.startDate instanceof Date ? hw.startDate : new Date(hw.startDate)}
                                        dueDate={hw.dueDate instanceof Date ? hw.dueDate : new Date(hw.dueDate)}
                                    />
                                </div>
                            ))
                    ) : (
                        <div className="text-center p-4 fw-bold">
                            <p>暫無作業資料</p>
                        </div>
                    )}
                </div>
            </Row>
        </Container>
    );
};

export default THomeworkPage;
