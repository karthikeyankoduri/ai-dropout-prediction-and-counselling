import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/src/components/ui/Card';
import { Badge } from '@/src/components/ui/Badge';
import { Button } from '@/src/components/ui/Button';
import { BrainCircuit, Calendar, ChevronRight, FileX, Loader2 } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { motion } from 'motion/react';
import { cn } from '@/src/lib/utils';
import { useStudyStore } from '@/src/store/studyStore';
import { useAuthStore } from '@/src/store/authStore';
import { db } from '@/src/lib/firebase';
import { doc, getDoc, collection, query, where, getDocs } from 'firebase/firestore';

const performanceData = [
  { week: 'W1', score: 85 },
  { week: 'W2', score: 82 },
  { week: 'W3', score: 88 },
  { week: 'W4', score: 85 },
  { week: 'W5', score: 90 },
  { week: 'W6', score: 92 },
];

export const StudentDashboard: React.FC = () => {
  const schedule = useStudyStore(state => state.schedule);
  const fetchTasks = useStudyStore(state => state.fetchTasks);
  const authStudentId = useAuthStore(state => state.studentId);
  
  const [studentData, setStudentData] = useState<any>(null);
  const [mlData, setMlData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  useEffect(() => {
    const fetchData = async () => {
      if (!authStudentId) return;
      setIsLoading(true);
      try {
        // Fetch raw student data with robust ID matching across the actual 'student_id' field
        const variations = Array.from(new Set([
          authStudentId,
          authStudentId.trim(),
          authStudentId.toUpperCase(),
          authStudentId.toLowerCase(),
          authStudentId.toUpperCase().replace(/\s+/g, ''),
          `STU${authStudentId.replace(/\D/g, '').padStart(3, '0')}` // robust fallback
        ]));

        let foundData = null;
        // Chunk variations just in case, though it's typically < 10
        const chunkArray = (arr: any[], size: number) => arr.length ? [arr.slice(0, size), ...chunkArray(arr.slice(size), size)] : [];
        const chunks = chunkArray(variations, 30);
        
        for (const chunk of chunks) {
          const dataQuery = query(collection(db, 'students_data'), where('student_id', 'in', chunk));
          const dataSnap = await getDocs(dataQuery);
          if (!dataSnap.empty) {
            foundData = dataSnap.docs[0].data();
            break;
          }
        }
        setStudentData(foundData);

        // Fetch ML Risk data (from 'students' collection)
        // Since ml data might use a different id field (id vs studentId), we fetch all and match client-side
        // to bypass Firestore's case-sensitive limitations.
        const mlQuery = query(collection(db, 'students'));
        const mlSnap = await getDocs(mlQuery);
        let foundMl = null;
        mlSnap.forEach(doc => {
          const d = doc.data();
          const normalizeId = (id: string | null | undefined) => String(id || '').toLowerCase().replace(/[^a-z0-9]/g, '');
          const normalizedAuthId = normalizeId(authStudentId);
          if (normalizeId(d.id) === normalizedAuthId || normalizeId(d.studentId) === normalizedAuthId) {
            foundMl = d;
          }
        });
        setMlData(foundMl);
      } catch (err) {
        console.error("Error fetching student dashboard data", err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, [authStudentId]);

  if (isLoading) {
     return (
        <div className="p-8 max-w-7xl mx-auto h-[80vh] flex flex-col items-center justify-center text-center">
           <Loader2 className="w-12 h-12 text-indigo-500 animate-spin mb-4" />
           <p className="text-gray-500 mt-2">Loading your dashboard...</p>
        </div>
     );
  }

  // If no data is uploaded yet for this student
  if (!studentData) {
     return (
        <div className="p-8 max-w-7xl mx-auto h-[80vh] flex flex-col items-center justify-center text-center">
           <BrainCircuit className="w-16 h-16 text-gray-300 dark:text-slate-700 mb-4" />
           <h2 className="text-2xl font-semibold text-gray-900 dark:text-slate-50">Awaiting Data</h2>
           <p className="text-gray-500 dark:text-slate-400 mt-2 max-w-md">Your counsellor has not uploaded your dataset yet. Please check back later.</p>
        </div>
     );
  }

  const subjectData = [
    { subject: 'Sub 1', marks: studentData.subject1 || 0 },
    { subject: 'Sub 2', marks: studentData.subject2 || 0 },
    { subject: 'Sub 3', marks: studentData.subject3 || 0 },
    { subject: 'Sub 4', marks: studentData.subject4 || 0 },
    { subject: 'Sub 5', marks: studentData.subject5 || 0 },
  ];

  const studentName = studentData.name || authStudentId;
  const cgpa = studentData.cgpa || 0;
  const classYear = `${studentData.class_name || 'N/A'} / ${studentData.academic_year || 'N/A'}`;
  const assignments = studentData.assignments_submitted || 0;
  
  // Get risk info if ML data exists
  const riskStatus = mlData?.risk || 'safe';
  const riskScore = mlData?.riskScore || 0;
  
  const getRiskColor = (risk: string) => {
     if (risk === 'high-risk') return 'text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-900/30 border-rose-200 dark:border-rose-800';
     if (risk === 'at-risk') return 'text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/30 border-amber-200 dark:border-amber-800';
     return 'text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-900/30 border-emerald-200 dark:border-emerald-800';
  };

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      {/* Welcome Section */}
      <motion.div 
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col md:flex-row gap-6 justify-between items-start md:items-center"
      >
        <div>
          <h2 className="text-2xl font-semibold text-gray-900 dark:text-slate-50 tracking-tight">Welcome back, {studentName}.</h2>
          <p className="text-gray-500 dark:text-slate-400 mt-1">Here's your academic overview for this week.</p>
        </div>
        <div className={cn("flex items-center gap-3 px-4 py-2 rounded-2xl border shadow-sm", getRiskColor(riskStatus).replace('text-', 'bg-white dark:bg-slate-900 text-'))}>
          <div className="flex flex-col">
            <span className="text-xs font-medium uppercase tracking-wider opacity-70">AI Risk Status</span>
            <span className={cn("text-sm font-semibold capitalize", getRiskColor(riskStatus).split(' ')[0])}>
               {riskStatus.replace('-', ' ')}
            </span>
          </div>
          <div className="h-8 w-[1px] bg-current opacity-20 mx-2" />
          <Badge variant={riskStatus === 'high-risk' ? 'danger' : riskStatus === 'at-risk' ? 'warning' : 'success'} className="px-3 py-1 rounded-full text-xs">
             Score: {riskScore}%
          </Badge>
        </div>
      </motion.div>

      {/* KPIS */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          { label: 'Class/Year', value: classYear, trend: 'Enrolled', isPositive: true },
          { label: 'Current CGPA', value: cgpa.toString(), sub: '/ 10', trend: 'Based on records', isPositive: true },
          { label: 'Assignments', value: assignments.toString(), trend: 'Submitted', isPositive: true },
          { label: 'Motivation', value: mlData ? 'Tracked by AI' : 'Pending Scan', trend: mlData ? 'Analyzed' : 'N/A', isPositive: !!mlData },
        ].map((stat, i) => (
          <motion.div 
            key={stat.label}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
          >
            <Card className="h-full border border-gray-100/50 dark:border-slate-800 shadow-sm">
              <CardContent className="p-5 flex flex-col justify-between h-full">
                <p className="text-xs font-bold text-gray-500 dark:text-slate-400 uppercase tracking-wider mb-1">{stat.label}</p>
                <div className="mt-3 flex items-center justify-between">
                  <div className="flex items-baseline gap-2">
                    <h3 className="text-2xl font-bold dark:text-slate-50">{stat.value}</h3>
                    {stat.sub && <span className="text-xs font-medium text-gray-500 dark:text-slate-400">{stat.sub}</span>}
                  </div>
                  <span className={cn(
                    "text-[10px] font-bold px-1.5 py-0.5 rounded-full",
                    stat.isPositive ? "text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-900/30" : "text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/30"
                  )}>
                    {stat.trend}
                  </span>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Charts */}
        <Card className="col-span-1 lg:col-span-2 shadow-sm border-gray-100/50">
          <CardHeader className="pb-2">
            <CardTitle>Academic Performance</CardTitle>
            <CardDescription>Your weekly performance trend</CardDescription>
          </CardHeader>
          <CardContent className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={performanceData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#111827" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#111827" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                <XAxis dataKey="week" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#6B7280' }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#6B7280' }} />
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  cursor={{ stroke: '#9CA3AF', strokeWidth: 1, strokeDasharray: '4 4' }}
                />
                <Area type="monotone" dataKey="score" stroke="#111827" strokeWidth={2} fillOpacity={1} fill="url(#colorScore)" />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* AI Action Card */}
        <Card className={cn("text-white shadow-md border-none relative overflow-hidden group", 
           riskStatus === 'high-risk' ? 'bg-rose-900' : riskStatus === 'at-risk' ? 'bg-amber-700' : 'bg-gray-900'
        )}>
          <div className="absolute top-0 right-0 p-32 bg-gradient-to-br from-white/10 to-transparent rounded-full blur-2xl -translate-y-12 translate-x-12" />
          <CardHeader className="pb-4 relative z-10">
            <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center mb-4">
              <BrainCircuit className="w-5 h-5 text-white" />
            </div>
            <CardTitle className="text-white text-lg font-medium">Hello, {studentName.split(' ')[0]}.</CardTitle>
            <CardDescription className="text-white/80">
              {riskStatus === 'high-risk' 
                 ? "Our AI indicates you might be facing severe academic challenges. We highly recommend booking an emergency session with your counsellor." 
                 : riskStatus === 'at-risk' 
                 ? "I noticed your scores are slightly dropping. Want to discuss some study strategies with your counsellor?"
                 : "Your academic standing is excellent. Keep up the good work!"}
            </CardDescription>
          </CardHeader>
          <CardContent className="relative z-10 flex flex-col gap-3">
            <Button variant="soft" className="w-full justify-between bg-white/20 hover:bg-white/30 text-white border-none py-6">
              {riskStatus === 'high-risk' ? 'Book Emergency Session' : 'Start AI Chat'}
              <ChevronRight className="w-4 h-4 opacity-50" />
            </Button>
            <div className="text-xs text-white/60 font-medium">Last session: 2 days ago</div>
          </CardContent>
        </Card>
      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="shadow-sm border-gray-100/50">
          <CardHeader>
            <CardTitle>Subject Mastery (Internal Marks)</CardTitle>
          </CardHeader>
          <CardContent className="h-[250px]">
             <ResponsiveContainer width="100%" height="100%">
              <BarChart data={subjectData} layout="vertical" margin={{ top: 0, right: 30, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#E5E7EB" />
                <XAxis type="number" hide />
                <YAxis dataKey="subject" type="category" axisLine={false} tickLine={false} tick={{ fontSize: 13, fill: '#374151' }} width={80} />
                <Tooltip cursor={{ fill: '#F3F4F6' }} contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 2px 4px rgb(0 0 0 / 0.05)' }} />
                <Bar dataKey="marks" fill="#111827" radius={[0, 4, 4, 0]} barSize={24} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="shadow-sm border-gray-100/50 dark:border-slate-800">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle>Upcoming Tasks</CardTitle>
            <Button variant="ghost" size="icon"><Calendar className="w-4 h-4 text-gray-500 dark:text-slate-400" /></Button>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {schedule.length > 0 ? schedule.slice(0, 3).map((task) => (
                <div key={task.id} className="flex items-center justify-between p-3 rounded-xl hover:bg-gray-50 dark:hover:bg-slate-800/50 transition-colors border border-transparent hover:border-gray-100 dark:hover:border-slate-800">
                  <div className="flex flex-col gap-1">
                    <span className="text-sm font-medium text-gray-900 dark:text-slate-200">{task.title}</span>
                    <span className="text-xs text-gray-500 dark:text-slate-400">{task.time}</span>
                  </div>
                  <Badge variant={!task.completed ? 'warning' : 'success'} className="hidden sm:inline-flex">{task.type}</Badge>
                </div>
              )) : (
                <div className="text-sm text-gray-500 dark:text-slate-400 p-3 text-center">No upcoming tasks.</div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
