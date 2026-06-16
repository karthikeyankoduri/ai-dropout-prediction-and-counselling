import React from 'react';
import { Card, CardContent } from '@/src/components/ui/Card';
import { Badge } from '@/src/components/ui/Badge';
import { Button } from '@/src/components/ui/Button';
import { Search, Filter, MoreVertical, MessageSquare, Calendar } from 'lucide-react';
import { cn } from '@/src/lib/utils';
import { useStudentStore } from '@/src/store/studentStore';
import { useAuthStore } from '@/src/store/authStore';

export const Students: React.FC = () => {
  const students = useStudentStore(state => state.students);
  const fetchStudents = useStudentStore(state => state.fetchStudents);
  const counsellorClass = useAuthStore(state => state.counsellorClass);

  const [searchTerm, setSearchTerm] = React.useState('');
  const [riskFilter, setRiskFilter] = React.useState('all');

  React.useEffect(() => {
    if (counsellorClass) {
      fetchStudents();
    }
  }, [fetchStudents, counsellorClass]);

  const filteredStudents = students.filter(student => {
    const matchesSearch = student.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          student.id.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRisk = riskFilter === 'all' || student.risk === riskFilter;
    return matchesSearch && matchesRisk;
  });
  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-2xl font-semibold text-gray-900 tracking-tight">Student Roster</h2>
          <p className="text-gray-500 mt-1">Manage and view all students under your purview.</p>
        </div>
        <div className="flex gap-2">
          <div className="relative">
             <Filter className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none" />
             <select 
               className="pl-9 pr-8 py-2 bg-white border border-gray-200 rounded-lg text-sm font-medium outline-none focus:border-gray-400 focus:ring-1 focus:ring-gray-400 appearance-none cursor-pointer hover:bg-gray-50 transition-colors"
               value={riskFilter}
               onChange={(e) => setRiskFilter(e.target.value)}
             >
               <option value="all">All Risks</option>
               <option value="high-risk">High Risk</option>
               <option value="at-risk">At Risk</option>
               <option value="safe">Safe</option>
             </select>
          </div>
        </div>
      </div>

      <Card className="shadow-sm border-gray-100/50">
        <div className="p-4 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input 
              type="text" 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search students by name or ID..." 
              className="pl-9 pr-4 py-2 bg-white border border-gray-200 rounded-lg text-sm outline-none focus:border-gray-400 focus:ring-1 focus:ring-gray-400 transition-all w-80"
            />
          </div>
          <div className="text-sm text-gray-500 font-medium">Showing {filteredStudents.length} students</div>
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
              {filteredStudents.map((student) => (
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
