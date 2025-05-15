import React from 'react';
import { Container, Row, Col, Button } from 'react-bootstrap';
import styles from '../../styles/components/Course_TCourseListContainer_TCourseListContainer.module.css';
import { useNavigate } from 'react-router-dom';


const TCourseListContainer = ({ fileTitle, nextRouter }) => {
    const navigate = useNavigate();
    return (
        <Container className="d-flex justify-content-between align-items-center">
            <h4 className='m-0'>{fileTitle}</h4>
            <Button className='w-25' variant="primary" onClick={() => navigate(nextRouter, { state: { fileTitle } })}>
                Go
            </Button>
        </Container >
    );
};


export default TCourseListContainer;
