import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/src/components/ui/Card';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from 'recharts';
import { Download, FileX, BrainCircuit, Loader2 } from 'lucide-react';
import { Button } from '@/src/components/ui/Button';
import { useAuthStore } from '@/src/store/authStore';
import { db } from '@/src/lib/firebase';
import { doc, getDoc, query, collection, where, getDocs } from 'firebase/firestore';

const performanceHistory = [
  { term: 'Fall 2024', gpa: 3.2 },
  { term: 'Spring 2025', gpa: 3.5 },
  { term: 'Fall 2025', gpa: 3.4 },
  { term: 'Spring 2026', gpa: 3.7 },
];

export const Analytics: React.FC = () => {
  const authStudentId = useAuthStore(state => state.studentId);
  const [studentData, setStudentData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      if (!authStudentId) return;
      setIsLoading(true);
      try {
        const variations = Array.from(new Set([
          authStudentId,
          authStudentId.trim(),
          authStudentId.toUpperCase(),
          authStudentId.toLowerCase(),
          authStudentId.toUpperCase().replace(/\s+/g, ''),
          `STU${authStudentId.replace(/\D/g, '').padStart(3, '0')}` // robust fallback
        ]));

        let foundData = null;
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
      } catch (err) {
        console.error("Error fetching analytics data", err);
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
           <p className="text-gray-500 mt-2">Loading your analytics...</p>
        </div>
     );
  }

  // If no data is uploaded yet for this student
  if (!studentData) {
     return (
        <div className="p-8 max-w-7xl mx-auto h-[80vh] flex flex-col items-center justify-center text-center">
           <BrainCircuit className="w-16 h-16 text-gray-300 mb-4" />
           <h2 className="text-2xl font-semibold text-gray-900">Awaiting Data</h2>
           <p className="text-gray-500 mt-2 max-w-md">Your counsellor has not uploaded your dataset yet. Please check back later.</p>
        </div>
     );
  }

  const subjectSkills = [
    { subject: 'Sub 1', score: studentData.subject1 || 0 },
    { subject: 'Sub 2', score: studentData.subject2 || 0 },
    { subject: 'Sub 3', score: studentData.subject3 || 0 },
    { subject: 'Sub 4', score: studentData.subject4 || 0 },
    { subject: 'Sub 5', score: studentData.subject5 || 0 },
  ];

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8 flex flex-col h-full min-h-0">
      <div className="flex justify-between items-end flex-shrink-0">
        <div>
          <h2 className="text-2xl font-semibold text-gray-900 tracking-tight">Performance Analytics</h2>
          <p className="text-gray-500 mt-1">Deep dive into your academic journey and trends.</p>
        </div>
        <Button variant="outline" size="sm" className="gap-2">
          <Download className="w-4 h-4" /> Download Report

        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 flex-1 min-h-[400px]">
        <Card className="flex flex-col">
          <CardHeader>
            <CardTitle>Historical GPA Trend</CardTitle>
            <CardDescription>Your performance over time</CardDescription>
          </CardHeader>
          <CardContent className="flex-1 min-h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={performanceHistory} margin={{ top: 20, right: 30, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                <XAxis dataKey="term" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#6B7280' }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#6B7280' }} domain={[2.0, 4.0]} />
                <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                <Line type="monotone" dataKey="gpa" stroke="#111827" strokeWidth={3} dot={{ r: 4, fill: '#111827', strokeWidth: 2, stroke: '#fff' }} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="flex flex-col">
          <CardHeader>
            <CardTitle>Skill Radar (Internal Marks)</CardTitle>
            <CardDescription>Your mastery across different subjects</CardDescription>
          </CardHeader>
          <CardContent className="flex-1 min-h-[300px]">
             <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="75%" data={subjectSkills}>
                <PolarGrid stroke="#E5E7EB" />
                <PolarAngleAxis dataKey="subject" tick={{ fill: '#4B5563', fontSize: 12 }} />
                <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fill: '#9CA3AF', fontSize: 10 }} />
                <Radar name="Score" dataKey="score" stroke="#111827" fill="#111827" fillOpacity={0.1} strokeWidth={2} />
              </RadarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
