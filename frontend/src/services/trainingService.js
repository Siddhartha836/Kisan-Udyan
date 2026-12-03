import api from '../api';

export const trainingService = {
  getCourses: () => api.get('/training-v2/courses/'),
  createCourse: (data) => api.post('/training-v2/courses/', data),
  getEnrollments: () => api.get('/training-v2/enrollments/'),
  enroll: (data) => api.post('/training-v2/enrollments/', data),
  markAttendance: (data) => api.post('/training-v2/mark-attendance/', data),
  certifyTrainee: (data) => api.post('/training-v2/certify/', data),
};

export default trainingService;
