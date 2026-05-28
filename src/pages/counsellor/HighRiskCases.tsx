import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/src/components/ui/Card';
import { Badge } from '@/src/components/ui/Badge';
import { Button } from '@/src/components/ui/Button';
import { AlertTriangle, Clock, Activity, MessageSquare } from 'lucide-react';

const cases = [
  { id: '1', name: 'Alex Jensen', riskScore: 88, triggers: ['Sudden drop in attendance', 'Failed Midterm 2', 'High stress indicators in logs'], lastAction: 'Needs immediate follow-up' },
  { id: '4', name: 'Sophie Taylor', riskScore: 92, triggers: ['Missed 3 consecutive assignments', 'Self-reported low motivation', 'Financial aid hold'], lastAction: 'Meeting scheduled for tomorrow' },
];

export const HighRiskCases: React.FC = () => {
  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      <div>
        <h2 className="text-2xl font-semibold text-gray-900 tracking-tight">High Risk Cases</h2>
        <p className="text-gray-500 mt-1">Students requiring immediate intervention based on AI predictions.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {cases.map((c, i) => (
          <Card key={i} className="border-rose-100/50 shadow-sm overflow-hidden flex flex-col">
            <div className="h-1 w-full bg-rose-500" />
            <CardHeader className="bg-rose-50/30 flex flex-row items-start justify-between">
              <div>
                <CardTitle className="text-lg flex items-center gap-2">
                  {c.name}
                  <Badge variant="danger" className="text-xs">Critial Risk ({c.riskScore}%)</Badge>
                </CardTitle>
                <CardDescription className="mt-1">ID: ST-{c.id}2499</CardDescription>
              </div>
              <div className="w-10 h-10 rounded-full bg-white border border-rose-100 flex items-center justify-center text-rose-500">
                <AlertTriangle className="w-5 h-5" />
              </div>
            </CardHeader>
            <CardContent className="flex-1 p-6 space-y-6">
               <div>
                  <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">AI Detected Triggers</h4>
                  <ul className="space-y-2">
                     {c.triggers.map((trigger, j) => (
                        <li key={j} className="flex items-start gap-2 text-sm text-gray-700">
                           <Activity className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                           {trigger}
                        </li>
                     ))}
                  </ul>
               </div>

               <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
                 <div className="flex items-center gap-2 mb-1">
                   <Clock className="w-4 h-4 text-gray-400" />
                   <span className="text-xs font-semibold text-gray-600">Status</span>
                 </div>
                 <p className="text-sm font-medium text-gray-900">{c.lastAction}</p>
               </div>

               <div className="pt-2 flex gap-3">
                  <Button className="flex-1 bg-gray-900 hover:bg-gray-800 text-white">Intervene Now</Button>
                  <Button variant="outline" className="px-4">
                     <MessageSquare className="w-4 h-4" />
                  </Button>
               </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};
