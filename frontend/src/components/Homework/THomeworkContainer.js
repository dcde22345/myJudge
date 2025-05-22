import React from 'react';
import PropTypes from 'prop-types';
import { useNavigate } from 'react-router-dom';
import { Container, Row, Col, Button } from 'react-bootstrap';
import api from '../../services/api';
import styles from '../../styles/components/Homework_THomeworkContainer.module.css';

const formatDate = (date) => {
    return date instanceof Date && !isNaN(date.getTime())
        ? date.toLocaleDateString()
        : '-';
};

const THomeworkContainer = ({ homeworkTitle, startDate, dueDate }) => {
    const navigate = useNavigate();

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

    // PDF下載功能
    const downloadPDF = async (hwTitle) => {
        try {
            const response = await api.get(`/homework/${hwTitle}/pdf`, { responseType: 'blob' });
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `${hwTitle}.pdf`);
            document.body.appendChild(link);
            link.click();
        } catch (error) {
            console.error("PDF下載失敗:", error);
            alert("PDF下載失敗，請稍後再試。");
        }
    };

    return (
        <Container className="p-4 my-3 border rounded shadow-sm bg-white">
            <Row className="align-items-center">
                {/* 左側資訊區：起始日、截止日、狀態 */}
                <Col md={3} className="d-flex flex-column justify-content-end">
                    <div className="d-flex gap-2 mb-1">
                        <span className="fw-bold">起始日:</span>
                        <span>{formatDate(startDate)}</span>
                    </div>
                    <div className="d-flex gap-2 mb-1">
                        <span className="fw-bold">截止日:</span>
                        <span>{formatDate(dueDate)}</span>
                    </div>
                    <div className="d-flex gap-2">
                        <span className="fw-bold">狀態:</span>
                        <span className={statusClass}>{status}</span>
                    </div>
                </Col>

                {/* 中間標題區 */}
                <Col md={6} className="text-center d-flex align-items-center justify-content-center">
                    <h4 className={styles.homeworkTitle}>
                        {homeworkTitle}
                    </h4>
                </Col>

                {/* 右側按鈕區 */}
                <Col md={3} className="d-flex justify-content-end align-items-center">
                    <div className="d-flex gap-2">
                        <Button
                            variant="info"
                            onClick={() => downloadPDF(homeworkTitle)}
                        >
                            PDF
                        </Button>
                        <Button
                            variant="secondary"
                            onClick={() => navigate('/leaderBoardHomework', { state: { homeworkTitle } })}
                        >
                            Rank
                        </Button>
                        <Button
                            variant="primary"
                            onClick={() => navigate('modify', {
                                state: {
                                    homeworkTitle: homeworkTitle
                                }
                            })}
                        >
                            Modify
                        </Button>
                        <Button
                            variant="danger"
                            onClick={async () => {
                                const confirmed = window.confirm(`確定要刪除「${homeworkTitle}」作業嗎？刪除後將無法恢復。`);
                                if (confirmed) {
                                    const success = await api.delete(`/homework/deleteByTitle/${homeworkTitle}`);
                                    if (success) {
                                        alert("作業刪除成功！");
                                        navigate(-1);  // 或 navigate('/thomework') 強制刷新
                                    } else {
                                        alert("刪除失敗，請稍後再試。");
                                    }
                                }
                            }}
                        >
                            Delete
                        </Button>
                    </div>
                </Col>
            </Row>
        </Container>
    );
};

// PropTypes 驗證
THomeworkContainer.propTypes = {
    homeworkTitle: PropTypes.string.isRequired,
    startDate: PropTypes.instanceOf(Date),
    dueDate: PropTypes.instanceOf(Date),
};

export default THomeworkContainer;