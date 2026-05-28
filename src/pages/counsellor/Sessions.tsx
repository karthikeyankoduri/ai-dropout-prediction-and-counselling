import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/src/components/ui/Card';
import { Button } from '@/src/components/ui/Button';
import { Badge } from '@/src/components/ui/Badge';
import { Calendar as CalendarIcon, Clock, User, Video } from 'lucide-react';
import { cn } from '@/src/lib/utils';

export const Sessions: React.FC = () => {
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
           <h3 className="font-semibold text-gray-900">Today's Appointments</h3>
           {[
             { time: '09:00 AM', end: '09:45 AM', student: 'Maria Garcia', type: 'Check-in', status: 'Completed', virtual: true },
             { time: '11:30 AM', end: '12:15 PM', student: 'Alex Jensen', type: 'Intervention', status: 'Upcoming', virtual: false },
             { time: '02:00 PM', end: '03:00 PM', student: 'Sophie Taylor', type: 'Emergency', status: 'Upcoming', virtual: true },
           ].map((session, i) => (
             <Card key={i} className={cn("transition-colors", session.status === 'Completed' ? "bg-gray-50/50" : "bg-white")}>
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
                        <Button variant="outline" className="flex-1 sm:flex-none text-sm h-9">Reschedule</Button>
                        <Button className="flex-1 sm:flex-none text-sm h-9 bg-gray-900">Join</Button>
                     </>
                   )}
                 </div>
               </CardContent>
             </Card>
           ))}
        </div>
        
        <div className="space-y-6">
           <Card>
              <CardHeader className="pb-4">
                 <CardTitle>Calendar Overview</CardTitle>
              </CardHeader>
              <CardContent>
                 <div className="bg-gray-50 rounded-xl p-8 border border-gray-100 flex items-center justify-center text-gray-400 font-medium text-sm">
                    Mini Calendar Component
                 </div>
              </CardContent>
           </Card>
           
           <Card>
              <CardHeader className="pb-4">
                 <CardTitle>Availability</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                 <div className="flex justify-between items-center text-sm">
                    <span className="text-gray-600">Total Slots Today</span>
                    <span className="font-semibold">8</span>
                 </div>
                 <div className="flex justify-between items-center text-sm">
                    <span className="text-gray-600">Booked Slots</span>
                    <span className="font-semibold text-amber-600">6</span>
                 </div>
                 <div className="flex justify-between items-center text-sm">
                    <span className="text-gray-600">Available Slots</span>
                    <span className="font-semibold text-emerald-600">2</span>
                 </div>
              </CardContent>
           </Card>
        </div>
      </div>
    </div>
  );
};
