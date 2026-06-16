import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/src/components/ui/Card';
import { Badge } from '@/src/components/ui/Badge';
import { Button } from '@/src/components/ui/Button';
import { AlertTriangle, Clock, Activity, MessageSquare, Video, Mail } from 'lucide-react';
import { useStudentStore } from '@/src/store/studentStore';
import { useSessionStore } from '@/src/store/sessionStore';
import { useAuthStore } from '@/src/store/authStore';
import { createMeetLink, sendGmail } from '@/src/lib/googleApi';
import { collection, addDoc } from 'firebase/firestore';
import { db } from '@/src/lib/firebase';

export const HighRiskCases: React.FC = () => {
  const storeStudents = useStudentStore(state => state.students);
  const fetchStudents = useStudentStore(state => state.fetchStudents);
  const counsellorClass = useAuthStore(state => state.counsellorClass);

  React.useEffect(() => {
    if (counsellorClass) {
      fetchStudents();
    }
  }, [fetchStudents, counsellorClass]);
  
  const addSession = useSessionStore(state => state.addSession);
  const googleAccessToken = useAuthStore(state => state.googleAccessToken);

  const [activeAction, setActiveAction] = React.useState<{type: 'meet' | 'gmail', student: any} | null>(null);
  const [isProcessing, setIsProcessing] = React.useState(false);
  const [schedulingStudent, setSchedulingStudent] = React.useState<any | null>(null);
  const [meetDate, setMeetDate] = React.useState('');
  const [meetTime, setMeetTime] = React.useState('');
  const [generatedLinks, setGeneratedLinks] = React.useState<Record<string, string>>({});

  const handleScheduleMeet = (student: any) => {
    setSchedulingStudent(student);
  };

  const confirmSchedule = async () => {
    if (!meetDate || !meetTime) {
      alert("Please select both a date and time.");
      return;
    }
    
    if (!googleAccessToken) {
      alert("Google access token missing. Please sign in again with Google to grant permissions.");
      return;
    }

    setIsProcessing(true);
    try {
      // 1. Create Meet Link (without sending calendar invite)
      const meetLink = await createMeetLink(googleAccessToken, `Counselling Session: ${schedulingStudent.name}`, meetDate, meetTime);
      
      // 2. Send email via Gmail API
      const mockEmail = `${schedulingStudent.name.split(' ').join('.').toLowerCase()}@university.edu`;
      const subject = `Checking in - Support Available`;
      const body = `Hi ${schedulingStudent.name},\n\nI noticed from your recent academic patterns that you might be having a tough time. I wanted to reach out and let you know that I'm here to support you.\n\nWe have a session scheduled on ${meetDate} at ${meetTime}.\nJoin the meeting using this link: <a href="${meetLink}">${meetLink}</a>\n\nBest,\nCounsellor`;
      
      await sendGmail(googleAccessToken, mockEmail, subject, body);

      // Format time to 12-hour AM/PM for better display in Sessions tab
      const [h, m] = meetTime.split(':');
      let hour = parseInt(h, 10);
      const ampm = hour >= 12 ? 'PM' : 'AM';
      hour = hour % 12 || 12;
      const formattedTime = `${hour.toString().padStart(2, '0')}:${m} ${ampm}`;

      // 3. Save session locally
      addSession({
         id: `session-${Date.now()}`,
         student: schedulingStudent.name,
         date: meetDate,
         time: formattedTime,
         end: formattedTime,
         type: 'Intervention',
         virtual: true,
         status: 'Upcoming',
         meetLink: meetLink
      });

      // 4. Send notification to student
      try {
        await addDoc(collection(db, 'notifications'), {
          recipient: schedulingStudent.id,
          title: "Meeting Scheduled",
          message: `Your counsellor has scheduled a meeting on ${meetDate} at ${formattedTime}. Check your email for the Meet link.`,
          type: 'calendar',
          unread: true,
          time: 'Just now'
        });
      } catch (e) {
        console.error("Failed to add notification:", e);
      }

      alert('Session scheduled successfully! Meet link generated and email sent.');
      setSchedulingStudent(null);
    } catch (err: any) {
      console.error(err);
      alert(`Failed to schedule session: ${err.message}`);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleSendGmail = (student: any) => {
    const mockEmail = `${student.name.split(' ').join('.').toLowerCase()}@university.edu`;
    const subject = encodeURIComponent(`Checking in - Support Available`);
    const body = encodeURIComponent(`Hi ${student.name},\n\nI noticed from your recent academic patterns that you might be having a tough time. I wanted to reach out and let you know that I'm here to support you.\n\nPlease let me know when you're free for a quick chat.\n\nBest,\nCounsellor`);
    
    // Fallback to standard mailto link
    window.location.href = `mailto:${mockEmail}?subject=${subject}&body=${body}`;
  };
  
  const generateTriggers = (s: any) => {
    const triggers = [];
    if (parseFloat(s.attendance) < 60) triggers.push(`Low attendance: ${s.attendance}`);
    if (s.gpa < 2.5) triggers.push(`Low GPA: ${s.gpa}`);
    if (s.stress > 70) triggers.push(`High stress level: ${s.stress}`);
    if (triggers.length === 0) triggers.push('Multiple concerning factors identified by AI');
    return triggers;
  };

  const highRiskStudents = storeStudents.filter(s => s.risk === 'high-risk').map(s => ({
        id: s.id,
        name: s.name,
        riskScore: s.riskScore || 90,
        triggers: generateTriggers(s),
        lastAction: s.lastInteraction || 'Needs immediate follow-up',
        financialStatus: s.features?.financialStatus === 1 ? 'Struggling' : 'Stable/Good',
        cgpa: s.gpa,
        attendance: s.attendance,
        stress: s.stress,
        backlogs: s.features?.backlogs || 0
      }));
  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      <div>
        <h2 className="text-2xl font-semibold text-gray-900 tracking-tight">High Risk Cases</h2>
        <p className="text-gray-500 mt-1">Students requiring immediate intervention based on AI predictions.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {highRiskStudents.map((c, i) => (
          <Card key={i} className="border-rose-100/50 shadow-sm overflow-hidden flex flex-col">
            <div className="h-1 w-full bg-rose-500" />
            <CardHeader className="bg-rose-50/30 flex flex-row items-start justify-between">
              <div>
                <CardTitle className="text-lg flex items-center gap-2">
                  {c.name}
                  <Badge variant="danger" className="text-xs">Critial Risk ({c.riskScore}%)</Badge>
                </CardTitle>
                <CardDescription className="mt-1">ID: ST-{c.id}2499</CardDescription>
              </div>
              <div className="w-10 h-10 rounded-full bg-white border border-rose-100 flex items-center justify-center text-rose-500">
                <AlertTriangle className="w-5 h-5" />
              </div>
            </CardHeader>
            <CardContent className="flex-1 p-6 space-y-6">
               <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm bg-gray-50/50 p-4 rounded-xl border border-gray-100/50">
                  <div>
                    <span className="text-gray-500 text-xs font-semibold uppercase tracking-wide block mb-1">Financial</span>
                    <span className="font-medium text-gray-900">{c.financialStatus}</span>
                  </div>
                  <div>
                    <span className="text-gray-500 text-xs font-semibold uppercase tracking-wide block mb-1">CGPA</span>
                    <span className="font-medium text-gray-900">{c.cgpa}</span>
                  </div>
                  <div>
                    <span className="text-gray-500 text-xs font-semibold uppercase tracking-wide block mb-1">Attendance</span>
                    <span className="font-medium text-gray-900">{c.attendance}</span>
                  </div>
                  <div>
                    <span className="text-gray-500 text-xs font-semibold uppercase tracking-wide block mb-1">Stress (0-100)</span>
                    <span className="font-medium text-gray-900">{c.stress}</span>
                  </div>
                  <div>
                    <span className="text-gray-500 text-xs font-semibold uppercase tracking-wide block mb-1">Backlogs</span>
                    <span className="font-medium text-gray-900">{c.backlogs}</span>
                  </div>
               </div>

               <div>
                  <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">AI Detected Triggers</h4>
                  <ul className="space-y-2">
                     {c.triggers.map((trigger, j) => (
                        <li key={j} className="flex items-start gap-2 text-sm text-gray-700">
                           <Activity className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                           {trigger}
                        </li>
                     ))}
                  </ul>
               </div>

               <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
                 <div className="flex items-center gap-2 mb-1">
                   <Clock className="w-4 h-4 text-gray-400" />
                   <span className="text-xs font-semibold text-gray-600">Status</span>
                 </div>
                 <p className="text-sm font-medium text-gray-900">{c.lastAction}</p>
               </div>

               <div className="pt-2 flex gap-3">
                  <Button 
                     className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white gap-2"
                     onClick={() => handleScheduleMeet(c)}
                     disabled={isProcessing}
                  >
                     <Video className="w-4 h-4" /> {isProcessing ? 'Connecting...' : 'Schedule Meet'}
                  </Button>
                  <Button 
                     variant="outline" 
                     className="px-4 hover:bg-rose-50 hover:text-rose-600 hover:border-rose-200"
                     onClick={() => handleSendGmail(c)}
                     title="Send Email via Gmail"
                     disabled={isProcessing}
                  >
                     <Mail className="w-4 h-4" />
                  </Button>
               </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {schedulingStudent && (
        <div className="fixed inset-0 bg-gray-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <Card className="w-full max-w-md shadow-xl border-0 animate-in fade-in zoom-in-95 duration-200">
            <CardHeader className="bg-white border-b border-gray-100 rounded-t-xl pb-4">
              <CardTitle className="text-xl">Schedule Meeting</CardTitle>
              <CardDescription>Select date and time for {schedulingStudent.name}</CardDescription>
            </CardHeader>
            <CardContent className="p-6 bg-white rounded-b-xl space-y-6">
              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700">Date</label>
                  <input 
                    type="date" 
                    value={meetDate}
                    onChange={(e) => setMeetDate(e.target.value)}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-600 focus:border-indigo-600 outline-none transition-all"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700">Time</label>
                  <input 
                    type="time" 
                    value={meetTime}
                    onChange={(e) => setMeetTime(e.target.value)}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-600 focus:border-indigo-600 outline-none transition-all"
                  />
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <Button 
                  variant="outline" 
                  className="flex-1"
                  onClick={() => setSchedulingStudent(null)}
                >
                  Cancel
                </Button>
                <Button 
                  className="flex-1 bg-indigo-600 hover:bg-indigo-700"
                  onClick={confirmSchedule}
                  disabled={isProcessing}
                >
                  {isProcessing ? 'Connecting...' : 'Confirm'}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
};
