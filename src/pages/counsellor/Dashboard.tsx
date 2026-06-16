import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/src/components/ui/Card';
import { Badge } from '@/src/components/ui/Badge';
import { Button } from '@/src/components/ui/Button';
import { Search, MoreVertical, Calendar, MessageSquare, AlertTriangle } from 'lucide-react';
import { motion } from 'motion/react';
import { cn } from '@/src/lib/utils';
import { useStudentStore } from '@/src/store/studentStore';
import { useAuthStore } from '@/src/store/authStore';

export const CounsellorDashboard: React.FC = () => {
  const students = useStudentStore(state => state.students);
  const fetchStudents = useStudentStore(state => state.fetchStudents);
  const counsellorClass = useAuthStore(state => state.counsellorClass);

  React.useEffect(() => {
    if (counsellorClass) {
      fetchStudents();
    }
  }, [fetchStudents, counsellorClass]);
  
  const highRiskCount = students.filter(s => s.risk === 'high-risk').length;
  const atRiskCount = students.filter(s => s.risk === 'at-risk').length;
  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-semibold text-gray-900 dark:text-slate-50 tracking-tight">Institution Overview</h2>
        <p className="text-gray-500 dark:text-slate-400 mt-1">Real-time student risk analysis and intervention tracking.</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Students', value: students.length.toString(), trend: 'Active users' },
          { label: 'High Risk Cases', value: highRiskCount.toString(), trend: 'Needs action', alert: highRiskCount > 0 },
          { label: 'At Risk Cases', value: atRiskCount.toString(), trend: 'Monitor closely' },
          { label: 'Sessions Today', value: '6', trend: 'Schedule full' },
        ].map((stat, i) => (
          <motion.div 
            key={stat.label}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
          >
            <Card className="h-full border border-gray-100/50 dark:border-slate-800 shadow-sm relative overflow-hidden">
              {stat.alert && <div className="absolute top-0 left-0 w-full h-1 bg-red-500" />}
              <CardContent className="p-5">
                <p className="text-xs font-bold text-gray-500 dark:text-slate-400 uppercase tracking-wider mb-1">{stat.label}</p>
                <div className="flex items-baseline gap-2 mt-2">
                  <h3 className="text-2xl font-bold dark:text-slate-50">{stat.value}</h3>
                  <span className="text-[10px] font-bold text-gray-600 dark:text-gray-300 bg-gray-100 dark:bg-slate-800 px-1.5 py-0.5 rounded-full">{stat.trend}</span>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>
      
      {/* AI Insights Banner */}
      <Card className="bg-blue-50 dark:bg-blue-900/20 border-blue-100 dark:border-blue-900 overflow-hidden relative">
        <div className="absolute right-0 top-0 h-full w-1/3 bg-gradient-to-l from-blue-100 dark:from-blue-900/50 to-transparent pointer-events-none" />
        <CardContent className="p-5 flex items-center justify-between relative z-10">
           <div className="flex items-start gap-4">
              <div className="bg-blue-100 dark:bg-blue-900/40 p-2 rounded-lg shrink-0 mt-1">
                 <AlertTriangle className="w-5 h-5 text-blue-700 dark:text-blue-400" />
              </div>
              <div>
                 <h4 className="font-semibold text-blue-900 dark:text-blue-100">AI Cluster Warning</h4>
                 <p className="text-sm text-blue-800/80 dark:text-blue-200/80 mt-1 max-w-2xl">
                    Our model detects a 15% increase in stress markers among standard year 2 Engineering students following the mid-term schedules. Mass intervention recommended.
                 </p>
              </div>
           </div>
           <Button variant="outline" className="bg-white dark:bg-slate-800 border-blue-200 dark:border-blue-800 text-blue-900 dark:text-blue-300 shrink-0 shadow-sm">View Analysis</Button>
        </CardContent>
      </Card>

      {/* Main Table */}
      <Card className="shadow-sm border-gray-100/50 dark:border-slate-800">
        <CardHeader className="flex flex-row items-center justify-between border-b border-gray-100 dark:border-slate-800 pb-4">
          <div>
            <CardTitle>Priority Student List</CardTitle>
            <CardDescription className="mt-1">Ranked by dropout risk probability</CardDescription>
          </div>
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-slate-500" />
            <input 
              type="text" 
              placeholder="Search students..." 
              className="pl-9 pr-4 py-1.5 bg-transparent border border-gray-200 dark:border-slate-700 dark:text-slate-100 rounded-lg text-sm outline-none focus:border-gray-400 dark:focus:border-slate-500 focus:ring-1 focus:ring-gray-400 dark:focus:ring-slate-500 transition-all w-64"
            />
          </div>
        </CardHeader>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 dark:bg-slate-800/50 text-[10px] uppercase tracking-wider text-gray-400 dark:text-slate-500 font-bold">
                <th className="px-6 py-3 border-b border-gray-100 dark:border-slate-800">Student Name</th>
                <th className="px-6 py-3 border-b border-gray-100 dark:border-slate-800">Risk Level</th>
                <th className="px-6 py-3 border-b border-gray-100 dark:border-slate-800">Stress Score</th>
                <th className="px-6 py-3 border-b border-gray-100 dark:border-slate-800">Attendance</th>
                <th className="px-6 py-3 border-b border-gray-100 dark:border-slate-800">Academic Trend</th>
                <th className="px-6 py-3 border-b border-gray-100 dark:border-slate-800">Last Interaction</th>
                <th className="px-6 py-3 border-b border-gray-100 dark:border-slate-800 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-slate-800">
              {students.slice(0, 10).map((student) => (
                <tr key={student.id} className="hover:bg-gray-50/50 dark:hover:bg-slate-800/50 transition-colors">
                  <td className="px-6 py-4 font-medium text-gray-900 dark:text-slate-200">{student.name}</td>
                  <td className="px-6 py-4">
                    <Badge variant={
                      student.risk === 'high-risk' ? 'danger' : 
                      student.risk === 'at-risk' ? 'warning' : 'success'
                    }>
                      {student.risk === 'high-risk' ? 'High Risk' : 
                       student.risk === 'at-risk' ? 'At Risk' : 'Safe'}
                    </Badge>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                       <div className="w-16 h-1.5 bg-gray-100 dark:bg-slate-800 rounded-full overflow-hidden">
                          <div 
                             className={cn("h-full rounded-full", student.stress > 80 ? "bg-red-500" : student.stress > 50 ? "bg-amber-500" : "bg-emerald-500")}
                             style={{ width: `${student.stress}%` }}
                          />
                       </div>
                       <span className="text-xs text-gray-500 dark:text-slate-400 font-medium">{student.stress}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-gray-600 dark:text-slate-300">{student.attendance}</td>
                  <td className="px-6 py-4">
                    <span className={cn(
                      "font-medium",
                      student.trend.startsWith('-') ? "text-red-600" : 
                      student.trend.startsWith('+') ? "text-emerald-600" : "text-gray-500 dark:text-slate-400"
                    )}>
                      {student.trend}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-gray-500 dark:text-slate-400 text-xs">{student.lastInteraction}</td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-gray-400 dark:text-slate-500 hover:text-gray-700 dark:hover:text-slate-300">
                        <MessageSquare className="w-4 h-4" />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-gray-400 dark:text-slate-500 hover:text-gray-700 dark:hover:text-slate-300">
                        <Calendar className="w-4 h-4" />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-gray-400 dark:text-slate-500 hover:text-gray-700 dark:hover:text-slate-300">
                        <MoreVertical className="w-4 h-4" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};
