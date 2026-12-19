import React, { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '../../config/firebase';

const AdminRoute = ({ children }) => {
  const [authReady, setAuthReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState(() => auth.currentUser);
  const adminToken = localStorage.getItem('k3_admin_token');

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      setFirebaseUser(user);
      setAuthReady(true);
    });
    return () => unsub();
  }, []);

  if (!authReady) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F1F5F9] text-slate-600 text-xs font-semibold">
        Verifying admin session...
      </div>
    );
  }

  if (!adminToken && !firebaseUser) {
    return <Navigate to="/admin/login" replace />;
  }

  return children;
};

export default AdminRoute;
