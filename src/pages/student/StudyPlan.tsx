import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/src/components/ui/Card';
import { Badge } from '@/src/components/ui/Badge';
import { Button } from '@/src/components/ui/Button';
import { Clock, CheckCircle2, Circle, Timer, Plus, X, Play, Pause, RotateCcw, Trash2 } from 'lucide-react';
import { cn } from '@/src/lib/utils';
import { useStudyStore, StudyTask, StudyGoal } from '@/src/store/studyStore';

export const StudyPlan: React.FC = () => {
  const { schedule, goals, toggleTaskCompletion, updateGoalProgress, addGoal, addTask, deleteTask, deleteGoal, fetchTasks, fetchGoals } = useStudyStore();
  const [showTimer, setShowTimer] = useState(false);
  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const [isActive, setIsActive] = useState(false);
  
  useEffect(() => {
    fetchTasks();
    fetchGoals();
  }, [fetchTasks, fetchGoals]);
  
  const [newGoalTitle, setNewGoalTitle] = useState('');
  
  const completedTasks = schedule.filter(t => t.completed).length;
  const totalTasks = schedule.length;
  const progressPercent = totalTasks === 0 ? 0 : Math.round((completedTasks / totalTasks) * 100);

  useEffect(() => {
    let interval: any = null;
    if (isActive && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft(timeLeft => timeLeft - 1);
      }, 1000);
    } else if (timeLeft === 0) {
      setIsActive(false);
    }
    return () => clearInterval(interval);
  }, [isActive, timeLeft]);

  const toggleTimer = () => setIsActive(!isActive);
  const resetTimer = () => { setIsActive(false); setTimeLeft(25 * 60); };
  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const handleAddGoal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGoalTitle.trim()) return;
    addGoal({ id: `g-${Date.now()}`, title: newGoalTitle, progress: 0 });
    setNewGoalTitle('');
  };

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8 relative">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-2xl font-semibold text-gray-900 tracking-tight">Study Plan</h2>
          <p className="text-gray-500 mt-1">Your personalized academic schedule and goals.</p>
        </div>
        <Button className="gap-2 bg-indigo-600 hover:bg-indigo-700 text-white" onClick={() => setShowTimer(true)}>
          <Timer className="w-4 h-4" /> Start Focus Session
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card className="shadow-sm">
            <CardHeader className="flex flex-row justify-between items-center">
              <div>
                <CardTitle>Today's Schedule</CardTitle>
                <CardDescription>Click a task to mark it as completed</CardDescription>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              {schedule.length === 0 ? (
                 <p className="text-gray-500 text-sm text-center py-8">No tasks scheduled. Ask the AI Counsellor to generate a study plan!</p>
              ) : (
                 schedule.map((item) => (
                   <div 
                     key={item.id} 
                     onClick={() => toggleTaskCompletion(item.id)}
                     className={cn("flex items-start gap-4 p-4 rounded-xl border transition-all cursor-pointer hover:shadow-sm", item.completed ? "bg-gray-50 border-gray-200" : "bg-white border-gray-200")}
                   >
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
                         <div className="flex gap-2 items-center">
                           <Badge variant={item.type === 'Self Study' ? 'warning' : 'default'} className="text-[10px] uppercase tracking-wider">{item.type}</Badge>
                           <Button 
                             variant="ghost" 
                             size="icon" 
                             className="h-6 w-6 text-red-400 hover:text-red-600 hover:bg-red-50 -mr-2"
                             onClick={(e) => { e.stopPropagation(); deleteTask(item.id); }}
                           >
                             <Trash2 className="w-3.5 h-3.5" />
                           </Button>
                         </div>
                       </div>
                       <div className="flex items-center gap-4 text-xs font-medium text-gray-500">
                         <span className="flex items-center gap-1.5"><Clock className="w-3.5 h-3.5" /> {item.time}</span>
                         <span className="flex items-center gap-1.5"><Timer className="w-3.5 h-3.5" /> {item.duration}</span>
                         {item.aiSuggested && <span className="text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full flex items-center gap-1 border border-indigo-100"><span className="w-1.5 h-1.5 rounded-full bg-indigo-500 shrink-0"></span> AI Generated</span>}
                       </div>
                     </div>
                   </div>
                 ))
              )}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card className="shadow-sm">
            <CardHeader>
              <CardTitle>Daily Progress</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col items-center justify-center py-4">
                <div className="relative w-32 h-32 flex items-center justify-center">
                  <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                    <circle cx="50" cy="50" r="45" fill="none" stroke="#F3F4F6" strokeWidth="8" />
                    <circle 
                       cx="50" cy="50" r="45" fill="none" 
                       stroke="#4f46e5" strokeWidth="8" strokeDasharray="283" 
                       strokeDashoffset={283 - (283 * progressPercent / 100)} 
                       strokeLinecap="round" 
                       className="transition-all duration-1000 ease-in-out"
                    />
                  </svg>
                  <div className="absolute flex flex-col items-center">
                    <span className="text-3xl font-bold text-gray-900">{progressPercent}%</span>
                  </div>
                </div>
                <p className="text-sm text-gray-500 mt-4 text-center font-medium">{completedTasks} of {totalTasks} tasks completed today</p>
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-sm">
            <CardHeader className="pb-2 flex flex-row items-center justify-between">
              <CardTitle>Goals</CardTitle>
            </CardHeader>
            <CardContent className="space-y-5 pt-2">
              <form onSubmit={handleAddGoal} className="flex gap-2">
                 <input 
                    type="text" 
                    placeholder="New goal..." 
                    className="flex-1 text-sm px-3 py-1.5 border border-gray-200 rounded-md focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    value={newGoalTitle}
                    onChange={e => setNewGoalTitle(e.target.value)}
                 />
                 <Button type="submit" size="sm" variant="outline" className="px-2"><Plus className="w-4 h-4" /></Button>
              </form>

              {goals.map((goal) => (
                <div key={goal.id} className="space-y-1.5">
                  <div className="flex justify-between items-center text-sm">
                    <span className="font-medium text-gray-700">{goal.title}</span>
                    <div className="flex items-center gap-3">
                      <span className="text-gray-500 font-medium">{goal.progress}%</span>
                      <button 
                        onClick={() => deleteGoal(goal.id)}
                        className="text-red-400 hover:text-red-600 focus:outline-none"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  <input 
                     type="range" 
                     min="0" max="100" 
                     value={goal.progress} 
                     onChange={(e) => updateGoalProgress(goal.id, parseInt(e.target.value))}
                     className="w-full accent-indigo-600 h-1.5 bg-gray-100 rounded-lg appearance-none cursor-pointer" 
                  />
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Timer Modal */}
      {showTimer && (
         <div className="fixed inset-0 bg-gray-900/40 backdrop-blur-sm z-50 flex items-center justify-center">
            <div className="bg-white rounded-2xl p-8 max-w-sm w-full shadow-2xl relative">
               <button onClick={() => setShowTimer(false)} className="absolute right-4 top-4 text-gray-400 hover:text-gray-600">
                  <X className="w-5 h-5" />
               </button>
               <div className="text-center space-y-6">
                  <div>
                     <h3 className="text-xl font-bold text-gray-900">Focus Session</h3>
                     <p className="text-gray-500 text-sm mt-1">Pomodoro Technique</p>
                  </div>
                  <div className="text-7xl font-bold text-indigo-600 tracking-tighter tabular-nums py-4">
                     {formatTime(timeLeft)}
                  </div>
                  <div className="flex justify-center gap-4">
                     <Button size="lg" onClick={toggleTimer} className={cn("w-32", isActive ? "bg-amber-500 hover:bg-amber-600" : "bg-indigo-600 hover:bg-indigo-700 text-white")}>
                        {isActive ? <><Pause className="w-4 h-4 mr-2" /> Pause</> : <><Play className="w-4 h-4 mr-2" /> Start</>}
                     </Button>
                     <Button size="lg" variant="outline" onClick={resetTimer} className="px-4">
                        <RotateCcw className="w-4 h-4" />
                     </Button>
                  </div>
               </div>
            </div>
         </div>
      )}
    </div>
  );
};
