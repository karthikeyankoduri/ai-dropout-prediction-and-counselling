import React from 'react';
import { Card, CardContent } from '@/src/components/ui/Card';
import { Button } from '@/src/components/ui/Button';
import { BrainCircuit, AlertTriangle, TrendingDown, Users } from 'lucide-react';
import { cn } from '@/src/lib/utils';

const insights = [
  { id: 1, type: 'cluster', title: 'Midterm Stress Cluster', content: 'System detected a 15% increase in stress markers among standard year 2 Engineering students following the mid-term schedules. Mass intervention recommended.', risk: 'high' },
  { id: 2, type: 'trend', title: 'Attendance Drop Warning', content: 'Historical data suggests a common drop in attendance in Week 8 for Arts students. Preventive reminders suggested.', risk: 'medium' },
  { id: 3, type: 'correlation', title: 'Financial Aid Impact', content: 'There is a strong correlation between students with pending financial aid applications and sudden drops in motivation scores this week.', risk: 'high' },
];

export const AIInsights: React.FC = () => {
  return (
    <div className="p-8 max-w-4xl mx-auto space-y-8">
      <div>
        <h2 className="text-2xl font-semibold text-gray-900 tracking-tight">AI Insights</h2>
        <p className="text-gray-500 mt-1">Predictive patterns and aggregated emotional trends identified by the Gemini model.</p>
      </div>

      <div className="space-y-6">
        {insights.map((insight) => (
          <Card key={insight.id} className={cn(
             "border-l-4 overflow-hidden",
             insight.risk === 'high' ? "border-l-rose-500 shadow-sm" : "border-l-amber-500 shadow-sm"
          )}>
            <CardContent className="p-6">
              <div className="flex items-start gap-4">
                 <div className={cn(
                    "w-10 h-10 rounded-xl flex items-center justify-center shrink-0",
                    insight.risk === 'high' ? "bg-rose-100 text-rose-600" : "bg-amber-100 text-amber-600"
                 )}>
                    {insight.type === 'cluster' && <Users className="w-5 h-5" />}
                    {insight.type === 'trend' && <TrendingDown className="w-5 h-5" />}
                    {insight.type === 'correlation' && <BrainCircuit className="w-5 h-5" />}
                 </div>
                 <div className="flex-1">
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">{insight.title}</h3>
                    <p className="text-sm text-gray-600 leading-relaxed mb-4">{insight.content}</p>
                    <div className="flex gap-3">
                       <Button variant="outline" size="sm">View Affected Students</Button>
                       <Button size="sm" className="bg-gray-900">Run Intervention Playbook</Button>
                    </div>
                 </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};
