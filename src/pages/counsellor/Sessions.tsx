import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/src/components/ui/Card';
import { Button } from '@/src/components/ui/Button';
import { Badge } from '@/src/components/ui/Badge';
import { Calendar as CalendarIcon, Video, Trash2 } from 'lucide-react';
import { cn } from '@/src/lib/utils';
import { useSessionStore } from '@/src/store/sessionStore';

export const Sessions: React.FC = () => {
  const sessions = useSessionStore(state => state.sessions);
  const fetchSessions = useSessionStore(state => state.fetchSessions);
  const markCompleted = useSessionStore(state => state.markCompleted);
  const deleteSession = useSessionStore(state => state.deleteSession);
  
  React.useEffect(() => {
    fetchSessions();
  }, [fetchSessions]);
  
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());

  const daysInMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0).getDate();
  const firstDayOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1).getDay();

  const prevMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  };

  const nextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  };

  const handleDateClick = (day: number) => {
    setSelectedDate(new Date(currentDate.getFullYear(), currentDate.getMonth(), day));
  };

  const formatDateString = (d: Date) => {
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  };

  const selectedDateStr = formatDateString(selectedDate);
  const todaysAppointments = sessions.filter(s => s.date === selectedDateStr);

  const renderCalendar = () => {
    const days = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
    const dates = Array.from({length: daysInMonth}, (_, i) => i + 1);
    
    return (
        <div className="space-y-4 w-full">
            <div className="flex justify-between items-center">
                <span className="font-semibold text-gray-900">
                  {currentDate.toLocaleString('default', { month: 'long' })} {currentDate.getFullYear()}
                </span>
                <div className="flex gap-1">
                    <button onClick={prevMonth} className="p-1 hover:bg-gray-100 rounded text-gray-400">&lt;</button>
                    <button onClick={nextMonth} className="p-1 hover:bg-gray-100 rounded text-gray-400">&gt;</button>
                </div>
            </div>
            <div className="grid grid-cols-7 gap-1 text-center text-sm">
                {days.map(d => <div key={d} className="text-gray-500 font-medium py-1">{d}</div>)}
                {Array.from({length: firstDayOfMonth}).map((_, i) => <div key={`empty-${i}`} />)}
                {dates.map(d => {
                    const currentLoopDateStr = formatDateString(new Date(currentDate.getFullYear(), currentDate.getMonth(), d));
                    const hasSession = sessions.some(s => s.date === currentLoopDateStr);
                    const isSelected = selectedDate.getDate() === d && selectedDate.getMonth() === currentDate.getMonth() && selectedDate.getFullYear() === currentDate.getFullYear();
                    
                    return (
                      <div 
                        key={d} 
                        onClick={() => handleDateClick(d)}
                        className={cn(
                          "py-1.5 rounded-full flex flex-col items-center justify-center transition-colors cursor-pointer relative", 
                          isSelected ? "bg-indigo-600 text-white font-semibold shadow-sm" : "hover:bg-gray-100 text-gray-700",
                          !isSelected && hasSession ? "font-bold text-indigo-700" : ""
                        )}
                      >
                          {d}
                          {!isSelected && hasSession && (
                             <span className="absolute bottom-0 w-1 h-1 rounded-full bg-indigo-500 mb-0.5"></span>
                          )}
                      </div>
                    );
                })}
            </div>
        </div>
    );
  };

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-2xl font-semibold text-gray-900 tracking-tight">Counselling Sessions</h2>
          <p className="text-gray-500 mt-1">Manage your schedule and upcoming appointments.</p>
        </div>
        <Button className="gap-2">
          <CalendarIcon className="w-4 h-4" /> Schedule Session
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="md:col-span-2 space-y-6">
           <h3 className="font-semibold text-gray-900">Appointments for {selectedDate.toLocaleDateString()}</h3>
           {todaysAppointments.map((session) => (
             <Card key={session.id} className={cn("transition-colors", session.status === 'Completed' ? "bg-gray-50/50" : "bg-white")}>
               <CardContent className="p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                 <div className="flex items-start gap-4">
                   <div className="w-16 text-center shrink-0">
                     <span className="block text-sm font-bold text-gray-900">{session.time}</span>
                     <span className="block text-[10px] uppercase font-bold text-gray-400 mt-1">{session.end}</span>
                   </div>
                   <div className="w-px h-10 bg-gray-200 hidden sm:block" />
                   <div>
                     <h4 className={cn("font-semibold text-base", session.status === 'Completed' ? "text-gray-500 line-through" : "text-gray-900")}>
                        {session.student}
                     </h4>
                     <div className="flex items-center gap-3 mt-1.5">
                       <Badge variant={session.type === 'Emergency' ? 'danger' : 'outline'}>{session.type}</Badge>
                       {session.virtual && <span className="flex items-center gap-1 text-xs font-medium text-gray-500"><Video className="w-3.5 h-3.5" /> Virtual</span>}
                     </div>
                   </div>
                 </div>
                 <div className="flex gap-2 w-full sm:w-auto mt-2 sm:mt-0">
                   {session.status === 'Completed' ? (
                     <Button variant="outline" className="w-full sm:w-auto text-sm h-9">View Notes</Button>
                   ) : (
                     <>
                        <Button variant="outline" onClick={() => markCompleted(session.id)} className="flex-1 sm:flex-none text-sm h-9 hover:bg-emerald-50 hover:text-emerald-600 hover:border-emerald-200">Mark Done</Button>
                        <Button 
                          className="flex-1 sm:flex-none text-sm h-9 bg-indigo-600 hover:bg-indigo-700"
                          onClick={() => session.meetLink ? window.open(session.meetLink, '_blank') : alert('No Meet link available for this session.')}
                        >
                          Join Meet
                        </Button>
                     </>
                   )}
                   <Button 
                      variant="outline" 
                      onClick={() => deleteSession(session.id)} 
                      className="flex-none text-sm h-9 text-red-500 hover:text-red-600 hover:bg-red-50 hover:border-red-200 px-2.5"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                 </div>
               </CardContent>
             </Card>
           ))}
           
           {todaysAppointments.length === 0 && (
              <div className="p-8 text-center bg-gray-50 rounded-xl border border-dashed border-gray-200 text-gray-500">
                No appointments scheduled for this date.
              </div>
           )}
        </div>
        
        <div className="space-y-6">
           <Card>
              <CardHeader className="pb-4">
                 <CardTitle>Calendar Overview</CardTitle>
              </CardHeader>
               <CardContent>
                 <div className="bg-white rounded-xl p-4 border border-gray-100 flex items-center justify-center">
                    {renderCalendar()}
                 </div>
              </CardContent>
           </Card>
           
           <Card>
              <CardHeader className="pb-4">
                 <CardTitle>Availability for {selectedDate.toLocaleDateString()}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                 <div className="flex justify-between items-center text-sm">
                    <span className="text-gray-600">Total Slots</span>
                    <span className="font-semibold">8</span>
                 </div>
                 <div className="flex justify-between items-center text-sm">
                    <span className="text-gray-600">Booked Slots</span>
                    <span className="font-semibold text-amber-600">{todaysAppointments.length}</span>
                 </div>
                 <div className="flex justify-between items-center text-sm">
                    <span className="text-gray-600">Available Slots</span>
                    <span className="font-semibold text-emerald-600">{8 - todaysAppointments.length}</span>
                 </div>
              </CardContent>
           </Card>
        </div>
      </div>
    </div>
  );
};
