import React, { useState, useEffect } from 'react';
import Papa from 'papaparse';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/src/components/ui/Card';
import { Button } from '@/src/components/ui/Button';
import { Cpu, BrainCircuit, Activity, BarChart as ChartIcon, BookOpen, Heart, DollarSign, Upload, Download, Table as TableIcon } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { predictRisk, initializeMLModel, retrainMLModel, StudentFeatures, TrainingHistoryMetrics } from '@/src/lib/ml';
import { cn } from '@/src/lib/utils';
import { Badge } from '@/src/components/ui/Badge';

export const MLPredictor: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'manual' | 'batch'>('manual');
  const [batchResults, setBatchResults] = useState<any[]>([]);
  const [isInitializing, setIsInitializing] = useState(true);
  const [isPredicting, setIsPredicting] = useState(false);
  const [result, setResult] = useState<{ riskScore: number; riskLevel: string; classProbabilities?: any } | null>(null);
  const [history, setHistory] = useState<TrainingHistoryMetrics[]>([]);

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
    initializeMLModel().then((metrics) => {
      setHistory(metrics);
      setIsInitializing(false);
    });
  }, []);

  const handlePredict = async () => {
    setIsPredicting(true);
    await new Promise(r => setTimeout(r, 600)); // Delay for UX
    const prediction = await predictRisk(features);
    setResult(prediction);
    setIsPredicting(false);
  };

  const handleRetrain = async () => {
    setIsInitializing(true);
    setResult(null);
    setBatchResults([]);
    const metrics = await retrainMLModel();
    setHistory(metrics);
    setIsInitializing(false);
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsPredicting(true);

    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      transformHeader: (header) => header.trim(),
      complete: async (results) => {
        const parsedData = results.data;
        const predictions = [];
        
        for (const row of parsedData as any[]) {
           // Skip empty or invalid rows
           if (!row || Object.keys(row).length < 3) continue;

           const getStr = (searchKeys: string[], fallback: string) => {
             const keys = Object.keys(row);
             for (const searchKey of searchKeys) {
                 const normalizedSearch = searchKey.replace(/[^a-zA-Z0-9]/g, '').toLowerCase();
                 const exactKey = keys.find(k => k.replace(/[^a-zA-Z0-9]/g, '').toLowerCase() === normalizedSearch);
                 if (exactKey && row[exactKey] !== undefined && row[exactKey] !== null && row[exactKey] !== '') {
                     return String(row[exactKey]).trim();
                 }
             }
             return fallback;
           };

           const getNum = (searchKeys: string[], fallback: number) => {
             const keys = Object.keys(row);
             for (const searchKey of searchKeys) {
                 const normalizedSearch = searchKey.replace(/[^a-zA-Z0-9]/g, '').toLowerCase();
                 const exactKey = keys.find(k => k.replace(/[^a-zA-Z0-9]/g, '').toLowerCase() === normalizedSearch);
                 if (exactKey) {
                     const val = row[exactKey];
                     if (val === undefined || val === null || val === '') continue;
                     
                     let parsed: number;
                     if (typeof val === 'string') {
                         const cleaned = val.replace(/[^0-9.-]/g, '');
                         if (cleaned === '') continue;
                         parsed = Number(cleaned);
                     } else {
                         parsed = Number(val);
                     }
                     if (!isNaN(parsed)) return parsed;
                 }
             }
             return fallback;
           };

           const f: StudentFeatures = {
              attendancePercentage: getNum(['Attendance_Percentage', 'Attendance', 'AttendancePercentage', 'Attendance %'], 0),
              internalMarks: getNum(['Internal_Marks', 'InternalMarks', 'Marks', 'Grades'], 0),
              backlogs: getNum(['Backlogs', 'Backlog'], 0),
              emotionalStatus: getNum(['Emotional_Status', 'EmotionalStatus', 'Emotion', 'Emotional Status'], 5), // default to neutral
              stressLevel: getNum(['Stress_Level', 'StressLevel', 'Stress', 'Stress Level'], 5),
              motivationLevel: getNum(['Motivation_Level', 'MotivationLevel', 'Motivation', 'Motivation Level'], 5),
              mentalHealthHistory: getNum(['Mental_Health_History', 'MentalHealthHistory', 'Mental Health', 'Mental Health History', 'MentalHealth'], 0),
              familyStatus: getNum(['Family_Status', 'FamilyStatus', 'Family Status'], 0),
              financialStatus: getNum(['Financial_Status', 'FinancialStatus', 'Financial Status', 'Financial'], 0),
              scholarshipStatus: getNum(['Scholarship_Status', 'ScholarshipStatus', 'Scholarship Status', 'Scholarship'], 0),
           };
           
           const id = getStr(['Student_ID', 'StudentID', 'Student ID', 'ID', 'Student'], 'Unknown');
           const p = await predictRisk(f);
           predictions.push({
              id: id,
              ...p
           });
        }
        setBatchResults(predictions);
        setIsPredicting(false);
      }
    });
  };

  const downloadTemplate = () => {
      const headers = "Student_ID,Attendance_Percentage,Internal_Marks,Backlogs,Emotional_Status,Stress_Level,Motivation_Level,Mental_Health_History,Family_Status,Financial_Status,Scholarship_Status\nSTU-001,85,75,0,7,4,8,0,0,0,1";
      const blob = new Blob([headers], { type: 'text/csv' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'ml_predictor_template.csv';
      a.click();
  };

  const getRiskColor = (level: string) => {
    if (level === 'high-risk') return 'text-rose-600';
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
          Using a deep neural network built with TensorFlow.js (Multi-Layer Perceptron), this model learned from the refined dataset features. It calculates probabilities across Safe (0) and High Risk (1) categories.
        </p>
      </div>

      <div className="flex border-b border-gray-200">
        <button 
          onClick={() => setActiveTab('manual')}
          className={cn("px-6 py-3 font-medium text-sm transition-colors", activeTab === 'manual' ? "border-b-2 border-indigo-600 text-indigo-600" : "text-gray-500 hover:text-gray-700")}
        >
          Single Evaluation
        </button>
        <button 
          onClick={() => setActiveTab('batch')}
          className={cn("px-6 py-3 font-medium text-sm transition-colors", activeTab === 'batch' ? "border-b-2 border-indigo-600 text-indigo-600" : "text-gray-500 hover:text-gray-700")}
        >
          Batch CSV Upload
        </button>
      </div>

      {activeTab === 'manual' && (
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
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
                     disabled={isInitializing || isPredicting}
                  >
                     <Cpu className="w-5 h-5 mr-2" />
                     {isInitializing ? 'Model Initializing...' : isPredicting ? 'Running Neural Net Inference...' : 'Predict Dropout Risk'}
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
                        stroke={result.riskLevel === 'high-risk' ? '#ef4444' : '#10b981'} 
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
                      {result.riskLevel === 'high-risk' ? 'High Risk (1)' : 'Safe (0)'}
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
                           <div className="flex justify-between text-xs mb-1"><span className="text-rose-700 font-medium">Class 1: High Risk</span><span className="font-bold">{result.classProbabilities.highRisk}%</span></div>
                           <div className="h-1.5 w-full bg-gray-100 rounded-full overflow-hidden"><div className="h-full bg-rose-500" style={{ width: `${result.classProbabilities.highRisk}%` }} /></div>
                        </div>
                     </div>
                  )}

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
      )}

      {activeTab === 'batch' && (
        <div className="space-y-6">
          <Card className="shadow-sm border-indigo-100/50">
            <CardHeader className="bg-indigo-50/30 border-b border-indigo-100/50">
              <CardTitle className="text-lg">Batch Prediction Data Format (CSV)</CardTitle>
              <CardDescription>Upload a CSV file containing your student data to generate risk predictions in bulk.</CardDescription>
            </CardHeader>
            <CardContent className="p-6 space-y-6">
              
              <div className="bg-blue-50/50 p-4 rounded-lg border border-blue-100">
                <h4 className="font-semibold text-blue-900 mb-2">Required Columns &amp; Format:</h4>
                <ul className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2 text-sm text-blue-800">
                  <li><code className="bg-white px-1 py-0.5 rounded border border-blue-100 text-blue-900 font-bold">Student_ID</code>: String/Number</li>
                  <li><code className="bg-white px-1 py-0.5 rounded border border-blue-100 text-blue-900 font-bold">Attendance_Percentage</code>: 0-100</li>
                  <li><code className="bg-white px-1 py-0.5 rounded border border-blue-100 text-blue-900 font-bold">Internal_Marks</code>: 0-100</li>
                  <li><code className="bg-white px-1 py-0.5 rounded border border-blue-100 text-blue-900 font-bold">Backlogs</code>: 0-10</li>
                  <li><code className="bg-white px-1 py-0.5 rounded border border-blue-100 text-blue-900 font-bold">Emotional_Status</code>: 1-10</li>
                  <li><code className="bg-white px-1 py-0.5 rounded border border-blue-100 text-blue-900 font-bold">Stress_Level</code>: 1-10</li>
                  <li><code className="bg-white px-1 py-0.5 rounded border border-blue-100 text-blue-900 font-bold">Motivation_Level</code>: 1-10</li>
                  <li><code className="bg-white px-1 py-0.5 rounded border border-blue-100 text-blue-900 font-bold">Mental_Health_History</code>: 0 (No), 1 (Yes)</li>
                  <li><code className="bg-white px-1 py-0.5 rounded border border-blue-100 text-blue-900 font-bold">Family_Status</code>: 0 (Stable), 1 (Issues)</li>
                  <li><code className="bg-white px-1 py-0.5 rounded border border-blue-100 text-blue-900 font-bold">Financial_Status</code>: 0 (Good), 1 (Struggling)</li>
                  <li><code className="bg-white px-1 py-0.5 rounded border border-blue-100 text-blue-900 font-bold">Scholarship_Status</code>: 0 (No), 1 (Yes)</li>
                </ul>
              </div>

              <div className="flex gap-4 items-center">
                <Button variant="outline" onClick={downloadTemplate}>
                  <Download className="w-4 h-4 mr-2" />
                  Download CSV Template
                </Button>
                <div className="relative">
                  <input 
                    type="file" 
                    accept=".csv"
                    id="csv-upload"
                    onChange={handleFileUpload}
                    disabled={isInitializing || isPredicting}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed"
                  />
                  <Button className="bg-indigo-600 hover:bg-indigo-700 pointer-events-none" disabled={isInitializing || isPredicting}>
                    <Upload className="w-4 h-4 mr-2" />
                    {isPredicting ? 'Processing Data...' : 'Upload Dataset'}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {batchResults.length > 0 && (
            <Card className="shadow-sm">
              <CardHeader>
                 <CardTitle className="text-lg flex items-center gap-2">
                   <TableIcon className="w-5 h-5 text-indigo-500" />
                   Batch Processing Results
                 </CardTitle>
              </CardHeader>
              <CardContent>
                 <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left border-collapse">
                       <thead>
                          <tr className="bg-gray-50 border-y border-gray-200">
                             <th className="px-4 py-3 font-medium text-gray-900">Student ID</th>
                             <th className="px-4 py-3 font-medium text-gray-900">Risk Class</th>
                             <th className="px-4 py-3 font-medium text-gray-900">Risk Score</th>
                             <th className="px-4 py-3 font-medium text-gray-900">Predicted State</th>
                          </tr>
                       </thead>
                       <tbody className="divide-y divide-gray-100">
                          {batchResults.map((r, i) => (
                             <tr key={i} className="hover:bg-gray-50/50">
                                <td className="px-4 py-3 font-medium text-gray-900">{r.id}</td>
                                <td className="px-4 py-3">
                                   <Badge className={cn(
                                      r.riskLevel === 'high-risk' ? 'bg-rose-100 text-rose-700 hover:bg-rose-100' :
                                      'bg-emerald-100 text-emerald-700 hover:bg-emerald-100'
                                   )}>
                                      {r.riskLevel === 'high-risk' ? 'High Risk (1)' : 'Safe (0)'}
                                   </Badge>
                                </td>
                                <td className="px-4 py-3 font-medium">{r.riskScore}%</td>
                                <td className="px-4 py-3 w-64">
                                   <div className="flex items-center gap-2">
                                      <div className="h-2 w-full bg-gray-100 rounded-full overflow-hidden">
                                         <div className={cn("h-full", 
                                            r.riskLevel === 'high-risk' ? 'bg-rose-500' :
                                            'bg-emerald-500'
                                         )} style={{width: `${r.riskScore}%`}}></div>
                                      </div>
                                   </div>
                                </td>
                             </tr>
                          ))}
                       </tbody>
                    </table>
                 </div>
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {activeTab === 'manual' && history.length > 0 && !isInitializing && (
        <Card className="shadow-sm border-indigo-100/50">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-lg flex items-center gap-2"><ChartIcon className="w-5 h-5 text-indigo-500"/> Model Training History</CardTitle>
              <CardDescription className="mt-1">Epoch-by-epoch learning curve with the newly generated robust synthetic dataset.</CardDescription>
            </div>
            <Button variant="outline" size="sm" onClick={handleRetrain} disabled={isInitializing}>
               <Cpu className="w-4 h-4 mr-2" />
               Retrain Model
            </Button>
          </CardHeader>
          <CardContent className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={history} margin={{ top: 20, right: 30, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                <XAxis dataKey="epoch" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#6B7280' }} dy={10} name="Epoch" />
                <YAxis yAxisId="left" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#6B7280' }} />
                <YAxis yAxisId="right" orientation="right" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#6B7280' }} domain={[0, 1]} />
                <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                <Line yAxisId="left" type="monotone" dataKey="loss" stroke="#ef4444" strokeWidth={2} dot={false} name="Loss" />
                <Line yAxisId="right" type="monotone" dataKey="accuracy" stroke="#10b981" strokeWidth={2} dot={false} name="Accuracy" />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}
    </div>
  );
};
