import React from 'react';
import { Card, CardContent } from '@/src/components/ui/Card';
import { Bell, MessageCircle, Calendar, AlertCircle } from 'lucide-react';
import { cn } from '@/src/lib/utils';

const notifications = [
  { id: 1, title: 'Upcoming AI Session', message: 'You have a scheduled AI Counselling check-in tomorrow at 4:30 PM.', time: '2 hours ago', type: 'calendar', unread: true },
  { id: 2, title: 'Assignment Reminder', message: 'Calculus Assignment 4 is due in 3 days. Your progress is currently 10%.', time: '5 hours ago', type: 'alert', unread: true },
  { id: 3, title: 'New Message from Dr. Doe', message: '"Hi Alex, excellent work on the recent Physics midterm. Let me know if..."', time: 'Yesterday', type: 'message', unread: false },
  { id: 4, title: 'Scholarship Deadline Approaching', message: 'The Tech Future Leaders Grant closes in 2 weeks. Finish your application.', time: 'Oct 12', type: 'alert', unread: false },
];

export const Notifications: React.FC = () => {
  return (
    <div className="p-8 max-w-4xl mx-auto space-y-8">
      <div className="flex justify-between items-end border-b border-gray-100 pb-4">
        <div>
          <h2 className="text-2xl font-semibold text-gray-900 tracking-tight">Notifications</h2>
          <p className="text-gray-500 mt-1">Updates on your schedule, tasks, and communications.</p>
        </div>
        <button className="text-sm font-medium text-gray-500 hover:text-gray-900 transition-colors">
          Mark all as read
        </button>
      </div>

      <div className="space-y-4">
        {notifications.map((notif) => (
          <Card key={notif.id} className={cn("transition-colors", notif.unread ? "bg-white border-blue-100 shadow-sm" : "bg-gray-50/50 border-transparent shadow-none")}>
            <CardContent className="p-4 flex gap-4">
              <div className={cn(
                "w-10 h-10 rounded-full flex items-center justify-center shrink-0",
                notif.type === 'calendar' ? "bg-purple-100 text-purple-600" :
                notif.type === 'message' ? "bg-emerald-100 text-emerald-600" :
                "bg-amber-100 text-amber-600"
              )}>
                {notif.type === 'calendar' && <Calendar className="w-5 h-5" />}
                {notif.type === 'message' && <MessageCircle className="w-5 h-5" />}
                {notif.type === 'alert' && <AlertCircle className="w-5 h-5" />}
              </div>
              
              <div className="flex-1">
                <div className="flex justify-between items-start mb-1">
                  <h4 className={cn("font-medium", notif.unread ? "text-gray-900" : "text-gray-700")}>{notif.title}</h4>
                  <span className="text-xs font-medium text-gray-400">{notif.time}</span>
                </div>
                <p className={cn("text-sm", notif.unread ? "text-gray-600" : "text-gray-500")}>{notif.message}</p>
              </div>
              
              {notif.unread && (
                <div className="w-2 h-2 bg-blue-500 rounded-full shrink-0 mt-1.5" />
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};
