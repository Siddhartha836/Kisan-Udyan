import axios from 'axios';

const API_BASE_URL = 'http://127.0.0.1:8085/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor to attach JWT token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
}, (error) => Promise.reject(error));

// Auth APIs
export const registerUser = (userData) => api.post('/accounts/register/', userData);
export const loginUser = (credentials) => api.post('/accounts/login/', credentials);
export const googleAuthUser = (payload) => api.post('/accounts/google-auth/', payload);
export const sendSMSOTP = (payload) => api.post('/accounts/send-otp/', payload);
export const verifySMSOTP = (payload) => api.post('/accounts/verify-otp/', payload);
export const getDispatchLogs = () => api.get('/accounts/dispatch-logs/');
export const getUserProfile = () => api.get('/accounts/profile/');
export const updateUserProfile = (profileData) => api.put('/accounts/profile/', profileData);
export const changePassword = (passwordData) => api.post('/accounts/change-password/', passwordData);

// Farmer Master & Dataset Integration APIs (Phases 3, 4, 5)
export const getFarmersMaster = (params) => api.get('/farmers-v2/farmers-master/', { params });
export const registerFarmerMaster = (data) => api.post('/farmers-v2/farmers-master/', data);
export const uploadDatasetFile = (formData) => api.post('/farmers-v2/upload-dataset/', formData, {
  headers: { 'Content-Type': 'multipart/form-data' }
});
export const commitImportedDataset = (records) => api.post('/farmers-v2/commit-import/', { records });
export const getLocationAnalytics = () => api.get('/farmers-v2/farmers-master/location_analytics/');
export const getMyFarmerTwin = () => api.get('/farmers-v2/farmers-master/my_twin/');

export const getStates = () => api.get('/farmers-v2/states/');
export const getDistricts = () => api.get('/farmers-v2/districts/');

// Phase 6: Skill Management APIs
export const getSkillsMaster = () => api.get('/skills-v2/skills-master/');
export const takeSkillAssessmentQuiz = (data) => api.post('/skills-v2/assess-quiz/', data);
export const getRegionalSkillGaps = (params) => api.get('/skills-v2/regional-gap/', { params });

// Phase 7: Training System APIs
export const getTrainingCourses = () => api.get('/training-v2/courses/');
export const createCourse = (data) => api.post('/training-v2/courses/', data);
export const getEnrollmentsV2 = () => api.get('/training-v2/enrollments/');
export const enrollFarmerInCourse = (data) => api.post('/training-v2/enrollments/', data);
export const markTraineeAttendance = (data) => api.post('/training-v2/mark-attendance/', data);
export const certifyTrainee = (data) => api.post('/training-v2/certify/', data);

// Phase 8: Recommendation Engine & XAI APIs
export const generateRecommendations = (params) => api.get('/recommendations-v2/generate/', { params });

// Phase 9 & 10: ML Gateway & Model Evaluation Metrics APIs
export const predictFastAPIOutcome = (payload) => api.post('/ml-gateway/predict/', payload);
export const recommendFastAPITraining = (payload) => api.post('/ml-gateway/recommend/', payload);
export const getMLMetrics = () => api.get('/ml-gateway/metrics/');

// Phase 11: Follow-up & Outcome Submission APIs (Functions 51, 52, 53)
export const getOutcomeFollowups = (params) => api.get('/outcomes-v2/followups/', { params });
export const createOutcomeFollowup = (data) => api.post('/outcomes-v2/followups/', data);
export const submitOutcomeForm = (data) => api.post('/outcomes-v2/submit/', data);
export const getIncomeHistory = (farmerId) => api.get('/outcomes-v2/income-history/', { params: { farmer_id: farmerId } });

// Phase 12 & 13: Analytics, ROI & Policy Simulator APIs (Functions 54, 55, 56, 57, 58, 59)
export const getFarmerAnalytics = (farmerId) => api.get('/analytics-v2/farmer-dashboard/', { params: { farmer_id: farmerId } });
export const getDistrictAnalytics = (district) => api.get('/analytics-v2/district-dashboard/', { params: { district } });
export const getStateAnalytics = (state) => api.get('/analytics-v2/state-dashboard/', { params: { state } });
export const getProviderScorecard = () => api.get('/analytics-v2/provider-scorecard/');
export const calculateInterventionROI = (data) => api.post('/analytics-v2/roi-calculator/', data);
export const runWhatIfSimulator = (data) => api.post('/analytics-v2/policy-simulator/', data);

// Function 60: Notifications Alert Engine API
export const getNotifications = () => api.get('/notifications-v2/alerts/');
export const markNotificationRead = (id) => api.post(`/notifications-v2/alerts/${id}/mark_read/`);

// Government AI Chatbot & ML Advisory APIs
export const sendChatMessage = (data) => api.post('/chatbot/chat/', data);
export const recommendCropML = (data) => api.post('/chatbot/recommend-crop-ml/', data);
export const diagnosePest = (data) => api.post('/chatbot/diagnose-pest/', data);
export const calculateFertilizer = (data) => api.post('/chatbot/calculate-fertilizer/', data);
export const getGovernmentSchemes = (params) => api.get('/chatbot/schemes/', { params });
export const checkSchemeEligibility = (data) => api.post('/chatbot/check-eligibility/', data);

// Legacy / Summary APIs
export const getExecutiveSummary = (params) => api.get('/analytics/summary/', { params });
export const getSegmentationAnalytics = (params) => api.get('/analytics/segmentation/', { params });
export const getROIAnalytics = () => api.get('/analytics/roi/');

export const getFarmers = (params) => api.get('/farmers/', { params });
export const getFarmerDigitalTwin = (id) => api.get(`/farmers/${id}/digital_twin/`);
export const getFarmerRecommendations = (id) => api.get(`/farmers/${id}/recommendations/`);
export const predictFarmerOutcome = (id, program_id) => api.post(`/farmers/${id}/predict_outcome/`, { program_id });

// Super Admin Governance & High Functions APIs
export const getAllUsers = (params) => api.get('/accounts/users/', { params });
export const createUserByAdmin = (data) => api.post('/accounts/users/', data);
export const updateUserByAdmin = (id, data) => api.patch(`/accounts/users/${id}/`, data);
export const deleteUserByAdmin = (id) => api.delete(`/accounts/users/${id}/`);
export const toggleUserActive = (id) => api.post(`/accounts/users/${id}/toggle_active/`);
export const resetUserPasswordByAdmin = (id, new_password) => api.post(`/accounts/users/${id}/reset_password/`, { new_password });

export const getPlatformFunctions = () => api.get('/accounts/functions/');
export const createPlatformFunction = (data) => api.post('/accounts/functions/', data);
export const togglePlatformFunction = (id) => api.post(`/accounts/functions/${id}/toggle/`);
export const deletePlatformFunction = (id) => api.delete(`/accounts/functions/${id}/`);

export const getSystemHealth = () => api.get('/accounts/system-health/');
export const broadcastPlatformAlert = (data) => api.post('/accounts/broadcast-alert/', data);

export const deleteFarmer = (id) => api.delete(`/farmers-v2/farmers-master/${id}/`);

export const getPrograms = () => api.get('/programs/');
export const getEnrollments = () => api.get('/enrollments/');
export const getOutcomes = () => api.get('/outcomes/');
export const submitOutcome = (data) => api.post('/outcomes/', data);

export const runPolicySimulator = (data) => api.post('/simulator/run/', data);

export default api;
