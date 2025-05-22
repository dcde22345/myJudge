import React, { useState, useRef } from 'react';
import { Container, Row, Col, Card, Form, Button, Alert, Table, Badge } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import '../../styles/pages/AddStudentList.css';
import AltNavbar from '../../components/Navbar/AltNavbar';
import studentService from '../../services/studentService';

const AddStudentPage = () => {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ text: '', type: '' });
  const [preview, setPreview] = useState([]);
  const [importedStudents, setImportedStudents] = useState([]);
  const navigate = useNavigate();
  const printSectionRef = useRef(null);

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (!selectedFile) {
      setFile(null);
      setPreview([]);
      return;
    }
    
    if (selectedFile && !selectedFile.name.toLowerCase().endsWith('.csv')) {
      setMessage({ text: 'Please select a CSV file', type: 'danger' });
      return;
    }
    
    setFile(selectedFile);
    setMessage({ text: '', type: '' });
    
    // Preview CSV content
    if (selectedFile) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const csvText = event.target.result;
        const rows = csvText.split('\n').slice(0, 6); // Show first 5 rows plus header
        setPreview(rows.map(row => row.split(',')));
      };
      reader.readAsText(selectedFile);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!file) {
      setMessage({ text: 'Please select a file', type: 'danger' });
      return;
    }
    
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      
      const response = await studentService.importStudents(formData);
      
      if (response.data.importedCount > 0) {
        setMessage({ 
          text: `Successfully imported ${response.data.importedCount} students`, 
          type: 'success' 
        });
        
        // Set imported students with passwords
        setImportedStudents(response.data.students || []);
      } else {
        setMessage({ 
          text: response.data.message || 'No students were imported', 
          type: 'warning' 
        });
      }
      
      // Clear file and preview
      setFile(null);
      setPreview([]);
      document.getElementById('csv-upload').value = '';
    } catch (error) {
      console.error('Error importing students:', error);
      setMessage({ 
        text: error.response?.data?.message || 'Failed to import students', 
        type: 'danger' 
      });
    } finally {
      setLoading(false);
    }
  };

  const handlePrint = () => {
    const printContent = document.getElementById('password-print-section');
    const originalContents = document.body.innerHTML;
    
    document.body.innerHTML = printContent.innerHTML;
    window.print();
    document.body.innerHTML = originalContents;
    
    // Reload page to restore functionality
    window.location.reload();
  };

  const handleDownloadCSV = async () => {
    if (!importedStudents || importedStudents.length === 0) {
      setMessage({
        text: 'No student data available for download',
        type: 'warning'
      });
      return;
    }

    try {
      // Prepare parameters for CSV download
      const ids = importedStudents.map(student => student.id);
      const names = importedStudents.map(student => student.name);
      const passwords = importedStudents.map(student => student.password);

      // Call the download API
      const downloadUrl = await studentService.downloadStudentPasswordsCSV(ids, names, passwords);
      
      // Create a temporary link to trigger the download
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.setAttribute('download', 'student_passwords.csv');
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (error) {
      console.error('Error downloading CSV:', error);
      setMessage({
        text: 'Failed to download student passwords CSV',
        type: 'danger'
      });
    }
  };

  const handleBackToStudentList = () => {
    navigate('/tstudent-list');
  };

  return (
    <Container>
      <AltNavbar />
      <Container className="add-student-list-container">
        <Row>
            <Col className='my-3'>
              <h2>新增學生名單</h2>
            </Col>
        </Row>
        <Row className="justify-content-center">
          <Col md={12}>
            <Card className="shadow-sm">
              <Card.Header as="h4" className="text-center bg-primary text-white">
                Import Students from CSV
              </Card.Header>
              <Card.Body>
                {message.text && (
                  <Alert variant={message.type}>
                    {message.text}
                  </Alert>
                )}
                
                <Form onSubmit={handleSubmit}>
                  <Form.Group className="mb-4">
                    <Form.Label>Select CSV File</Form.Label>
                    <Form.Control
                      id="csv-upload"
                      type="file"
                      accept=".csv"
                      onChange={handleFileChange}
                      disabled={loading}
                    />
                    <Form.Text className="text-muted">
                      The CSV should have headers and contain columns for student id and name.
                      Passwords will be automatically generated.
                    </Form.Text>
                  </Form.Group>
                  
                  {preview.length > 0 && (
                    <div className="csv-preview mb-4">
                      <h5>Preview</h5>
                      <div className="table-responsive">
                        <Table size="sm" bordered>
                          <thead>
                            <tr>
                              {preview[0].map((header, idx) => (
                                <th key={idx}>{header}</th>
                              ))}
                            </tr>
                          </thead>
                          <tbody>
                            {preview.slice(1).map((row, rowIdx) => (
                              <tr key={rowIdx}>
                                {row.map((cell, cellIdx) => (
                                  <td key={cellIdx}>{cell}</td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </Table>
                      </div>
                    </div>
                  )}
                  
                  <div className="d-flex justify-content-between gap-3">
                    <Button 
                      variant="secondary" 
                      onClick={handleBackToStudentList}
                      disabled={loading}
                    >
                      Back to Student List
                    </Button>
                    <Button 
                      variant="primary" 
                      type="submit"
                      disabled={!file || loading}
                    >
                      {loading ? 'Importing...' : 'Import Students'}
                    </Button>
                  </div>
                </Form>
              </Card.Body>
            </Card>
            
            {importedStudents.length > 0 && (
              <div className="password-list" ref={printSectionRef}>
                <div id="password-print-section">
                  <h4>
                    Imported Students with Passwords 
                    <Badge bg="success" className="ms-2">{importedStudents.length}</Badge>
                  </h4>
                  <div className="table-responsive">
                    <Table striped bordered hover>
                      <thead>
                        <tr>
                          <th>ID</th>
                          <th>Name</th>
                          <th>Password</th>
                        </tr>
                      </thead>
                      <tbody>
                        {importedStudents.map((student, index) => (
                          <tr key={index}>
                            <td>{student.id}</td>
                            <td>{student.name}</td>
                            <td><code>{student.password}</code></td>
                          </tr>
                        ))}
                      </tbody>
                    </Table>
                  </div>
                </div>
                <div className="text-end mt-3">
                  <Button 
                    variant="outline-primary" 
                    className="btn-download"
                    onClick={handleDownloadCSV}
                  >
                    Download CSV
                  </Button>
                </div>
              </div>
            )}
          </Col>
        </Row>
      </Container>
    </Container>
  );
};

export default AddStudentPage; 