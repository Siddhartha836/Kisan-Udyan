import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';

import Sidebar from './components/Sidebar';
import Header from './components/Header';

import AuthView from './components/views/AuthView';
import ProfileView from './components/views/ProfileView';
import DashboardView from './components/views/DashboardView';
import FarmerDashboardView from './components/views/FarmerDashboardView';
import FarmerProfileView from './components/views/FarmerProfileView';
import SkillAssessmentView from './components/views/SkillAssessmentView';
import TrainingSystemView from './components/views/TrainingSystemView';
import RecommendationEngineView from './components/views/RecommendationEngineView';
import OutcomePredictorView from './components/views/OutcomePredictorView';
import LongitudinalTrackerView from './components/views/LongitudinalTrackerView';
import PolicySimulatorView from './components/views/PolicySimulatorView';
import AnalyticsMasterView from './components/views/AnalyticsMasterView';
import OutcomeSubmissionView from './components/views/OutcomeSubmissionView';
import DatasetImportView from './components/views/DatasetImportView';
import LocationIntelligenceView from './components/views/LocationIntelligenceView';
import KisanChatbotView from './components/views/KisanChatbotView';
import SuperAdminConsoleView from './components/views/SuperAdminConsoleView';
import FloatingChatbotWidget from './components/FloatingChatbotWidget';

function MainLayout() {
  const { user } = useAuth();
  const isFarmer = user?.role === 'FARMER';
  const [activeTab, setActiveTab] = useState(isFarmer ? 'farmer-dashboard' : 'dashboard');
  const [search, setSearch] = useState('');
  const [stateFilter, setStateFilter] = useState('');

  useEffect(() => {
    if (isFarmer) {
      const adminTabs = ['dashboard', 'farmers', 'analytics-master', 'simulator', 'prediction', 'longitudinal', 'import', 'locations'];
      if (adminTabs.includes(activeTab)) {
        setActiveTab('farmer-dashboard');
      }
    }
  }, [isFarmer, activeTab]);

  const renderActiveView = () => {
    switch (activeTab) {
      case 'superadmin-console':
        return (
          <ProtectedRoute allowedRoles={['SUPER_ADMIN']}>
            <SuperAdminConsoleView stateFilter={stateFilter} onSetStateFilter={setStateFilter} />
          </ProtectedRoute>
        );
      case 'dashboard':
        return isFarmer ? (
          <FarmerDashboardView onNavigate={setActiveTab} />
        ) : (
          <DashboardView stateFilter={stateFilter} onNavigate={setActiveTab} />
        );
      case 'farmer-dashboard':
        return <FarmerDashboardView onNavigate={setActiveTab} />;
      case 'chatbot':
        return <KisanChatbotView />;
      case 'farmers':
        return (
          <ProtectedRoute allowedRoles={['SUPER_ADMIN', 'STATE_ADMIN', 'DISTRICT_ADMIN', 'PROVIDER']}>
            <FarmerProfileView search={search} stateFilter={stateFilter} />
          </ProtectedRoute>
        );
      case 'analytics-master':
        return (
          <ProtectedRoute allowedRoles={['SUPER_ADMIN', 'STATE_ADMIN', 'DISTRICT_ADMIN', 'PROVIDER']}>
            <AnalyticsMasterView />
          </ProtectedRoute>
        );
      case 'outcome-submission':
        return <OutcomeSubmissionView />;
      case 'simulator':
        return (
          <ProtectedRoute allowedRoles={['SUPER_ADMIN', 'STATE_ADMIN', 'DISTRICT_ADMIN']}>
            <PolicySimulatorView />
          </ProtectedRoute>
        );
      case 'skills-assessment':
        return <SkillAssessmentView />;
      case 'training-system':
        return <TrainingSystemView />;
      case 'recommendations-ai':
        return <RecommendationEngineView />;
      case 'prediction':
        return (
          <ProtectedRoute allowedRoles={['SUPER_ADMIN', 'STATE_ADMIN', 'DISTRICT_ADMIN', 'PROVIDER']}>
            <OutcomePredictorView />
          </ProtectedRoute>
        );
      case 'longitudinal':
        return (
          <ProtectedRoute allowedRoles={['SUPER_ADMIN', 'STATE_ADMIN', 'DISTRICT_ADMIN', 'PROVIDER']}>
            <LongitudinalTrackerView />
          </ProtectedRoute>
        );
      case 'import':
        return (
          <ProtectedRoute allowedRoles={['SUPER_ADMIN', 'STATE_ADMIN', 'DISTRICT_ADMIN']}>
            <DatasetImportView onImportSuccess={() => setActiveTab('farmers')} />
          </ProtectedRoute>
        );
      case 'locations':
        return (
          <ProtectedRoute allowedRoles={['SUPER_ADMIN', 'STATE_ADMIN', 'DISTRICT_ADMIN', 'PROVIDER']}>
            <LocationIntelligenceView />
          </ProtectedRoute>
        );
      case 'profile':
        return <ProfileView />;
      default:
        return isFarmer ? (
          <FarmerDashboardView onNavigate={setActiveTab} />
        ) : (
          <DashboardView stateFilter={stateFilter} onNavigate={setActiveTab} />
        );
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex text-slate-800 antialiased font-sans">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
      <div className="flex-1 ml-64 flex flex-col min-w-0 min-h-screen">
        <Header
          search={search}
          setSearch={setSearch}
          stateFilter={stateFilter}
          setStateFilter={setStateFilter}
          onOpenProfile={() => setActiveTab('profile')}
          onNavigate={setActiveTab}
        />
        <main className="flex-1 p-6 overflow-y-auto">
          {renderActiveView()}
        </main>
      </div>
      <FloatingChatbotWidget onOpenFullChat={() => setActiveTab('chatbot')} />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<AuthView />} />
          <Route
            path="/*"
            element={
              <ProtectedRoute>
                <MainLayout />
              </ProtectedRoute>
            }
          />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
