import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/src/components/ui/Card';
import { Button } from '@/src/components/ui/Button';
import { User, Bell, Shield, Calendar, Users, AlertTriangle } from 'lucide-react';
import { useAuthStore } from '@/src/store/authStore';
import { useClassStore } from '@/src/store/classStore';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { db } from '@/src/lib/firebase';
import { GlobalStudentData } from '@/src/store/studentStore';

export const Settings: React.FC = () => {
  const counsellorEmail = useAuthStore(state => state.counsellorEmail) || '';
  const setCounsellorClass = useAuthStore(state => state.setCounsellorClass);
  const counsellorClass = useAuthStore(state => state.counsellorClass);
  const { classes, fetchClasses } = useClassStore();
  const [activeTab, setActiveTab] = useState('Profile');
  const [classStats, setClassStats] = useState<Record<string, { total: number, highRisk: number }>>({});

  useEffect(() => {
    if (counsellorEmail) {
      fetchClasses(counsellorEmail);
    }
  }, [counsellorEmail, fetchClasses]);

  useEffect(() => {
    const fetchStats = async () => {
      const stats: Record<string, { total: number, highRisk: number }> = {};
      for (const cls of classes) {
        const q = query(collection(db, 'students'), where('program', '==', cls.name));
        const snap = await getDocs(q);
        let total = 0;
        let highRisk = 0;
        snap.forEach((doc) => {
          const data = doc.data() as GlobalStudentData;
          total++;
          if (data.risk === 'high-risk') highRisk++;
        });
        stats[cls.name] = { total, highRisk };
      }
      setClassStats(stats);
    };
    if (classes.length > 0) {
      fetchStats();
    }
  }, [classes]);

  const emailParts = counsellorEmail.split('@')[0].split('.');
  const firstName = emailParts[0] ? emailParts[0].charAt(0).toUpperCase() + emailParts[0].slice(1) : 'Jane';
  const lastName = emailParts.length > 1 ? emailParts[1].charAt(0).toUpperCase() + emailParts[1].slice(1) : 'Doe';
  const initials = `${firstName.charAt(0)}${lastName.charAt(0)}`;

  const tabs = [
    { icon: User, label: 'Profile' },
    { icon: Calendar, label: 'Availability' },
    { icon: Bell, label: 'Notifications' },
    { icon: Shield, label: 'Security' },
  ];

  return (
    <div className="p-8 max-w-4xl mx-auto space-y-8">
      <div>
        <h2 className="text-2xl font-semibold text-gray-900 tracking-tight">Settings</h2>
        <p className="text-gray-500 mt-1">Manage your account, availability, and notification preferences.</p>
      </div>

      <div className="flex flex-col md:flex-row gap-8">
        <div className="w-full md:w-64 shrink-0 space-y-1">
          {tabs.map((item, i) => (
            <button 
              key={i} 
              onClick={() => setActiveTab(item.label)}
              className={`w-full flex items-center gap-3 px-4 py-2.5 text-sm font-medium rounded-lg transition-colors ${activeTab === item.label ? 'bg-gray-100 text-gray-900' : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'}`}
            >
              <item.icon className="w-4 h-4" />
              {item.label}
            </button>
          ))}
        </div>

        <div className="flex-1 space-y-6">
          {activeTab === 'Profile' && (
            <>
              <Card>
                <CardHeader className="border-b border-gray-100 pb-4">
                  <CardTitle>Profile Information</CardTitle>
                  <CardDescription>Update your personal details.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6 pt-6">
                  <div className="flex items-center gap-6">
                    <div className="w-20 h-20 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-2xl">
                      {initials}
                    </div>
                    <div className="space-y-2">
                      <Button variant="outline" size="sm">Change Avatar</Button>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-gray-700">First Name</label>
                      <input type="text" defaultValue={firstName} className="w-full px-3 py-2 border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-black/5" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-gray-700">Last Name</label>
                      <input type="text" defaultValue={lastName} className="w-full px-3 py-2 border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-black/5" />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700">Email Address</label>
                    <input type="email" readOnly value={counsellorEmail} className="w-full px-3 py-2 border border-gray-200 rounded-md bg-gray-50 text-gray-500 cursor-not-allowed focus:outline-none" />
                  </div>

                  <div className="pt-4 flex justify-end gap-2">
                    <Button variant="ghost">Cancel</Button>
                    <Button>Save Changes</Button>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="border-b border-gray-100 pb-4">
                  <CardTitle>Your Classes</CardTitle>
                  <CardDescription>Manage and switch between the classes you have created.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4 pt-6">
                  {classes.length === 0 ? (
                    <p className="text-sm text-gray-500">You haven't created any classes yet.</p>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {classes.map((cls) => {
                        const stats = classStats[cls.name] || { total: 0, highRisk: 0 };
                        const isActive = counsellorClass === cls.name;
                        return (
                          <div key={cls.id} className={`p-4 rounded-xl border ${isActive ? 'border-indigo-600 bg-indigo-50/50' : 'border-gray-200 bg-white'}`}>
                            <div className="flex justify-between items-start mb-4">
                              <h3 className="font-semibold text-gray-900">{cls.name}</h3>
                              {isActive && <span className="px-2 py-1 bg-indigo-100 text-indigo-700 text-xs font-medium rounded-full">Active</span>}
                            </div>
                            <div className="flex gap-4 mb-4">
                              <div className="flex items-center gap-1.5 text-sm text-gray-600">
                                <Users className="w-4 h-4 text-blue-500" />
                                <span>{stats.total} Students</span>
                              </div>
                              <div className="flex items-center gap-1.5 text-sm text-gray-600">
                                <AlertTriangle className="w-4 h-4 text-red-500" />
                                <span>{stats.highRisk} High Risk</span>
                              </div>
                            </div>
                            {!isActive && (
                              <Button 
                                variant="outline" 
                                className="w-full"
                                onClick={() => setCounsellorClass(cls.name)}
                              >
                                Switch to Class
                              </Button>
                            )}
                          </div>
                        )
                      })}
                    </div>
                  )}
                </CardContent>
              </Card>
            </>
          )}

          {activeTab === 'Availability' && (
            <Card>
              <CardHeader className="border-b border-gray-100 pb-4">
                <CardTitle>Availability & Office Hours</CardTitle>
                <CardDescription>Set your regular availability for student sessions.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6 pt-6">
                <div className="space-y-4">
                  {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'].map((day) => (
                    <div key={day} className="flex items-center justify-between">
                      <span className="text-sm font-medium text-gray-700 w-24">{day}</span>
                      <div className="flex items-center gap-2">
                        <input type="time" defaultValue="09:00" className="px-3 py-1.5 border border-gray-200 rounded-md text-sm" />
                        <span className="text-gray-400">to</span>
                        <input type="time" defaultValue="17:00" className="px-3 py-1.5 border border-gray-200 rounded-md text-sm" />
                      </div>
                      <label className="flex items-center gap-2 text-sm text-gray-600 cursor-pointer">
                        <input type="checkbox" defaultChecked className="rounded text-indigo-600 focus:ring-indigo-600" /> Available
                      </label>
                    </div>
                  ))}
                </div>
                <div className="pt-4 flex justify-end">
                  <Button>Save Schedule</Button>
                </div>
              </CardContent>
            </Card>
          )}

          {activeTab === 'Notifications' && (
            <Card>
              <CardHeader className="border-b border-gray-100 pb-4">
                <CardTitle>Notification Preferences</CardTitle>
                <CardDescription>Choose how you want to be notified.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6 pt-6">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-sm text-gray-900">Email Notifications</p>
                      <p className="text-sm text-gray-500">Receive daily summaries and high-risk alerts via email.</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input type="checkbox" defaultChecked className="sr-only peer" />
                      <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-indigo-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
                    </label>
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-sm text-gray-900">Push Notifications</p>
                      <p className="text-sm text-gray-500">Get instant alerts when a student schedules a session.</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input type="checkbox" defaultChecked className="sr-only peer" />
                      <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-indigo-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
                    </label>
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-sm text-gray-900">System Alerts</p>
                      <p className="text-sm text-gray-500">Receive alerts about predictive model insights.</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input type="checkbox" defaultChecked className="sr-only peer" />
                      <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-indigo-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
                    </label>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {activeTab === 'Security' && (
            <Card>
              <CardHeader className="border-b border-gray-100 pb-4">
                <CardTitle>Security Settings</CardTitle>
                <CardDescription>Manage your password and security protocols.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6 pt-6">
                <div className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700">Current Password</label>
                    <input type="password" placeholder="••••••••" className="w-full px-3 py-2 border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-black/5" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700">New Password</label>
                    <input type="password" placeholder="••••••••" className="w-full px-3 py-2 border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-black/5" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700">Confirm New Password</label>
                    <input type="password" placeholder="••••••••" className="w-full px-3 py-2 border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-black/5" />
                  </div>
                </div>
                <div className="pt-4 flex justify-end gap-2">
                  <Button variant="ghost">Cancel</Button>
                  <Button>Update Password</Button>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
};
