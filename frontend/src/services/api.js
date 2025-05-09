import axios from 'axios';

const api = axios.create({
    baseURL: 'http://localhost:8080',
    headers: {
        'Authorization': `Basic ${btoa(process.env.REACT_APP_API_USERNAME + ":" + process.env.REACT_APP_API_PASSWORD)}`
    }
});

api.authenticateTeacher = async function (id, password) {
    try {
        const requestData = { 
            id: id, 
            password: password,
            name: null,
            color: null
        };
        
        console.log("Sending request data:", requestData);
        const response = await this.post('/teacher/login', requestData, {
            headers: {
                'Content-Type': 'application/json'
            }
        });

        console.log("Login response:", response.status);
        return response.status === 202;
    } catch (error) {
        console.error("Authentication failed:", error);
        console.error("Response data:", error.response?.data);
        console.error("Response status:", error.response?.status);
        console.error("Response headers:", error.response?.headers);
        return false;
    }
};

api.getHomeworkData = async function () {
    try {
        const response = await this.get('/homework/all', {
            headers: {
                'Content-Type': 'application/json'
            }
        });

        if (response.status === 200) {
            return response.data;
        } else {
            console.error('Error fetching data: ', response);
            return null;
        }
    } catch (error) {
        console.error('Error fetching data: ', error);
        return null;
    }
};

api.uploadHomework = async function (formData) {
    try {
        // Log the request for debugging
        console.log('Sending homework data:', formData);
        
        const response = await this.post('/homework/add', formData, {
            headers: {
                'Content-Type': 'multipart/form-data'
            }
        });

        if (response.status === 201) {
            return true;
        } else {
            console.error('Error uploading homework: ', response.status, response.data);
            return false;
        }
    } catch (error) {
        console.error('Error uploading homework: ', error.message);
        console.error('Response status:', error.response?.status);
        console.error('Response data:', error.response?.data);
        return false;
    }
};


api.addCourse = async function (courseName, pdfFile) {
    let formData = new FormData();

    formData.append('course', JSON.stringify({ coursename: courseName }));
    formData.append('pdfFile', pdfFile);

    try {
        const response = await this.post('/course/add', formData, {
            headers: {
                'Content-Type': 'multipart/form-data'
            }
        });

        if (response.status === 201) {
            return true;
        } else {
            console.error('Error submitting course: ', response);
            return false;
        }
    } catch (error) {
        console.error('Error submitting course: ', error);
        return false;
    }
};

api.getAllCourses = async function () {
    try {
        const response = await this.get('/course/all', {
            headers: {
                'Content-Type': 'application/json'
            }
        });

        if (response.status === 200) {
            return response.data;
        } else {
            console.error('Error fetching data: ', response);
            return null;
        }
    } catch (error) {
        console.error('Error fetching data: ', error);
        return null;
    }
};

api.updateHomeworkStartTime = async function (homeworkName, dateParam) {
    try {
        const response = await this.put(`/homework/${homeworkName}/update/starttime`, null, {
            params: {
                dateParam: dateParam
            },
            headers: {
                'Content-Type': 'application/json'
            }
        });

        return response.status === 200;
    } catch (error) {
        console.error("Error updating start time:", error);
        return false;
    }
};

api.updateHomeworkEndTime = async function (homeworkName, dateParam) {
    try {
        const response = await this.put(`/homework/${homeworkName}/update/endtime`, null, {
            params: {
                dateParam: dateParam
            },
            headers: {
                'Content-Type': 'application/json'
            }
        });

        return response.status === 200;
    } catch (error) {
        console.error("Error updating end time:", error);
        return false;
    }
};

api.updateHomeworkPDF = async function (homeworkName, pdfFile) {
    let formData = new FormData();

    formData.append('pdfFile', pdfFile);

    try {
        const response = await this.put(`/homework/${homeworkName}/update/pdf`, formData, {
            headers: {
                'Content-Type': 'multipart/form-data'
            }
        });

        if (response.status === 200) {
            return true;
        } else {
            console.error('Error updating PDF: ', response);
            return false;
        }
    } catch (error) {
        console.error('Error updating PDF: ', error);
        return false;
    }
};

api.updateTeacher = async function (id, oldPassword, newPassword, color, name) {
    try {
        const response = await this.put('/teacher/update', { id, oldPassword, newPassword, color, name }, {
            headers: {
                'Content-Type': 'application/json'
            }
        });

        if (response.status === 200) {
            return true;
        } else {
            console.error('Error updating teacher: ', response);
            return false;
        }
    } catch (error) {
        console.error('Error updating teacher: ', error);
        return false;
    }
};



