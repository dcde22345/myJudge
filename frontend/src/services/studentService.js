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
   * Get all students (only id and name, no sensitive information)
   * @returns {Promise<Array>} - List of students with only id and name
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
  },
  
  /**
   * Get all students with passwords (for admin use)
   * @returns {Promise<Array>} - List of students with passwords
   */
  getStudentsWithPasswords: async () => {
    try {
      const response = await api.get('/student/all-with-passwords', {
        headers: {
          'Content-Type': 'application/json'
        }
      });
      
      if (response.status === 200) {
        return response.data;
      } else {
        console.error('Error fetching students with passwords:', response);
        return null;
      }
    } catch (error) {
      console.error('Error fetching students with passwords:', error);
      throw error;
    }
  },
  
  /**
   * Download a CSV file with student IDs, names and passwords
   * @param {Array<string>} ids - Array of student IDs
   * @param {Array<string>} names - Array of student names
   * @param {Array<string>} passwords - Array of student passwords
   * @returns {Promise<string>} - URL for downloading the CSV file
   */
  downloadStudentPasswordsCSV: async (ids, names, passwords) => {
    try {
      // Convert arrays to comma-separated query parameters
      const params = new URLSearchParams();
      ids.forEach(id => params.append('ids', id));
      names.forEach(name => params.append('names', name));
      passwords.forEach(password => params.append('passwords', password));
      
      // Get the base URL from the API
      const baseUrl = api.defaults.baseURL || '';
      
      // Construct the full URL with parameters
      const downloadUrl = `${baseUrl}/student/download-passwords?${params.toString()}`;
      
      return downloadUrl;
    } catch (error) {
      console.error('Error preparing download URL:', error);
      throw error;
    }
  }
};

export default studentService; 