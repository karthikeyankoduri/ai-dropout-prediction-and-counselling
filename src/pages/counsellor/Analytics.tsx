import React, { useEffect, useMemo, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/src/components/ui/Card';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { useStudentStore } from '@/src/store/studentStore';
import { useAuthStore } from '@/src/store/authStore';
import { db } from '@/src/lib/firebase';
import { collection, query, where, getDocs } from 'firebase/firestore';

export const Analytics: React.FC = () => {
  const students = useStudentStore(state => state.students);
  const fetchStudents = useStudentStore(state => state.fetchStudents);
  const counsellorClass = useAuthStore(state => state.counsellorClass);
  const [studentYears, setStudentYears] = useState<Record<string, string>>({});

  useEffect(() => {
    if (counsellorClass) {
      fetchStudents();
    }
  }, [fetchStudents, counsellorClass]);

  useEffect(() => {
    const fetchYears = async () => {
      if (!counsellorClass) return;
      try {
        const q = query(collection(db, 'students_data'), where('class_name', '==', counsellorClass));
        const snap = await getDocs(q);
        const years: Record<string, string> = {};
        snap.forEach(doc => {
          const d = doc.data();
          if (d.student_id && d.academic_year) {
            // Normalize ID for robust matching
            const safeId = String(d.student_id).replace(/[^a-zA-Z0-9-]/g, '_');
            years[safeId] = d.academic_year;
            years[d.student_id] = d.academic_year; // keep original just in case
          }
        });
        setStudentYears(years);
      } catch (err) {
        console.error("Failed to fetch student years", err);
      }
    };
    fetchYears();
  }, [counsellorClass]);

  const stressData = useMemo(() => {
    if (students.length === 0) return [];
    
    const yearGroups: Record<string, { totalStress: number, count: number }> = {};
    
    students.forEach(s => {
      // Robust matching: Check if id exists in our years map, fallback to s.year, else 'Unknown'
      let year = 'Unknown';
      if (s.id && studentYears[s.id]) {
        year = studentYears[s.id];
      } else if (s.id && studentYears[String(s.id).replace(/[^a-zA-Z0-9-]/g, '_')]) {
         year = studentYears[String(s.id).replace(/[^a-zA-Z0-9-]/g, '_')];
      } else if (s.year) {
        year = s.year;
      }

      if (!yearGroups[year]) {
        yearGroups[year] = { totalStress: 0, count: 0 };
      }
      yearGroups[year].totalStress += (s.stress || 0);
      yearGroups[year].count += 1;
    });
    
    return Object.keys(yearGroups).sort().map(year => ({
      group: year.toLowerCase().includes('year') ? year : `Year ${year}`,
      stress: Math.round(yearGroups[year].totalStress / yearGroups[year].count)
    }));
  }, [students, studentYears]);

  const retentionData = useMemo(() => {
     if (students.length === 0) return [];
     
     const total = students.length;
     const highRisk = students.filter(s => s.risk === 'high-risk').length;
     const atRisk = students.filter(s => s.risk === 'at-risk').length;
     
     // Current expected retention:
     const currentRetention = total > 0 ? 100 - (highRisk / total * 100) : 100;
     const projectedRetention = total > 0 ? 100 - ((highRisk + (atRisk * 0.5)) / total * 100) : 100;
     
     return [
       { month: 'Sep', rate: 100 },
       { month: 'Oct', rate: Math.round(100 - (100 - currentRetention) * 0.25) },
       { month: 'Nov', rate: Math.round(100 - (100 - currentRetention) * 0.5) },
       { month: 'Dec', rate: Math.round(100 - (100 - currentRetention) * 0.75) },
       { month: 'Jan', rate: Math.round(currentRetention) },
       { month: 'Projected', rate: Math.round(projectedRetention) },
     ];
  }, [students]);

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8 flex flex-col h-full min-h-0">
      <div className="flex justify-between items-end flex-shrink-0">
        <div>
          <h2 className="text-2xl font-semibold text-gray-900 tracking-tight">Cohort Analytics</h2>
          <p className="text-gray-500 mt-1">Aggregate insights on student stress and performance.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 flex-1 min-h-[400px]">
        <Card className="flex flex-col shadow-sm border-gray-100/50">
          <CardHeader>
            <CardTitle>Retention Trajectory</CardTitle>
            <CardDescription>Estimated cohort retention based on current risk levels</CardDescription>
          </CardHeader>
          <CardContent className="flex-1 min-h-[300px]">
            {retentionData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={retentionData} margin={{ top: 20, right: 30, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorRate" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#111827" stopOpacity={0.1}/>
                      <stop offset="95%" stopColor="#111827" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                  <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#6B7280' }} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#6B7280' }} domain={['dataMin - 2', 100]} />
                  <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                  <Area type="monotone" dataKey="rate" stroke="#111827" strokeWidth={3} fillOpacity={1} fill="url(#colorRate)" />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-full text-gray-500">No data available</div>
            )}
          </CardContent>
        </Card>

        <Card className="flex flex-col shadow-sm border-gray-100/50">
          <CardHeader>
            <CardTitle>Average Stress Levels</CardTitle>
            <CardDescription>Aggregate stress score distribution by year group</CardDescription>
          </CardHeader>
          <CardContent className="flex-1 min-h-[300px]">
             {stressData.length > 0 ? (
               <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stressData} layout="vertical" margin={{ top: 20, right: 30, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#E5E7EB" />
                  <XAxis type="number" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#6B7280' }} domain={[0, 100]} />
                  <YAxis dataKey="group" type="category" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#374151' }} width={80} />
                  <Tooltip cursor={{ fill: '#F3F4F6' }} contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                  <Bar dataKey="stress" fill="#111827" radius={[0, 4, 4, 0]} barSize={32} />
                </BarChart>
              </ResponsiveContainer>
             ) : (
               <div className="flex items-center justify-center h-full text-gray-500">No data available</div>
             )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