api.getTeacherNameById = async function (id) {
    try {
        const response = await this.get(`/teacher/getNameById/${id}`);

        if (response.status === 200) {
            return response.data;
        } else {
            console.error('Error fetching teacher name: ', response);
            return null;
        }
    } catch (error) {
        console.error('Error fetching teacher name: ', error);
        return null;
    }
};

api.authenticateStudent = async function (id, password) {
    try {
        // 將id轉換為數字
        const numericId = Number(id);
        
        // 創建與教師登入類似的請求數據
        const requestData = { 
            id: numericId, 
            password: password,
            name: null,
            color: null
        };
        
        console.log("發送學生登入請求數據:", requestData);
        console.log("請求URL: /student/login");
        
        // 使用與教師登入相同的請求模式
        const response = await this.post('/student/login', requestData, {
            headers: {
                'Content-Type': 'application/json',
                // 如果環境變數已設置，添加基本身份驗證頭，與教師登入保持一致
                ...(process.env.REACT_APP_API_USERNAME && {
                    'Authorization': `Basic ${btoa(process.env.REACT_APP_API_USERNAME + ":" + process.env.REACT_APP_API_PASSWORD)}`
                })
            }
        });

        console.log("登入響應狀態:", response.status);
        console.log("登入響應數據:", response.data);
        return response.status === 202;
    } catch (error) {
        console.error("Authentication failed:", error);
        console.error("Request config:", error.config);
        if (error.request) {
            console.error("Request details:", {
                method: error.request.method,
                url: error.request.responseURL,
                headers: error.request.getAllResponseHeaders()
            });
        }
        console.error("Response data:", error.response?.data);
        console.error("Response status:", error.response?.status);
        console.error("Response headers:", error.response?.headers);
        return false;
    }
};


api.addStudent = async function (id, password, confirm_password) {
    // 將id轉換為數字
    const numericId = Number(id);
    
    let studentBO = {
        id: numericId,
        password: password,
        confirm_password: confirm_password
    };

    console.log("發送註冊學生請求:", studentBO);

    try {
        const response = await this.post('/student/add', studentBO, {
            headers: {
                'Content-Type': 'application/json'
            }
        });

        console.log("註冊學生響應:", response.status);
        return response.status === 201;
    } catch (error) {
        console.error("Adding student failed:", error);
        console.error("Response data:", error.response?.data);
        console.error("Response status:", error.response?.status);
        return false;
    }
};

api.getStudentNameById = async function (id) {
    try {
        const response = await this.get(`/student/getNameById/${id}`);

        if (response.status === 200) {
            return response.data;
        } else {
            console.error('Error fetching student name: ', response);
            return null;
        }
    } catch (error) {
        console.error('Error fetching student name: ', error);
        return null;
    }
};

api.updateStudent = async function (id, oldPassword, newPassword, color, name) {
    try {
        const response = await this.put('/student/update', { id, oldPassword, newPassword, color, name }, {
            headers: {
                'Content-Type': 'application/json'
            }
        });

        if (response.status === 200) {
            return true;
        } else {
            console.error('Error updating student: ', response);
            return false;
        }
    } catch (error) {
        console.error('Error updating student: ', error);
        return false;
    }
};

api.getStudentScoreById = async function (homeworkName, id) {
    console.log(homeworkName, id);
    try {
        const response = await this.post('/student_homework/get_score_by_Id', {
            homeworkName: homeworkName,
            id: id,
            scores: []
        }, {
            headers: {
                'Content-Type': 'application/json',
            }
        });

        if (response.status === 200) {
            return response.data;
        } else {
            console.error('Error fetching student score: ', response);
            return null;
        }
    } catch (error) {
        console.error('Error fetching student score: ', error);
        return null;
    }
};

api.getStudentResultById = async function (homeworkName, id) {
    console.log(homeworkName, id);
    try {
        const response = await this.post('/student_homework/get_result_by_Id', {
            homeworkName: homeworkName,
            id: id,
            scores: []
        }, {
            headers: {
                'Content-Type': 'application/json',
            }
        });


        if (response.status === 200) {
            return response.data;
        } else {
            console.error('Error fetching student score: ', response);
            return null;
        }
    } catch (error) {
        console.error('Error fetching student score: ', error);
        return null;
    }
};

api.getStudentSourceCodeById = async function (homeworkName, id) {
    console.log(homeworkName, id);
    try {
        const response = await this.post('/student_homework/sourceCode', {
            homeworkName: homeworkName,
            id: id,
            scores: []
        }, {
            headers: {
                'Content-Type': 'application/json',
            }
        });

        if (response.status === 200) {
            return response.data;
        } else {
            console.error('Error fetching student score: ', response);
            return null;
        }
    } catch (error) {
        console.error('Error fetching student score: ', error);
        return null;
    }
};


