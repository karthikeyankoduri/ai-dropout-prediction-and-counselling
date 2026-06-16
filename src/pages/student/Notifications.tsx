import React from 'react';
import { Card, CardContent } from '@/src/components/ui/Card';
import { cn } from '@/src/lib/utils';
import { useAuthStore } from '@/src/store/authStore';
import { db } from '@/src/lib/firebase';
import { collection, query, where, getDocs } from 'firebase/firestore';

export const Notifications: React.FC = () => {
  const [notifications, setNotifications] = React.useState<any[]>([]);
  const studentId = useAuthStore(state => state.studentId);

  React.useEffect(() => {
    const fetchNotifications = async () => {
      if (!studentId) return;
      try {
        const num = parseInt(studentId.replace(/\D/g, ''), 10);
        const variations = Array.from(new Set([
          studentId,
          studentId.trim(),
          studentId.toUpperCase(),
          studentId.toLowerCase(),
          studentId.toUpperCase().replace(/\s+/g, ''),
          `STU${studentId.replace(/\D/g, '').padStart(3, '0')}`,
          !isNaN(num) ? num.toString() : studentId,
          !isNaN(num) ? `STU-${num.toString().padStart(3, '0')}` : studentId,
        ]));

        // Ensure we don't exceed the 30-item limit for 'in' queries
        const limitedVariations = variations.slice(0, 30);

        const q = query(collection(db, 'notifications'), where('recipient', 'in', limitedVariations));
        const querySnapshot = await getDocs(q);
        const fetched: any[] = [];
        querySnapshot.forEach((doc) => {
          fetched.push({ id: doc.id, ...doc.data() });
        });
        
        // Sort by time descending if time exists
        fetched.sort((a, b) => {
           if (a.time === 'Just now') return -1;
           if (b.time === 'Just now') return 1;
           return 0; // Simple fallback
        });
        
        setNotifications(fetched);
      } catch (err) {
        console.error("Failed to fetch notifications:", err);
      }
    };
    fetchNotifications();
  }, [studentId]);

  return (
    <div className="p-8 max-w-4xl mx-auto space-y-8">
      <div className="flex justify-between items-end border-b border-gray-100 dark:border-slate-800 pb-4">
        <div>
          <h2 className="text-2xl font-semibold text-gray-900 dark:text-slate-50 tracking-tight">Notifications</h2>
          <p className="text-gray-500 dark:text-slate-400 mt-1">Updates on your schedule, tasks, and communications.</p>
        </div>
        <button className="text-sm font-medium text-gray-500 dark:text-slate-400 hover:text-gray-900 dark:hover:text-slate-200 transition-colors">
          Mark all as read
        </button>
      </div>

      <div className="space-y-4">
        {notifications.length > 0 ? notifications.map((notif) => (
          <Card key={notif.id} className={cn("transition-colors", notif.unread ? "bg-white dark:bg-slate-800 border-blue-100 dark:border-blue-900/50 shadow-sm" : "bg-gray-50/50 dark:bg-slate-900/50 border-transparent shadow-none")}>
            <CardContent className="p-4 flex gap-4">
              <div className={cn(
                "w-10 h-10 rounded-full flex items-center justify-center shrink-0",
                notif.type === 'calendar' ? "bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400" :
                notif.type === 'message' ? "bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400" :
                "bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400"
              )}>
              </div>
              
              <div className="flex-1">
                <div className="flex justify-between items-start mb-1">
                  <h4 className={cn("font-medium", notif.unread ? "text-gray-900 dark:text-slate-100" : "text-gray-700 dark:text-slate-300")}>{notif.title}</h4>
                  <span className="text-xs font-medium text-gray-400 dark:text-slate-500">{notif.time || 'Just now'}</span>
                </div>
                <p className={cn("text-sm", notif.unread ? "text-gray-600 dark:text-slate-300" : "text-gray-500 dark:text-slate-400")}>{notif.message}</p>
              </div>
              
              {notif.unread && (
                <div className="w-2 h-2 bg-blue-500 dark:bg-blue-400 rounded-full shrink-0 mt-1.5" />
              )}
            </CardContent>
          </Card>
        )) : (
           <div className="text-center text-sm text-gray-500 dark:text-slate-400 py-10">No notifications to display.</div>
        )}
      </div>
    </div>
  );
};
