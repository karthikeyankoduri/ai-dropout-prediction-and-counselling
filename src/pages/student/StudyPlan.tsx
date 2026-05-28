import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/src/components/ui/Card';
import { Badge } from '@/src/components/ui/Badge';
import { Button } from '@/src/components/ui/Button';
import { Clock, CheckCircle2, Circle, CalendarDays, Timer } from 'lucide-react';
import { motion } from 'motion/react';
import { cn } from '@/src/lib/utils';

export const StudyPlan: React.FC = () => {
  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-2xl font-semibold text-gray-900 tracking-tight">Study Plan</h2>
          <p className="text-gray-500 mt-1">Your personalized academic schedule and goals.</p>
        </div>
        <Button className="gap-2">
          <Timer className="w-4 h-4" /> Start Focus Session
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Today's Schedule</CardTitle>
              <CardDescription>Wednesday, Oct 14</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {[
                { time: '09:00 AM', title: 'Advanced Physics Lecture', type: 'Class', duration: '1.5h', completed: true },
                { time: '11:00 AM', title: 'Calculus Assignment 4', type: 'Self Study', duration: '2h', completed: false, aiSuggested: true },
                { time: '02:00 PM', title: 'Literature Essay Draft', type: 'Assignment', duration: '1h', completed: false },
                { time: '04:30 PM', title: 'AI Counsellor Session', type: 'Meeting', duration: '30m', completed: false },
              ].map((item, i) => (
                <div key={i} className={cn("flex items-start gap-4 p-4 rounded-xl border transition-colors", item.completed ? "bg-gray-50 border-gray-100" : "bg-white border-[#E5E7EB]")}>
                  <div className="mt-0.5">
                    {item.completed ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                    ) : (
                      <Circle className="w-5 h-5 text-gray-300" />
                    )}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-1">
                      <h4 className={cn("font-medium", item.completed && "text-gray-500 line-through")}>{item.title}</h4>
                      <Badge variant={item.type === 'Self Study' ? 'warning' : 'default'}>{item.type}</Badge>
                    </div>
                    <div className="flex items-center gap-4 text-xs font-medium text-gray-500">
                      <span className="flex items-center gap-1.5"><Clock className="w-3.5 h-3.5" /> {item.time}</span>
                      <span className="flex items-center gap-1.5"><Timer className="w-3.5 h-3.5" /> {item.duration}</span>
                      {item.aiSuggested && <span className="text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded-full flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-blue-500 shrink-0"></span> AI Suggested</span>}
                    </div>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Weekly Progress</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col items-center justify-center py-6">
                <div className="relative w-32 h-32 flex items-center justify-center">
                  <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                    <circle cx="50" cy="50" r="45" fill="none" stroke="#F3F4F6" strokeWidth="8" />
                    <circle cx="50" cy="50" r="45" fill="none" stroke="#111827" strokeWidth="8" strokeDasharray="283" strokeDashoffset="85" strokeLinecap="round" />
                  </svg>
                  <div className="absolute flex flex-col items-center">
                    <span className="text-3xl font-bold text-gray-900">70%</span>
                  </div>
                </div>
                <p className="text-sm text-gray-500 mt-4 text-center">14 of 20 tasks completed this week</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle>Goals</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {[
                { title: 'Maintain 90% attendance', progress: 95 },
                { title: 'Complete Physics syllabus', progress: 60 },
                { title: 'Sleep 8 hours regularly', progress: 40 },
              ].map((goal, i) => (
                <div key={i} className="space-y-1.5">
                  <div className="flex justify-between text-sm">
                    <span className="font-medium text-gray-700">{goal.title}</span>
                    <span className="text-gray-500 font-medium">{goal.progress}%</span>
                  </div>
                  <div className="h-1.5 w-full bg-gray-100 rounded-full overflow-hidden">
                    <div className="h-full bg-gray-900 rounded-full" style={{ width: `${goal.progress}%` }} />
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};
