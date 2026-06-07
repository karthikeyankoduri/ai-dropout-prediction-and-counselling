import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/src/components/ui/Card';
import { Button } from '@/src/components/ui/Button';
import { Cpu, BrainCircuit, Activity, BarChart as ChartIcon, BookOpen, Heart, DollarSign } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { predictRisk, initializeMLModel, retrainMLModel, StudentFeatures, TrainingHistoryMetrics } from '@/src/lib/ml';
import { cn } from '@/src/lib/utils';
import { Badge } from '@/src/components/ui/Badge';
import { useStudentStore } from '@/src/store/studentStore';
import { useAuthStore } from '@/src/store/authStore';

export const MLPredictor: React.FC = () => {
  const [isPredicting, setIsPredicting] = useState(false);
  const [result, setResult] = useState<{ riskScore: number; riskLevel: string; classProbabilities?: any } | null>(null);
  
  const setStudents = useStudentStore(state => state.setStudents);
  const addStudent = useStudentStore(state => state.addStudent);
  const counsellorClass = useAuthStore(state => state.counsellorClass);
  const [isSaving, setIsSaving] = useState(false);

  const [features, setFeatures] = useState<StudentFeatures>({
    attendancePercentage: 75,
    internalMarks: 65,
    backlogs: 0,
    emotionalStatus: 5,
    stressLevel: 5,
    motivationLevel: 5,
    mentalHealthHistory: 0,
    familyStatus: 0,
    financialStatus: 0,
    scholarshipStatus: 0,
  });

  useEffect(() => {
    initializeMLModel().catch(console.error);
  }, []);

  const handlePredict = async () => {
    setIsPredicting(true);
    await new Promise(r => setTimeout(r, 600)); // Delay for UX
    const prediction = await predictRisk(features);
    setResult(prediction);
    setIsPredicting(false);
  };

  const handleRetrain = async () => {
    // Retraining is now done offline
  };

  const handleSaveStudent = async () => {
    if (!result) return;
    setIsSaving(true);
    try {
      await addStudent({
        id: `manual`, // Will be stripped in studentStore
        name: `Manual Entry - ${Math.floor(Math.random() * 1000)}`,
        risk: result.riskLevel as 'safe' | 'at-risk' | 'high-risk',
        gpa: Number((features.internalMarks / 100 * 4.0).toFixed(2)),
        attendance: `${features.attendancePercentage}%`,
        program: counsellorClass || 'Manual Analysis',
        year: 'N/A',
        lastInteraction: 'Just now',
        stress: features.stressLevel * 10,
        trend: 'New',
        riskScore: result.riskScore,
        features: features
      });
      alert('Student saved to database successfully!');
    } catch (err) {
      console.error(err);
      alert('Failed to save student.');
    } finally {
      setIsSaving(false);
    }
  };



  const getRiskColor = (level: string) => {
    if (level === 'high-risk') return 'text-rose-600';
    if (level === 'at-risk') return 'text-amber-500';
    return 'text-emerald-600';
  };

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      <div>
        <h2 className="text-2xl font-semibold text-gray-900 tracking-tight flex items-center gap-3">
          <Cpu className="w-6 h-6 text-indigo-600" />
          Neural Network Predictor
        </h2>
        <p className="text-gray-500 mt-1 max-w-3xl">
          Using a pre-trained XGBoost model served via ONNX Runtime Web. It calculates probabilities across Safe (0), At Risk (1), and High Risk (2) categories instantly.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mt-8">
        <div className="lg:col-span-2 space-y-6">
          <Card className="shadow-sm border-indigo-100/50">
            <CardHeader className="bg-indigo-50/30 pb-4 border-b border-indigo-100/50">
              <CardTitle className="text-lg">Student Parameters</CardTitle>
              <CardDescription>Adjust the simulated dataset features.</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
               <div className="grid grid-cols-1 md:grid-cols-3 gap-x-0 gap-y-0 text-sm">
                  
                  {/* Academic Features */}
                  <div className="p-6 border-b md:border-r md:border-b-0 border-gray-100 space-y-6">
                     <h3 className="font-semibold text-gray-900 flex items-center gap-2 mb-4"><BookOpen className="w-4 h-4" /> Academic</h3>
                     
                     <div className="space-y-1">
                        <div className="flex justify-between"><label className="font-medium text-gray-700">Attendance %</label><span className="font-bold">{features.attendancePercentage}%</span></div>
                        <input type="range" min="0" max="100" value={features.attendancePercentage} onChange={e => setFeatures({...features, attendancePercentage: parseInt(e.target.value)})} className="w-full accent-indigo-600" />
                     </div>
                     <div className="space-y-1">
                        <div className="flex justify-between"><label className="font-medium text-gray-700">Internal Marks %</label><span className="font-bold">{features.internalMarks}%</span></div>
                        <input type="range" min="0" max="100" value={features.internalMarks} onChange={e => setFeatures({...features, internalMarks: parseInt(e.target.value)})} className="w-full accent-indigo-600" />
                     </div>
                     <div className="space-y-1">
                        <div className="flex justify-between"><label className="font-medium text-gray-700">Backlogs</label><span className="font-bold">{features.backlogs}</span></div>
                        <input type="range" min="0" max="10" value={features.backlogs} onChange={e => setFeatures({...features, backlogs: parseInt(e.target.value)})} className="w-full accent-indigo-600" />
                     </div>
                  </div>

                  {/* Emotional Features */}
                  <div className="p-6 border-b md:border-r md:border-b-0 border-gray-100 space-y-6">
                     <h3 className="font-semibold text-gray-900 flex items-center gap-2 mb-4"><Heart className="w-4 h-4" /> Emotional</h3>
                     
                     <div className="space-y-1">
                        <div className="flex justify-between"><label className="font-medium text-gray-700">Emotion (1-10)</label><span className="font-bold">{features.emotionalStatus}</span></div>
                        <input type="range" min="1" max="10" value={features.emotionalStatus} onChange={e => setFeatures({...features, emotionalStatus: parseInt(e.target.value)})} className="w-full accent-indigo-600" />
                     </div>
                     <div className="space-y-1">
                        <div className="flex justify-between"><label className="font-medium text-gray-700">Stress Level (1-10)</label><span className="font-bold">{features.stressLevel}</span></div>
                        <input type="range" min="1" max="10" value={features.stressLevel} onChange={e => setFeatures({...features, stressLevel: parseInt(e.target.value)})} className="w-full accent-indigo-600" />
                     </div>
                     <div className="space-y-1">
                        <div className="flex justify-between"><label className="font-medium text-gray-700">Motivation (1-10)</label><span className="font-bold">{features.motivationLevel}</span></div>
                        <input type="range" min="1" max="10" value={features.motivationLevel} onChange={e => setFeatures({...features, motivationLevel: parseInt(e.target.value)})} className="w-full accent-indigo-600" />
                     </div>
                     <div className="space-y-2">
                        <label className="font-medium text-gray-700 border-b border-white block pb-0">Mental Health</label>
                        <select className="w-full px-2 py-1.5 border rounded bg-white text-xs" value={features.mentalHealthHistory} onChange={(e) => setFeatures({...features, mentalHealthHistory: parseInt(e.target.value)})}>
                           <option value={0}>No History</option>
                           <option value={1}>Has History</option>
                        </select>
                     </div>
                  </div>

                  {/* Financial & Family */}
                  <div className="p-6 space-y-6">
                     <h3 className="font-semibold text-gray-900 flex items-center gap-2 mb-4"><DollarSign className="w-4 h-4" /> Financial/Family</h3>
                     
                     <div className="space-y-2">
                        <label className="font-medium text-gray-700 block">Financial Status</label>
                        <select className="w-full px-2 py-1.5 border rounded bg-white text-xs" value={features.financialStatus} onChange={(e) => setFeatures({...features, financialStatus: parseInt(e.target.value)})}>
                           <option value={0}>Good/Stable</option>
                           <option value={1}>Struggling</option>
                        </select>
                     </div>
                     <div className="space-y-2">
                        <label className="font-medium text-gray-700 block">Scholarship</label>
                        <select className="w-full px-2 py-1.5 border rounded bg-white text-xs" value={features.scholarshipStatus} onChange={(e) => setFeatures({...features, scholarshipStatus: parseInt(e.target.value)})}>
                           <option value={0}>No</option>
                           <option value={1}>Yes</option>
                        </select>
                     </div>
                     <div className="space-y-2">
                        <label className="font-medium text-gray-700 block">Family Status</label>
                        <select className="w-full px-2 py-1.5 border rounded bg-white text-xs" value={features.familyStatus} onChange={(e) => setFeatures({...features, familyStatus: parseInt(e.target.value)})}>
                           <option value={0}>Stable</option>
                           <option value={1}>Issues reported</option>
                        </select>
                     </div>
                  </div>

               </div>
               <div className="p-6 border-t border-gray-100 bg-gray-50/50">
                  <Button 
                     className="w-full bg-indigo-600 hover:bg-indigo-700 h-12 text-base font-semibold"
                     onClick={handlePredict}
                     disabled={isPredicting}
                  >
                     <Cpu className="w-5 h-5 mr-2" />
                     {isPredicting ? 'Running XGBoost Inference...' : 'Predict Dropout Risk'}
                  </Button>
               </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card className="h-max shadow-sm">
            <CardHeader className="pb-2">
              <CardTitle className="text-lg">Classification Output</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col items-center justify-center p-8">
              {result ? (
                <div className="text-center space-y-6 w-full">
                  <div className="relative w-40 h-40 mx-auto flex items-center justify-center">
                    <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                      <circle cx="50" cy="50" r="45" fill="none" stroke="#F3F4F6" strokeWidth="8" />
                      <circle 
                        cx="50" cy="50" r="45" fill="none" 
                        stroke={result.riskLevel === 'high-risk' ? '#ef4444' : result.riskLevel === 'at-risk' ? '#f59e0b' : '#10b981'} 
                        strokeWidth="8" strokeDasharray="283" strokeDashoffset={283 - (283 * result.riskScore / 100)} strokeLinecap="round" 
                      />
                    </svg>
                    <div className="absolute flex flex-col items-center">
                      <span className={cn("text-5xl font-bold tracking-tighter", getRiskColor(result.riskLevel))}>
                        {result.riskScore}%
                      </span>
                    </div>
                  </div>
                  <div>
                    <h3 className="text-xl font-semibold text-gray-900 mb-1">
                      {result.riskLevel === 'high-risk' ? 'High Risk (2)' : result.riskLevel === 'at-risk' ? 'At Risk (1)' : 'Safe (0)'}
                    </h3>
                    <p className="text-gray-500 text-sm">
                      Model confidence for predicted class.
                    </p>
                  </div>

                  {result.classProbabilities && (
                     <div className="mt-6 space-y-3 pt-6 border-t border-gray-100 w-full text-left">
                        <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Multi-Class Distribution (Softmax)</p>
                        
                        <div>
                           <div className="flex justify-between text-xs mb-1"><span className="text-emerald-700 font-medium">Class 0: Safe</span><span className="font-bold">{result.classProbabilities.safe}%</span></div>
                           <div className="h-1.5 w-full bg-gray-100 rounded-full overflow-hidden"><div className="h-full bg-emerald-500" style={{ width: `${result.classProbabilities.safe}%` }} /></div>
                        </div>
                        <div>
                           <div className="flex justify-between text-xs mb-1"><span className="text-amber-600 font-medium">Class 1: At Risk</span><span className="font-bold">{result.classProbabilities.atRisk}%</span></div>
                           <div className="h-1.5 w-full bg-gray-100 rounded-full overflow-hidden"><div className="h-full bg-amber-500" style={{ width: `${result.classProbabilities.atRisk}%` }} /></div>
                        </div>
                        <div>
                           <div className="flex justify-between text-xs mb-1"><span className="text-rose-700 font-medium">Class 2: High Risk</span><span className="font-bold">{result.classProbabilities.highRisk}%</span></div>
                           <div className="h-1.5 w-full bg-gray-100 rounded-full overflow-hidden"><div className="h-full bg-rose-500" style={{ width: `${result.classProbabilities.highRisk}%` }} /></div>
                        </div>
                     </div>
                  )}

                  <div className="mt-6 pt-6 border-t border-gray-100 w-full text-center">
                    <Button 
                      variant="outline"
                      className="w-full font-semibold border-indigo-200 text-indigo-700 hover:bg-indigo-50"
                      onClick={handleSaveStudent}
                      disabled={isSaving}
                    >
                      {isSaving ? 'Saving to Database...' : 'Save Student to Database'}
                    </Button>
                  </div>

                </div>
              ) : (
                <div className="text-center text-gray-400 space-y-3 py-10">
                  <BrainCircuit className="w-16 h-16 mx-auto opacity-20" />
                  <p>Awaiting parameters.</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>


    </div>
  );
};