api.executeCode = async function (id, homeworkName, sourceCode, language) {
    try {
        const response = await this.post('/code/execute', {
            id,
            homeworkName,
            sourceCode,
            language
        }, {
            headers: {
                'Content-Type': 'application/json'
            }
        });

        if (response.status === 200) {
            return response.data;
        } else {
            console.error('Error executing code: ', response);
            return null;
        }
    } catch (error) {
        console.error('Error executing code: ', error);
        return null;
    }
};

api.getAverageScoreByHomeworkName = async function (homeworkName) {
    try {
        const response = await this.post('/student_homework/average', {
            homeworkName: homeworkName,
            id: "",
            scores: []
        }, {
            headers: {
                'Content-Type': 'application/json',
            },

        });

        if (response.status === 200) {
            return response.data;
        } else {
            console.error('Error fetching average score: ', response);
            return null;
        }
    } catch (error) {
        console.error('Error fetching average score: ', error);
        return null;
    }
};

api.getHomeworkByHomeworkName = async function (homeworkName) {
    try {
        const response = await this.get(`/homework/${homeworkName}`, {
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Basic ${btoa(process.env.REACT_APP_API_USERNAME + ":" + process.env.REACT_APP_API_PASSWORD)}`
            }
        });

        if (response.status === 200) {
            return response.data;
        } else {
            console.error('Error fetching homework by name: ', response);
            return null;
        }
    } catch (error) {
        console.error('Error fetching homework by name: ', error);
        return null;
    }
};
// 刪除指定作業與其所有關聯資料（測資、PDF 等）
api.deleteHomeworkByTitle = async function (homeworkTitle) {
    try {
        const response = await this.delete(`/homework/deleteByTitle/${encodeURIComponent(homeworkTitle)}`);
        return response.status === 200;
    } catch (error) {
        console.error('刪除作業失敗：', error);
        return false;
    }
};

api.getLeaderBoardHomework = async function (homeworkName) {
    try {        
      const response = await this.get(`/leaderboardhomework/getRank/${homeworkName}`);
      if (response.status === 200) {
        return response.data;
      } else {
        console.error('Error fetching leader board homework: ', response);
        return null;
      }
    } catch (error) {
      console.error('Error fetching leader board homework: ', error);
      return null;
    }
  };

api.getCalendar = async function(){
    try {        
        const response = await this.get(`/calendar/getCalendar`);
        if (response.status === 200) {
          return response.data;
        } else {
          console.error('Error fetching leader board homework: ', response);
          return null;
        }
      } catch (error) {
        console.error('Error fetching leader board homework: ', error);
        return null;
      }
}

api.uploadTestCaseFiles = async function (homeworkName, publicTestCaseFile, hiddenTestCaseFile) {
    let formData = new FormData();

    if (publicTestCaseFile) {
        formData.append('publicTestCaseFile', publicTestCaseFile);
    }

    if (hiddenTestCaseFile) {
        formData.append('hiddenTestCaseFile', hiddenTestCaseFile);
    }

    try {
        const response = await this.post(`/homework/${homeworkName}/uploadTestCases`, formData, {
            headers: {
                'Content-Type': 'multipart/form-data'
            }
        });

        if (response.status === 200) {
            return true;
        } else {
            console.error('Error uploading test case files: ', response);
            return false;
        }
    } catch (error) {
        console.error('Error uploading test case files: ', error);
        return false;
    }

};
//   api.updateTestCase = async function (homeworkName, testCase, index) {
//     try {
//         const response = await this.put(`/homework/${homeworkName}/update/testcase/${index}`, testCase, {
//             headers: {
//                 'Content-Type': 'text/plain'
//             }
//         });

//         return response.status === 200;
//     } catch (error) {
//         console.error("Error updating test case:", error);
//         return false;
//     }
// };

// api.updateTestCaseAnswer = async function (homeworkName, testCaseAnswer, index) {
//     try {
//         const response = await this.put(`/homework/${homeworkName}/update/testcaseanswer/${index}`, testCaseAnswer, {
//             headers: {
//                 'Content-Type': 'text/plain'
//             }
//         });

//         return response.status === 200;
//     } catch (error) {
//         console.error("Error updating test case answer:", error);
//         return false;
//     }
// };

api.addTeacher = async function (id, password, confirm_password, name) {
    let teacherBO = {
        id: id,
        password: password,
        confirm_password: confirm_password,
        name: name
    };

    try {
        const response = await this.post('/teacher/register', teacherBO, {
            headers: {
                'Content-Type': 'application/json'
            }
        });

        return response.status === 201;
    } catch (error) {
        console.error("Adding teacher failed:", error);
        return false;
    }
};

export default api;
