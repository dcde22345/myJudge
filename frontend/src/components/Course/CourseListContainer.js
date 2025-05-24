import React from 'react';
import PropTypes from 'prop-types';
import { Container, Row, Col, Button } from 'react-bootstrap';
import api from '../../services/api';

const CourseListContainer = ({ fileTitle}) => {
    // PDF下載功能
    const downloadPDF = async (title) => {
        try {
            const response = await api.get(`/homework/${title}/pdf`, { responseType: 'blob' });
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `${title}.pdf`);
            document.body.appendChild(link);
            link.click();
            window.URL.revokeObjectURL(url);
            document.body.removeChild(link);
        } catch (error) {
            console.error("PDF下載失敗:", error);
            alert("PDF下載失敗，請稍後再試。");
        }
    };

    return (
        <div>
            {/* Title Section */}
            <Container className="p-4 my-3 border rounded shadow-sm bg-white">
                <Row className="align-items-center">
                    <Col className="text-center d-flex align-items-center justify-content-center">
                        <h4 className="fw-bold">
                            {fileTitle}
                        </h4>
                    </Col>
                    {/* 右側下載按鈕區 */}
                    <Col md={4} className="d-flex justify-content-end align-items-center">
                        <Button
                            variant="primary"
                            onClick={() => downloadPDF(fileTitle)}
                        >
                            下載 PDF
                        </Button>
                    </Col>
                </Row>
            </Container>
        </div>
    );
};

// PropTypes 驗證
CourseListContainer.propTypes = {
    fileTitle: PropTypes.string.isRequired,
    startDate: PropTypes.instanceOf(Date),
    dueDate: PropTypes.instanceOf(Date),
};

export default CourseListContainer;
