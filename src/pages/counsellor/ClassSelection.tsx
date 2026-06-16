import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/src/components/ui/Card';
import { Button } from '@/src/components/ui/Button';
import { useAuthStore } from '@/src/store/authStore';
import { useClassStore } from '@/src/store/classStore';
import { Users, Plus, ChevronRight, Loader2, Trash2 } from 'lucide-react';
import { motion } from 'motion/react';

export const ClassSelection: React.FC = () => {
  const navigate = useNavigate();
  const setCounsellorClass = useAuthStore(state => state.setCounsellorClass);
  const counsellorEmail = useAuthStore(state => state.counsellorEmail);
  
  const { classes, fetchClasses, createClass, deleteClass } = useClassStore();
  const [newClass, setNewClass] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);

  useEffect(() => {
    if (counsellorEmail) {
      fetchClasses(counsellorEmail).then(() => setIsLoading(false));
    } else {
      setIsLoading(false);
    }
  }, [counsellorEmail, fetchClasses]);

  const handleSelectClass = (className: string) => {
    setCounsellorClass(className);
    navigate('/counsellor');
  };

  const handleCreateClass = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newClass.trim() || !counsellorEmail) return;
    setIsCreating(true);
    
    const created = await createClass(newClass.trim(), counsellorEmail);
    setIsCreating(false);
    
    if (created) {
      setCounsellorClass(created.name);
      navigate('/counsellor');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-950 flex flex-col items-center justify-center p-8 transition-colors">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-lg space-y-8"
      >
        <div className="text-center">
          <div className="w-16 h-16 bg-white dark:bg-slate-900 rounded-2xl shadow-sm dark:border dark:border-slate-800 mx-auto flex items-center justify-center mb-6">
            <Users className="w-8 h-8 text-indigo-600 dark:text-indigo-400" />
          </div>
          <h1 className="text-3xl font-semibold text-gray-900 dark:text-slate-50 tracking-tight">Select Class</h1>
          <p className="text-gray-500 dark:text-slate-400 mt-2">Logged in as {counsellorEmail}. Please select a class to manage.</p>
        </div>

        <Card className="shadow-sm border-gray-200/60 dark:border-slate-800">
          <CardHeader className="pb-4">
            <CardTitle className="text-lg">Existing Classes</CardTitle>
            <CardDescription>Select a class you are already managing.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {isLoading ? (
               <div className="flex justify-center p-4">
                 <Loader2 className="w-6 h-6 animate-spin text-indigo-600" />
               </div>
            ) : classes.length > 0 ? (
              classes.map((cls) => (
                <div key={cls.id} className="flex gap-2 w-full">
                  <Button
                    variant="outline"
                    className="flex-1 justify-between h-14 font-medium text-gray-700 dark:text-slate-200 hover:text-indigo-700 dark:hover:text-indigo-300 hover:border-indigo-200 dark:hover:border-indigo-800 hover:bg-indigo-50 dark:hover:bg-indigo-900/30"
                    onClick={() => handleSelectClass(cls.name)}
                  >
                    {cls.name}
                    <ChevronRight className="w-4 h-4 opacity-50" />
                  </Button>
                  <Button 
                    variant="outline" 
                    className="w-14 h-14 text-red-500 hover:text-red-600 hover:bg-red-50 hover:border-red-200 shrink-0"
                    onClick={(e) => { e.stopPropagation(); deleteClass(cls.id, cls.name); }}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              ))
            ) : (
               <div className="text-center text-sm text-gray-500 dark:text-slate-400 py-2">
                 You haven't created any classes yet.
               </div>
            )}
          </CardContent>
        </Card>

        <div className="relative flex items-center py-2">
          <div className="flex-grow border-t border-gray-200 dark:border-slate-800"></div>
          <span className="flex-shrink-0 mx-4 text-gray-400 dark:text-slate-500 text-sm font-medium">OR CREATE NEW</span>
          <div className="flex-grow border-t border-gray-200 dark:border-slate-800"></div>
        </div>

        <Card className="shadow-sm border-gray-200/60 dark:border-slate-800">
          <CardContent className="p-6">
            <form onSubmit={handleCreateClass} className="flex gap-3">
              <input 
                type="text" 
                required
                value={newClass}
                onChange={(e) => setNewClass(e.target.value)}
                placeholder="e.g. Data Science 2026 Cohort"
                className="flex-1 px-4 py-2 bg-transparent border border-gray-300 dark:border-slate-700 dark:text-slate-100 rounded-lg focus:ring-2 focus:ring-indigo-600 dark:focus:ring-indigo-500 focus:border-transparent outline-none"
              />
              <Button type="submit" disabled={isCreating} className="bg-gray-900 dark:bg-slate-700 hover:bg-gray-800 dark:hover:bg-slate-600 shrink-0">
                {isCreating ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Plus className="w-4 h-4 mr-2" />}
                Create
              </Button>
            </form>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
};
