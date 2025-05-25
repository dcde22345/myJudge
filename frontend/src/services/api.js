import axios from 'axios';

const api = axios.create({
    baseURL: 'http://localhost:8080',
    headers: {
        'Authorization': `Basic ${btoa(process.env.REACT_APP_API_USERNAME + ":" + process.env.REACT_APP_API_PASSWORD)}`
    }
});

api.authenticateTeacher = async function (id, password) {    try {        const requestData = {             id: id,             password: password,            name: null        };
        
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
        // 詳細記錄請求數據以便調試
        console.log('===== 開始上傳作業 =====');
        
        // 檢查並記錄 formData 的內容
        console.log('FormData 內容檢查:');
        for (let pair of formData.entries()) {
            if (pair[0] === 'homework') {
                console.log('homework JSON:', pair[1]);
                try {
                    const homeworkObj = JSON.parse(pair[1]);
                    console.log('解析後的作業數據:', {
                        homeworkName: homeworkObj.homeworkName,
                        startTime: homeworkObj.startTime,
                        endTime: homeworkObj.endTime,
                        // 其他關鍵字段...
                    });
                } catch (parseError) {
                    console.error('作業 JSON 解析失敗:', parseError);
                }
            } else if (pair[0] === 'pdfFile') {
                console.log('PDF 文件:', pair[1].name, '大小:', pair[1].size, 'bytes', '類型:', pair[1].type);
            } else if (pair[0] === 'publicTestCaseFile' && pair[1].size > 0) {
                console.log('公開測試文件:', pair[1].name, '大小:', pair[1].size, 'bytes');
            } else if (pair[0] === 'hiddenTestCaseFile' && pair[1].size > 0) {
                console.log('隱藏測試文件:', pair[1].name, '大小:', pair[1].size, 'bytes');
            } else {
                console.log(pair[0], ':', pair[1]);
            }
        }
        
        // 發送請求
        console.log('發送請求到: /homework/add');
        const response = await this.post('/homework/add', formData, {
            headers: {
                'Content-Type': 'multipart/form-data'
            },
            // 添加超時設置
            timeout: 30000
        });

        console.log('請求成功，狀態碼:', response.status);
        if (response.status === 201) {
            console.log('===== 作業上傳成功 =====');
            return true;
        } else {
            console.error('錯誤: 請求成功但返回意外狀態碼:', response.status);
            console.error('響應數據:', response.data);
            console.log('===== 作業上傳失敗 =====');
            return false;
        }
    } catch (error) {
        console.error('===== 作業上傳發生錯誤 =====');
        console.error('錯誤訊息:', error.message);
        
        // 詳細記錄錯誤信息
        if (error.response) {
            // 服務器回應了請求但返回了錯誤狀態碼
            console.error('響應狀態:', error.response.status);
            console.error('響應頭部:', error.response.headers);
            console.error('響應數據:', error.response.data);
        } else if (error.request) {
            // 請求已發送但沒有收到響應
            console.error('沒有收到響應，請求詳情:', error.request);
        } else {
            // 設置請求時發生錯誤
            console.error('請求設置錯誤:', error.config);
        }
        
        // 檢查是否為超時錯誤
        if (error.code === 'ECONNABORTED') {
            console.error('請求超時，可能是文件太大或服務器處理時間過長');
        }
        
        // 檢查是否為網絡錯誤
        if (error.message.includes('Network Error')) {
            console.error('網絡錯誤，服務器可能無法訪問或跨域問題');
        }
        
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

api.updateHomeworkName = async function (homeworkName, newName) {
    try {
        const response = await this.put(`/homework/${homeworkName}/update/name`, null, {
            params: {
                newName: newName
            },
            headers: {
                'Content-Type': 'application/json'
            }
        });

        return response.status === 200;
    } catch (error) {
        console.error("Error updating homework name:", error);
        return false;
    }
};

api.updateTeacher = async function (id, oldPassword, newPassword, name) {
    try {
        const response = await this.put('/teacher/update', { id, oldPassword, newPassword, name }, {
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
        const requestData = { 
            id: id, 
            password: password,
            name: null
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

api.updateStudent = async function (id, oldPassword, newPassword, name) {    try {        const response = await this.put('/student/update', { id, oldPassword, newPassword, name }, {            headers: {                'Content-Type': 'application/json'            }        });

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
    console.log(`Requesting score for homework: ${homeworkName}, student ID: ${id}`);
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
            console.log(`Score API response for ${homeworkName}:`, response.data);
            return response.data;
        } else {
            console.error(`Error fetching student score for ${homeworkName}:`, response);
            return null;
        }
    } catch (error) {
        console.error(`Error fetching student score for ${homeworkName}:`, error);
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

api.updatePublicTestCase = async function (homeworkName, testCase, index) {
    try {
        // First delete the current test case through the delete endpoint
        const deleteResponse = await this.delete(`/homework/${homeworkName}/delete/testcase/${index}`);
        
        if (deleteResponse.status !== 200) {
            console.error("Error deleting existing public test case:", deleteResponse);
            return false;
        }
        
        // Then add the new test case
        const response = await this.put(`/homework/${homeworkName}/update/testcase/${index}`, testCase, {
            headers: {
                'Content-Type': 'text/plain'
            }
        });

        return response.status === 200;
    } catch (error) {
        console.error("Error updating public test case:", error);
        return false;
    }
};

api.updateHiddenTestCase = async function (homeworkName, testCase, index) {
    try {
        // First delete the current test case through the delete endpoint
        const deleteResponse = await this.delete(`/homework/${homeworkName}/delete/testcaseanswer/${index}`);
        
        if (deleteResponse.status !== 200) {
            console.error("Error deleting existing hidden test case:", deleteResponse);
            return false;
        }
        
        // Then add the new test case
        const response = await this.put(`/homework/${homeworkName}/update/testcaseanswer/${index}`, testCase, {
            headers: {
                'Content-Type': 'text/plain'
            }
        });

        return response.status === 200;
    } catch (error) {
        console.error("Error updating hidden test case:", error);
        return false;
    }
};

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

api.deleteTestCasesByType = async function (homeworkName, isPublic) {
    const testType = isPublic ? 'public' : 'hidden';
    try {
        console.log(`嘗試刪除 ${homeworkName} 的${testType}測試案例`);
        const response = await this.delete(`/homework/${homeworkName}/testcases/${testType}`);
        
        if (response.status === 200) {
            console.log(`${testType}測試案例刪除成功`);
            return true;
        } else {
            console.error(`刪除${testType}測試案例失敗: `, response.status);
            return false;
        }
    } catch (error) {
        console.error(`刪除${testType}測試案例錯誤: `, error);
        return false;
    }
};

api.getMaterialData = async function () {
    try {
        const response = await this.get('/homework/material/all', {
            headers: {
                'Content-Type': 'application/json'
            }
        });

        if (response.status === 200) {
            // Map response data to expected format if necessary
            return response.data.map(item => ({
                title: item.homeworkName || item.title, // Map homeworkName to title
                startDate: item.startTime || item.startDate,
                dueDate: item.endTime || item.dueDate,
                // Preserve other properties
                ...item
            }));
        } else {
            console.error('Error fetching material data: ', response);
            return null;
        }
    } catch (error) {
        console.error('Error fetching material data: ', error);
        return null;
    }
};

api.uploadMaterial = async function (materialData, pdfFile) {
    try {
        const formData = new FormData();
        
        // Create material JSON data
        const materialObj = {
            homeworkName: materialData.title || materialData.homeworkName,
            startTime: materialData.startDate || materialData.startTime,
            endTime: materialData.dueDate || materialData.endTime,
            average: materialData.average || 0
        };
        
        formData.append('material', JSON.stringify(materialObj));
        formData.append('pdfFile', pdfFile);
        
        console.log('Uploading material:', materialObj);
        
        const response = await this.post('/homework/material/add', formData, {
            headers: {
                'Content-Type': 'multipart/form-data'
            },
            timeout: 30000
        });
        
        if (response.status === 201) {
            console.log('Material upload successful');
            return true;
        } else {
            console.error('Error uploading material:', response);
            return false;
        }
    } catch (error) {
        console.error('Error uploading material:', error);
        return false;
    }
};

export default api;
