import React from 'react';
import { Card, CardContent } from '@/src/components/ui/Card';
import { Button } from '@/src/components/ui/Button';
import { Badge } from '@/src/components/ui/Badge';
import { FileText, PlaySquare, Book, Sparkles, ExternalLink, Search } from 'lucide-react';
import { useDiscoveryStore } from '@/src/store/discoveryStore';

export const Resources: React.FC = () => {
  const displayResources = useDiscoveryStore(state => state.resources);
  const fetchResources = useDiscoveryStore(state => state.fetchResources);
  
  React.useEffect(() => {
    fetchResources();
  }, [fetchResources]);
  
  const getIcon = (type: string) => {
     if (type.toLowerCase().includes('video')) return PlaySquare;
     if (type.toLowerCase().includes('pdf') || type.toLowerCase().includes('article')) return FileText;
     return Book;
  };

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      <div>
        <h2 className="text-2xl font-semibold text-gray-900 tracking-tight">Learning Resources</h2>
        <p className="text-gray-500 mt-1">Study materials and AI recommendations tailored for you.</p>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <div className="relative flex-1">
          <Search className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input 
            type="text" 
            placeholder="Search textbooks, videos, guides..." 
            className="w-full pl-10 pr-4 py-2 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-black/5"
          />
        </div>
        <div className="flex gap-2">
          {['All', 'Math', 'Physics', 'Comp Sci'].map((filter, i) => (
            <Button key={i} variant={i === 0 ? 'default' : 'outline'} size="sm" className="rounded-full">
              {filter}
            </Button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {displayResources.map((resource, i) => {
          const Icon = getIcon(resource.type);
          return (
          <Card key={i} className="hover:border-gray-300 transition-colors cursor-pointer group">
            <CardContent className="p-6">
              <div className="flex justify-between items-start mb-4">
                <div className="p-3 bg-gray-50 rounded-xl group-hover:bg-gray-100 transition-colors">
                  <Icon className="w-6 h-6 text-gray-700" />
                </div>
                {resource.aiRecommended && (
                  <Badge className="bg-blue-50 text-blue-700 border border-blue-100 flex items-center gap-1">
                    <Sparkles className="w-3 h-3" /> AI Pick
                  </Badge>
                )}
              </div>
              <h3 className="font-semibold text-gray-900 mb-1">{resource.title}</h3>
              <div className="flex items-center gap-3 text-xs font-medium text-gray-500 mb-6">
                <span>{resource.type}</span>
                <span className="w-1 h-1 rounded-full bg-gray-300" />
                <span>{resource.subject}</span>
                <span className="w-1 h-1 rounded-full bg-gray-300" />
                <span>{resource.duration}</span>
              </div>
              <a href={resource.link || '#'} target="_blank" rel="noreferrer" className="block w-full">
                 <Button variant="soft" className="w-full justify-between group-hover:bg-gray-900 group-hover:text-white transition-colors">
                   Open Resource
                   <ExternalLink className="w-4 h-4 opacity-50" />
                 </Button>
              </a>
            </CardContent>
          </Card>
        )})}
      </div>
    </div>
  );
};
