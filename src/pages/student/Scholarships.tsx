import React from 'react';
import { Card, CardContent } from '@/src/components/ui/Card';
import { Button } from '@/src/components/ui/Button';
import { Badge } from '@/src/components/ui/Badge';
import { GraduationCap, CalendarClock, DollarSign, ChevronRight } from 'lucide-react';

const scholarships = [
  { title: 'Tech Future Leaders Grant', provider: 'Global Tech Foundation', amount: '$5,000', deadline: 'Nov 30, 2026', match: 98, type: 'Merit-Based' },
  { title: 'Women in STEM Scholarship', provider: 'SciTech Initiative', amount: '$3,500', deadline: 'Dec 15, 2026', match: 92, type: 'Need-Based' },
  { title: 'University Academic Excellence', provider: 'State University', amount: '$2,000', deadline: 'Jan 10, 2027', match: 85, type: 'Merit-Based' },
];

export const Scholarships: React.FC = () => {
  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      <div>
        <h2 className="text-2xl font-semibold text-gray-900 tracking-tight">Scholarships & Aid</h2>
        <p className="text-gray-500 mt-1">Financial opportunities matched to your academic profile.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {scholarships.map((scholarship, i) => (
          <Card key={i} className="flex flex-col h-full hover:shadow-md transition-shadow">
            <CardContent className="p-6 flex flex-col h-full">
              <div className="flex justify-between items-start mb-4">
                <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-600">
                  <GraduationCap className="w-5 h-5" />
                </div>
                <Badge variant="success" className="bg-emerald-50 text-emerald-700 border-none">
                  {scholarship.match}% Match
                </Badge>
              </div>
              
              <div className="flex-1">
                <h3 className="font-semibold text-lg text-gray-900 leading-tight mb-1">{scholarship.title}</h3>
                <p className="text-sm font-medium text-gray-500 mb-4">{scholarship.provider}</p>
                
                <div className="space-y-3">
                  <div className="flex items-center gap-3 text-sm text-gray-700">
                    <DollarSign className="w-4 h-4 text-gray-400" />
                    <span className="font-semibold">{scholarship.amount}</span>
                  </div>
                  <div className="flex items-center gap-3 text-sm text-gray-700">
                    <CalendarClock className="w-4 h-4 text-gray-400" />
                    <span>Closes {scholarship.deadline}</span>
                  </div>
                  <div className="flex items-center gap-3 text-sm text-gray-700">
                     <span className="w-4 h-4 flex justify-center text-gray-400">&bull;</span>
                     <span>{scholarship.type}</span>
                  </div>
                </div>
              </div>

              <div className="mt-6 pt-6 border-t border-gray-100">
                <Button className="w-full">
                  Apply Now
                  <ChevronRight className="w-4 h-4 ml-2" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};
