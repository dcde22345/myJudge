import React from 'react';
import PropTypes from 'prop-types';
import {  useNavigate } from 'react-router-dom';
import { Container, Row, Col, Button } from 'react-bootstrap';
import styles from '../../styles/components/Homework_HomeworkContainer.module.css';

const formatDate = (date) => {
    return date instanceof Date && !isNaN(date.getTime())
        ? date.toLocaleDateString()
        : '-';
};

// A reusable homework container component with a title, due date, and navigation button
const HomeworkContainer = ({ homeworkTitle, startDate, dueDate, score, showScore = false }) => {
    const navigate = useNavigate();
    
    console.log(`HomeworkContainer rendered: ${homeworkTitle}, score: ${score}, showScore: ${showScore}, score type: ${typeof score}`);

    // 日期保護與狀態邏輯
    const now = new Date();
    let status = '未知';
    let statusClass = styles.statusUnknown;

    if (now < startDate) {
        status = '未開始';
        statusClass = styles.statusNotStarted;
    } else if (now >= startDate && now <= dueDate) {
        status = '進行中';
        statusClass = styles.statusInProgress;
    } else if (now > dueDate) {
        status = '已截止';
        statusClass = styles.statusExpired;
    }


    return (
        <Container className={`p-4 my-3 border rounded shadow-sm bg-white`}>
            <Row className="align-items-center">
                {/* 左側資訊區：起始日、截止日、狀態 */}
                <Col md={3} className="d-flex flex-column justify-content-end">
                    <div className="d-flex gap-3 mb-2">
                        <span className="fw-bold">起始日:</span>
                        <span>{formatDate(startDate)}</span>
                    </div>
                    <div className="d-flex gap-3 mb-2">
                        <span className="fw-bold">截止日:</span>
                        <span>{formatDate(dueDate)}</span>
                    </div>
                    <div className="d-flex gap-3">
                        <span className="fw-bold">狀態:</span>
                        <span className={`${statusClass} fw-bold`}>{status}</span>
                    </div>
                    {showScore && score !== undefined && (
                        <div className="d-flex gap-2 mt-1">
                            <span className="fw-bold">分數:</span>
                            <span className={`${score >= 60 ? styles.scoreHigh : styles.scoreLow} fw-bold`}>
                                {score}
                            </span>
                        </div>
                    )}
                </Col>

                {/* 中間標題區 */}
                <Col md={6} className="text-center d-flex align-items-center justify-content-center">
                    <h4 className={styles.homeworkTitle}>
                        {homeworkTitle}
                    </h4>
                </Col>

                {/* 右側按鈕區 */}
                <Col md={3} className="d-flex justify-content-end align-items-center">
                    <div className="d-flex gap-3">
                        <Button
                            variant="secondary"
                            onClick={() => navigate('/leaderBoardHomework', { state: { homeworkTitle } })}
                            className={styles.actionButton}
                        >
                            Rank
                        </Button>
                        
                        <Button
                            variant="primary"
                            onClick={() => navigate('/problem', { state: { homeworkTitle } })}
                            className={styles.actionButton}
                        >
                            Go
                        </Button>

                    </div>
                </Col>
            </Row>
        </Container>
    );
};

// Define propTypes for better maintainability and error checking
HomeworkContainer.propTypes = {
    homeworkTitle: PropTypes.string.isRequired,
    startDate: PropTypes.instanceOf(Date),
    dueDate: PropTypes.instanceOf(Date),
    score: PropTypes.number,
    showScore: PropTypes.bool
};

export default HomeworkContainer;