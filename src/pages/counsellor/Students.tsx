import React from 'react';
import { Card, CardContent } from '@/src/components/ui/Card';
import { Badge } from '@/src/components/ui/Badge';
import { Button } from '@/src/components/ui/Button';
import { Search, Filter, MoreVertical, MessageSquare, Calendar } from 'lucide-react';
import { cn } from '@/src/lib/utils';

const allStudents = [
  { id: '1', name: 'Alex Jensen', risk: 'high-risk', gpa: 2.8, attendance: '72%', program: 'Eng', year: '2nd Year', lastInteraction: '2 days ago' },
  { id: '2', name: 'Maria Garcia', risk: 'at-risk', gpa: 3.1, attendance: '85%', program: 'Sci', year: '3rd Year', lastInteraction: '1 week ago' },
  { id: '3', name: 'James Wilson', risk: 'safe', gpa: 3.8, attendance: '95%', program: 'Arts', year: '1st Year', lastInteraction: '2 weeks ago' },
  { id: '4', name: 'Sophie Taylor', risk: 'high-risk', gpa: 2.4, attendance: '65%', program: 'Biz', year: '2nd Year', lastInteraction: 'Today' },
  { id: '5', name: 'David Chen', risk: 'safe', gpa: 3.9, attendance: '98%', program: 'Eng', year: '4th Year', lastInteraction: '1 month ago' },
  { id: '6', name: 'Emily Davis', risk: 'at-risk', gpa: 3.0, attendance: '80%', program: 'Arts', year: '2nd Year', lastInteraction: '3 days ago' },
];

export const Students: React.FC = () => {
  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-2xl font-semibold text-gray-900 tracking-tight">Student Roster</h2>
          <p className="text-gray-500 mt-1">Manage and view all students under your purview.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" className="gap-2">
             <Filter className="w-4 h-4" /> Filter
          </Button>
        </div>
      </div>

      <Card className="shadow-sm border-gray-100/50">
        <div className="p-4 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input 
              type="text" 
              placeholder="Search students by name or ID..." 
              className="pl-9 pr-4 py-2 bg-white border border-gray-200 rounded-lg text-sm outline-none focus:border-gray-400 focus:ring-1 focus:ring-gray-400 transition-all w-80"
            />
          </div>
          <div className="text-sm text-gray-500 font-medium">Showing {allStudents.length} students</div>
        </div>

        <div className="overflow-x-auto text-sm">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-white text-[10px] uppercase tracking-wider text-gray-400 font-bold border-b border-gray-100">
                <th className="px-6 py-4">Student</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Program & Year</th>
                <th className="px-6 py-4">GPA</th>
                <th className="px-6 py-4">Attendance</th>
                <th className="px-6 py-4">Last Contact</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {allStudents.map((student) => (
                <tr key={student.id} className="hover:bg-gray-50/50 transition-colors">
                  <td className="px-6 py-4 font-medium text-gray-900">
                     <div className="flex items-center gap-3">
                       <span className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-xs text-gray-500 font-bold">
                         {student.name.split(' ').map(n => n[0]).join('')}
                       </span>
                       {student.name}
                     </div>
                  </td>
                  <td className="px-6 py-4">
                    <Badge variant={
                      student.risk === 'high-risk' ? 'danger' : 
                      student.risk === 'at-risk' ? 'warning' : 'success'
                    }>
                      {student.risk === 'high-risk' ? 'High Risk' : 
                       student.risk === 'at-risk' ? 'At Risk' : 'Safe'}
                    </Badge>
                  </td>
                  <td className="px-6 py-4 text-gray-600">
                    <div>{student.program}</div>
                    <div className="text-xs text-gray-400">{student.year}</div>
                  </td>
                  <td className="px-6 py-4 text-gray-600 font-medium">{student.gpa}</td>
                  <td className="px-6 py-4 text-gray-600">{student.attendance}</td>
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
