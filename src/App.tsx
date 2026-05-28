import { BrowserRouter, Routes, Route } from 'react-router-dom';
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
import { AIInsights } from './pages/counsellor/AIInsights';
import { Notifications as CounsellorNotifications } from './pages/counsellor/Notifications';
import { Settings as CounsellorSettings } from './pages/counsellor/Settings';
import { MLPredictor } from './pages/counsellor/MLPredictor';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />
        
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

        {/* Counsellor Routes */}
        <Route path="/counsellor" element={<CounsellorLayout />}>
          <Route index element={<CounsellorDashboard />} />
          <Route path="students" element={<CounsellorStudents />} />
          <Route path="high-risk" element={<HighRiskCases />} />
          <Route path="predictor" element={<MLPredictor />} />
          <Route path="sessions" element={<Sessions />} />
          <Route path="analytics" element={<CounsellorAnalytics />} />
          <Route path="insights" element={<AIInsights />} />
          <Route path="notifications" element={<CounsellorNotifications />} />
          <Route path="settings" element={<CounsellorSettings />} />
          <Route path="*" element={<div className="p-8">Module under construction</div>} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

