import React, { useEffect, useState } from 'react';
import { Container, Row, Col } from 'react-bootstrap';
import NavbarLogo from '../../components/Navbar/NavbarLogo';
import styles from '../../styles/pages/Course_TCourseList_TCourseList.module.css';
import TCourseListContainer from '../../components/Course/TCourseListContainer';
import api from '../../services/api';

const TCourseList = () => {
    const [materialData, setMaterialData] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                setLoading(true);
                const materials = await api.getMaterialData();
                
                // Log the raw data from API to check structure
                console.log('Raw API response:', materials);
                
                if (materials) {
                    // Check for property names in the first item if available
                    if (materials.length > 0) {
                        console.log('First item properties:', Object.keys(materials[0]));
                    }
                    
                    // Process materials to ensure dates are Date objects and map property names if needed
                    const processedMaterials = materials.map(material => {
                        // Check if we need to map homeworkName to title (if the API uses homeworkName)
                        const title = material.title || material.homeworkName || 'Untitled';
                        
                        console.log('Processing material:', material);
                        
                        return {
                            title: title,
                            startDate: material.startDate ? new Date(material.startDate) : null,
                            dueDate: material.dueDate ? new Date(material.dueDate) : null
                        };
                    });
                    
                    console.log('Processed materials:', processedMaterials);
                    setMaterialData(processedMaterials);
                }
            } catch (error) {
                console.error("Error fetching materials:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, []);

    return (
        <Container className={styles.courseContainer}>
            <Row>
                <NavbarLogo />
            </Row>
            
            <Row className="mb-4">
                <Col className={`${styles.sectionContainer} d-flex justify-content-start`}>
                    <h2>教材資料</h2>
                </Col>
            </Row>

            <Row>
                <Col className={styles.sectionContainer}>
                    {loading ? (
                        <div className="text-center p-4">
                            <p>載入中...</p>
                        </div>
                    ) : materialData.length > 0 ? (
                        materialData
                            .sort((a, b) => {
                                // Sort by date if available, otherwise by title
                                if (a.dueDate && b.dueDate) {
                                    return new Date(b.dueDate) - new Date(a.dueDate);
                                }
                                return a.title.localeCompare(b.title);
                            })
                            .map((material, index) => (
                                <div key={index} className={styles.materialWrapper}>
                                    <TCourseListContainer
                                        fileTitle={material.title}
                                        startDate={material.startDate}
                                        dueDate={material.dueDate}
                                    />
                                </div>
                            ))
                    ) : (
                        <div className="text-center p-4 fw-bold">
                            <p>暫無教材資料</p>
                        </div>
                    )}
                </Col>
            </Row>
        </Container>
    );
};

export default TCourseList;
