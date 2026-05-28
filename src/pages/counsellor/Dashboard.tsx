import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/src/components/ui/Card';
import { Badge } from '@/src/components/ui/Badge';
import { Button } from '@/src/components/ui/Button';
import { Search, MoreVertical, Calendar, MessageSquare, AlertTriangle } from 'lucide-react';
import { motion } from 'motion/react';
import { cn } from '@/src/lib/utils';

const mockStudents = [
  { id: '1', name: 'Alex Jensen', risk: 'high-risk', stress: 85, attendance: '72%', trend: '-1.2', lastInteraction: '2 days ago' },
  { id: '2', name: 'Maria Garcia', risk: 'at-risk', stress: 60, attendance: '85%', trend: 'Stable', lastInteraction: '1 week ago' },
  { id: '3', name: 'James Wilson', risk: 'safe', stress: 30, attendance: '95%', trend: '+0.5', lastInteraction: '2 weeks ago' },
  { id: '4', name: 'Sophie Taylor', risk: 'high-risk', stress: 92, attendance: '65%', trend: '-2.4', lastInteraction: 'Today' },
  { id: '5', name: 'David Chen', risk: 'safe', stress: 45, attendance: '98%', trend: '+0.2', lastInteraction: '1 month ago' },
];

export const CounsellorDashboard: React.FC = () => {
  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-semibold text-gray-900 tracking-tight">Institution Overview</h2>
        <p className="text-gray-500 mt-1">Real-time student risk analysis and intervention tracking.</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Students', value: '1,248', trend: '+12 this week' },
          { label: 'High Risk Cases', value: '24', trend: '+3 this week', alert: true },
          { label: 'Interventions Pending', value: '18', trend: 'Needs action' },
          { label: 'Sessions Today', value: '6', trend: 'Schedule full' },
        ].map((stat, i) => (
          <motion.div 
            key={stat.label}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
          >
            <Card className="h-full border border-gray-100/50 shadow-sm relative overflow-hidden">
              {stat.alert && <div className="absolute top-0 left-0 w-full h-1 bg-red-500" />}
              <CardContent className="p-5">
                <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">{stat.label}</p>
                <div className="flex items-baseline gap-2 mt-2">
                  <h3 className="text-2xl font-bold">{stat.value}</h3>
                  <span className="text-[10px] font-bold text-gray-600 bg-gray-100 px-1.5 py-0.5 rounded-full">{stat.trend}</span>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>
      
      {/* AI Insights Banner */}
      <Card className="bg-blue-50 border-blue-100 overflow-hidden relative">
        <div className="absolute right-0 top-0 h-full w-1/3 bg-gradient-to-l from-blue-100 to-transparent pointer-events-none" />
        <CardContent className="p-5 flex items-center justify-between relative z-10">
           <div className="flex items-start gap-4">
              <div className="bg-blue-100 p-2 rounded-lg shrink-0 mt-1">
                 <AlertTriangle className="w-5 h-5 text-blue-700" />
              </div>
              <div>
                 <h4 className="font-semibold text-blue-900">AI Cluster Warning</h4>
                 <p className="text-sm text-blue-800/80 mt-1 max-w-2xl">
                    Our model detects a 15% increase in stress markers among standard year 2 Engineering students following the mid-term schedules. Mass intervention recommended.
                 </p>
              </div>
           </div>
           <Button variant="outline" className="bg-white border-blue-200 text-blue-900 shrink-0 shadow-sm">View Analysis</Button>
        </CardContent>
      </Card>

      {/* Main Table */}
      <Card className="shadow-sm border-gray-100/50">
        <CardHeader className="flex flex-row items-center justify-between border-b border-gray-100 pb-4">
          <div>
            <CardTitle>Priority Student List</CardTitle>
            <CardDescription className="mt-1">Ranked by dropout risk probability</CardDescription>
          </div>
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input 
              type="text" 
              placeholder="Search students..." 
              className="pl-9 pr-4 py-1.5 border border-gray-200 rounded-lg text-sm outline-none focus:border-gray-400 focus:ring-1 focus:ring-gray-400 transition-all w-64"
            />
          </div>
        </CardHeader>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 text-[10px] uppercase tracking-wider text-gray-400 font-bold">
                <th className="px-6 py-3 border-b border-gray-100">Student Name</th>
                <th className="px-6 py-3 border-b border-gray-100">Risk Level</th>
                <th className="px-6 py-3 border-b border-gray-100">Stress Score</th>
                <th className="px-6 py-3 border-b border-gray-100">Attendance</th>
                <th className="px-6 py-3 border-b border-gray-100">Academic Trend</th>
                <th className="px-6 py-3 border-b border-gray-100">Last Interaction</th>
                <th className="px-6 py-3 border-b border-gray-100 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {mockStudents.map((student) => (
                <tr key={student.id} className="hover:bg-gray-50/50 transition-colors">
                  <td className="px-6 py-4 font-medium text-gray-900">{student.name}</td>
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
                       <div className="w-16 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                          <div 
                             className={cn("h-full rounded-full", student.stress > 80 ? "bg-red-500" : student.stress > 50 ? "bg-amber-500" : "bg-emerald-500")}
                             style={{ width: `${student.stress}%` }}
                          />
                       </div>
                       <span className="text-xs text-gray-500 font-medium">{student.stress}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-gray-600">{student.attendance}</td>
                  <td className="px-6 py-4">
                    <span className={cn(
                      "font-medium",
                      student.trend.startsWith('-') ? "text-red-600" : 
                      student.trend.startsWith('+') ? "text-emerald-600" : "text-gray-500"
                    )}>
                      {student.trend}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-gray-500 text-xs">{student.lastInteraction}</td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-gray-400 hover:text-gray-700">
                        <MessageSquare className="w-4 h-4" />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-gray-400 hover:text-gray-700">
                        <Calendar className="w-4 h-4" />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-gray-400 hover:text-gray-700">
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
