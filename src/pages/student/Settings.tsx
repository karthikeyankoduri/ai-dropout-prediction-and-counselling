import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/src/components/ui/Card';
import { Button } from '@/src/components/ui/Button';
import { User, Bell, Shield, Key } from 'lucide-react';

export const Settings: React.FC = () => {
  return (
    <div className="p-8 max-w-4xl mx-auto space-y-8">
      <div>
        <h2 className="text-2xl font-semibold text-gray-900 dark:text-slate-50 tracking-tight">Settings</h2>
        <p className="text-gray-500 dark:text-slate-400 mt-1">Manage your account preferences and notification settings.</p>
      </div>

      <div className="flex flex-col md:flex-row gap-8">
        {/* Settings Navigation */}
        <div className="w-full md:w-64 shrink-0 space-y-1">
          {[
            { icon: User, label: 'Profile' },
            { icon: Bell, label: 'Notifications' },
            { icon: Shield, label: 'Privacy' },
            { icon: Key, label: 'Security' },
          ].map((item, i) => (
            <button key={i} className="w-full flex items-center gap-3 px-4 py-2.5 text-sm font-medium rounded-lg hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors bg-gray-100 dark:bg-slate-800 text-gray-900 dark:text-slate-50">
              <item.icon className="w-4 h-4" />
              {item.label}
            </button>
          ))}
        </div>

        {/* Form Content */}
        <div className="flex-1 space-y-6">
          <Card>
            <CardHeader className="border-b border-gray-100 dark:border-slate-800 pb-4">
              <CardTitle>Profile Information</CardTitle>
              <CardDescription>Update your personal details and avatar.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6 pt-6">
              <div className="flex items-center gap-6">
                <div className="w-20 h-20 rounded-full bg-gray-200 dark:bg-slate-800 flex items-center justify-center text-gray-400 dark:text-slate-500 font-bold text-2xl">
                  AJ
                </div>
                <div className="space-y-2">
                  <Button variant="outline" size="sm">Change Avatar</Button>
                  <p className="text-xs text-gray-500 dark:text-slate-400">JPG, GIF or PNG. Max size of 800K</p>
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700 dark:text-slate-300">First Name</label>
                  <input type="text" defaultValue="Alex" className="w-full px-3 py-2 bg-transparent border border-gray-200 dark:border-slate-700 dark:text-slate-100 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500/20" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700 dark:text-slate-300">Last Name</label>
                  <input type="text" defaultValue="Jensen" className="w-full px-3 py-2 bg-transparent border border-gray-200 dark:border-slate-700 dark:text-slate-100 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500/20" />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700 dark:text-slate-300">Email Address</label>
                <input type="email" defaultValue="alex.j@example.com" disabled className="w-full px-3 py-2 bg-gray-50 dark:bg-slate-800/50 border border-gray-200 dark:border-slate-700 rounded-md text-gray-500 dark:text-slate-400 cursor-not-allowed" />
              </div>

              <div className="pt-4 flex justify-end gap-2">
                <Button variant="ghost">Cancel</Button>
                <Button>Save Changes</Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};
