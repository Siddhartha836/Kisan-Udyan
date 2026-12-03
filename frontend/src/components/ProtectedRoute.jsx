import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children, allowedRoles }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-50">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-emerald-600"></div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role) && user.role !== 'SUPER_ADMIN') {
    return (
      <div className="p-8 bg-white rounded-xl border border-red-200 text-center max-w-md mx-auto mt-20">
        <h2 className="font-bold text-lg text-red-600 mb-2">Access Denied (RBAC)</h2>
        <p className="text-xs text-slate-600">
          Your account role (<strong>{user.role}</strong>) does not have authorization to view this module.
        </p>
      </div>
    );
  }

  return children;
}
