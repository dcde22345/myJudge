import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Form, Button, Table, InputGroup } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import AltNavbar from '../../components/Navbar/AltNavbar';
import studentService from '../../services/studentService';
import '../../styles/pages/StudentList.css';

const TStudentListPage = () => {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [showPasswords, setShowPasswords] = useState(false);
  const [loadingPasswords, setLoadingPasswords] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    fetchStudents();
  }, []);

  const fetchStudents = async () => {
    setLoading(true);
    try {
      const data = await studentService.getAllStudents();
      if (data) {
        setStudents(data);
      }
    } catch (err) {
      setError('Failed to load students');
      console.error('Error fetching students:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchStudentsWithPasswords = async () => {
    setLoadingPasswords(true);
    try {
      const data = await studentService.getStudentsWithPasswords();
      if (data) {
        setStudents(data);
      }
    } catch (err) {
      setError('Failed to load students with passwords');
      console.error('Error fetching students with passwords:', err);
    } finally {
      setLoadingPasswords(false);
    }
  };

  const handleAddStudents = () => {
    navigate('/tadd-student-list');
  };

  const handleBackToDashboard = () => {
    navigate('/tdashboard');
  };

  const handleTogglePasswords = async () => {
    const newShowPasswords = !showPasswords;
    setShowPasswords(newShowPasswords);
    
    if (newShowPasswords) {
      await fetchStudentsWithPasswords();
    } else {
      await fetchStudents();
    }
  };

  const filteredStudents = students.filter(student => 
    student.id?.toString().toLowerCase().includes(searchTerm.toLowerCase()) || 
    student.name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <Container>
      <AltNavbar />
      <Container className="student-list-container">
        <Row>
          <Col className='mb-3'>
            <h2>學生名單</h2>
          </Col>
        </Row>
        <Row className="justify-content-center">
          <Col md={10}>
            <Card className="shadow-sm">
              <Card.Header as="h4" className="text-center bg-primary text-white">
                Student List
              </Card.Header>
              <Card.Body>
                {error && <div className="alert alert-danger">{error}</div>}
                
                <div className="d-flex justify-content-between mb-3 gap-3">
                  <InputGroup className='h-100'>
                    <Form.Control
                      placeholder="Search by ID or name..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                    {searchTerm && (
                      <Button 
                        variant="outline-secondary" 
                        onClick={() => setSearchTerm('')}
                      >
                        Clear
                      </Button>
                    )}
                  </InputGroup>
                  
                  <Button 
                    variant="success" 
                    onClick={handleAddStudents}
                    className='w-25 h-100 m-0'
                  >
                    Add Students
                  </Button>
                </div>
                
                <div className="d-flex align-items-center mb-3">
                  {showPasswords && (
                    <span className="text-danger fw-light">
                      <small>* Showing passwords - handle with care</small>
                    </span>
                  )}
                  {loadingPasswords && (
                    <div className="spinner-border spinner-border-sm text-secondary ms-2" role="status">
                      <span className="visually-hidden">Loading passwords...</span>
                    </div>
                  )}
                </div>
                
                {loading ? (
                  <div className="text-center my-4">
                    <div className="spinner-border text-primary" role="status">
                      <span className="visually-hidden">Loading...</span>
                    </div>
                  </div>
                ) : (
                  <>
                    {filteredStudents.length === 0 ? (
                      <div className="text-center my-4">
                        <p>No students found{searchTerm ? ' matching search criteria' : ''}.</p>
                      </div>
                    ) : (
                      <div className="table-responsive">
                        <Table striped bordered hover>
                          <thead>
                            <tr>
                              <th>ID</th>
                              <th>Name</th>
                              {showPasswords && <th>Password</th>}
                            </tr>
                          </thead>
                          <tbody>
                            {filteredStudents.map((student, index) => (
                              <tr key={index}>
                                <td>{student.id}</td>
                                <td>{student.name}</td>
                                {showPasswords && <td><code>{student.password || '•••••••'}</code></td>}
                              </tr>
                            ))}
                          </tbody>
                        </Table>
                      </div>
                    )}
                  </>
                )}
              </Card.Body>
              <Card.Footer className="d-flex justify-content-start">
                <Button variant="secondary" onClick={handleBackToDashboard}>
                  Back to Dashboard
                </Button>
              </Card.Footer>
            </Card>
          </Col>
        </Row>
      </Container>
    </Container>
  );
};

export default TStudentListPage; 