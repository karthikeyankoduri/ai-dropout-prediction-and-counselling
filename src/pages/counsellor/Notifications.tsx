import React from 'react';
import { Card, CardContent } from '@/src/components/ui/Card';
import { cn } from '@/src/lib/utils';
import { useAuthStore } from '@/src/store/authStore';
import { db } from '@/src/lib/firebase';
import { collection, query, where, getDocs } from 'firebase/firestore';

export const Notifications: React.FC = () => {
  const [notifications, setNotifications] = React.useState<any[]>([]);
  const counsellorEmail = useAuthStore(state => state.counsellorEmail);

  React.useEffect(() => {
    const fetchNotifications = async () => {
      if (!counsellorEmail) return;
      try {
        const q = query(collection(db, 'notifications'), where('recipient', '==', counsellorEmail));
        const querySnapshot = await getDocs(q);
        const fetched: any[] = [];
        querySnapshot.forEach((doc) => {
          fetched.push({ id: doc.id, ...doc.data() });
        });
        setNotifications(fetched);
      } catch (err) {
        console.error("Failed to fetch notifications:", err);
      }
    };
    fetchNotifications();
  }, [counsellorEmail]);

  return (
    <div className="p-8 max-w-4xl mx-auto space-y-8">
      <div className="flex justify-between items-end border-b border-gray-100 pb-4">
        <div>
          <h2 className="text-2xl font-semibold text-gray-900 tracking-tight">Notifications</h2>
          <p className="text-gray-500 mt-1">Updates on students, messages, and system alerts.</p>
        </div>
        <button className="text-sm font-medium text-gray-500 hover:text-gray-900 transition-colors">
          Mark all as read
        </button>
      </div>

      <div className="space-y-4">
        {notifications.length > 0 ? notifications.map((notif) => (
          <Card key={notif.id} className={cn("transition-colors", notif.unread ? "bg-white border-blue-100 shadow-sm" : "bg-gray-50/50 border-transparent shadow-none")}>
            <CardContent className="p-4 flex gap-4">
              <div className={cn(
                "w-10 h-10 rounded-full flex items-center justify-center shrink-0",
                notif.type === 'alert' ? "bg-rose-100 text-rose-600" :
                notif.type === 'message' ? "bg-emerald-100 text-emerald-600" :
                "bg-blue-100 text-blue-600"
              )}>
              </div>
              
              <div className="flex-1">
                <div className="flex justify-between items-start mb-1">
                  <h4 className={cn("font-medium", notif.unread ? "text-gray-900" : "text-gray-700")}>{notif.title}</h4>
                  <span className="text-xs font-medium text-gray-400">{notif.time || 'Just now'}</span>
                </div>
                <p className={cn("text-sm", notif.unread ? "text-gray-600" : "text-gray-500")}>{notif.message}</p>
              </div>
              
              {notif.unread && (
                <div className="w-2 h-2 bg-blue-500 rounded-full shrink-0 mt-1.5" />
              )}
            </CardContent>
          </Card>
        )) : (
           <div className="text-center text-sm text-gray-500 py-10">No notifications to display.</div>
        )}
      </div>
    </div>
  );
};
