import api from './api';

const studentService = {
  /**
   * Import students from CSV file
   * @param {FormData} formData - FormData containing CSV file
   * @returns {Promise<Object>} - Response from the API
   */
  importStudents: async (formData) => {
    try {
      const response = await api.post('/student/import', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      
      return response;
    } catch (error) {
      console.error('Error importing students:', error);
      throw error;
    }
  },
  
  /**
   * Get all students
   * @returns {Promise<Array>} - List of students
   */
  getAllStudents: async () => {
    try {
      const response = await api.get('/student/all', {
        headers: {
          'Content-Type': 'application/json'
        }
      });
      
      if (response.status === 200) {
        return response.data;
      } else {
        console.error('Error fetching students:', response);
        return null;
      }
    } catch (error) {
      console.error('Error fetching students:', error);
      throw error;
    }
  }
};

export default studentService; 