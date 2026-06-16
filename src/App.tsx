import { useEffect } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { GoogleOAuthProvider } from '@react-oauth/google';
import { Landing } from './pages/Landing';
import { Login } from './pages/Login';
import { StudentLayout } from './layouts/StudentLayout';
import { StudentDashboard } from './pages/student/Dashboard';
import { AICounsellor } from './pages/student/AICounsellor';
import { StudyPlan } from './pages/student/StudyPlan';
import { Analytics } from './pages/student/Analytics';
import { Resources } from './pages/student/Resources';
import { Scholarships } from './pages/student/Scholarships';
import { Notifications } from './pages/student/Notifications';
import { Settings } from './pages/student/Settings';
import { CounsellorLayout } from './layouts/CounsellorLayout';
import { CounsellorDashboard } from './pages/counsellor/Dashboard';
import { Students as CounsellorStudents } from './pages/counsellor/Students';
import { HighRiskCases } from './pages/counsellor/HighRiskCases';
import { Sessions } from './pages/counsellor/Sessions';
import { Analytics as CounsellorAnalytics } from './pages/counsellor/Analytics';
import { StudentsData } from './pages/counsellor/StudentsData';
import { Notifications as CounsellorNotifications } from './pages/counsellor/Notifications';
import { Settings as CounsellorSettings } from './pages/counsellor/Settings';
import { MLPredictor } from './pages/counsellor/MLPredictor';
import { ClassSelection } from './pages/counsellor/ClassSelection';
import { useAuthStore } from './store/authStore';

import { useThemeStore } from './store/themeStore';

export default function App() {
  const setupFirebase = useAuthStore(state => state.setupFirebase);
  const theme = useThemeStore(state => state.theme);

  useEffect(() => {
    setupFirebase();
  }, [setupFirebase]);

  useEffect(() => {
    const root = window.document.documentElement;
    root.classList.remove('light', 'dark');

    if (theme === 'system') {
      const systemTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
      root.classList.add(systemTheme);
      
      const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
      const handleChange = (e: MediaQueryListEvent) => {
        root.classList.remove('light', 'dark');
        root.classList.add(e.matches ? 'dark' : 'light');
      };
      mediaQuery.addEventListener('change', handleChange);
      return () => mediaQuery.removeEventListener('change', handleChange);
    } else {
      root.classList.add(theme);
    }
  }, [theme]);

  return (
    <GoogleOAuthProvider clientId="644519773626-s97a7q6hhhlvpq4hkl1517emb1ec5nd3.apps.googleusercontent.com">
      <BrowserRouter>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        
        {/* Student Routes */}
        <Route path="/student" element={<StudentLayout />}>
          <Route index element={<StudentDashboard />} />
          <Route path="counsellor" element={<AICounsellor />} />
          <Route path="plan" element={<StudyPlan />} />
          <Route path="analytics" element={<Analytics />} />
          <Route path="resources" element={<Resources />} />
          <Route path="scholarships" element={<Scholarships />} />
          <Route path="notifications" element={<Notifications />} />
          <Route path="settings" element={<Settings />} />
          <Route path="*" element={<div className="p-8">Module under construction</div>} />
        </Route>

        <Route path="/counsellor/select-class" element={<ClassSelection />} />

        {/* Counsellor Routes */}
        <Route path="/counsellor" element={<CounsellorLayout />}>
          <Route index element={<CounsellorDashboard />} />
          <Route path="students" element={<CounsellorStudents />} />
          <Route path="high-risk" element={<HighRiskCases />} />
          <Route path="predictor" element={<MLPredictor />} />
          <Route path="sessions" element={<Sessions />} />
          <Route path="analytics" element={<CounsellorAnalytics />} />
          <Route path="students-data" element={<StudentsData />} />
          <Route path="notifications" element={<CounsellorNotifications />} />
          <Route path="settings" element={<CounsellorSettings />} />
          <Route path="*" element={<div className="p-8">Module under construction</div>} />
        </Route>
      </Routes>
      </BrowserRouter>
    </GoogleOAuthProvider>
  );
}
