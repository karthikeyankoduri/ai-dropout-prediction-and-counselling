import React, { useCallback, useState, useEffect } from 'react';
import Papa from 'papaparse';
import * as XLSX from 'xlsx';
import { Card, CardContent, CardHeader, CardTitle } from '@/src/components/ui/Card';
import { Button } from '@/src/components/ui/Button';
import { useCsvStore, CSVStudentData } from '@/src/store/csvStore';
import { UploadCloud, CheckCircle2, AlertCircle, Trash2 } from 'lucide-react';
import { db } from '@/src/lib/firebase';
import { collection, doc, writeBatch, deleteDoc, query, where, getDocs } from 'firebase/firestore';
import { useAuthStore } from '@/src/store/authStore';
import { useStudentStore } from '@/src/store/studentStore';
import { predictRisk, StudentFeatures } from '@/src/lib/ml';
import { Download } from 'lucide-react';

export const StudentsData: React.FC = () => {
  const { csvData, setCsvData } = useCsvStore();
  const counsellorClass = useAuthStore(state => state.counsellorClass);
  const [dragActive, setDragActive] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);
  const [isFetching, setIsFetching] = useState(false);
  const { setStudents } = useStudentStore();
  const [isProcessing, setIsProcessing] = useState(false);

  const fetchStudents = useStudentStore(state => state.fetchStudents);

  useEffect(() => {
    const fetchFromFirebase = async () => {
      if (!counsellorClass) return;
      setIsFetching(true);
      try {
        const q = query(collection(db, 'students_data'), where('class_name', '==', counsellorClass));
        const snapshot = await getDocs(q);
        const data: CSVStudentData[] = [];
        snapshot.forEach(doc => {
          const d = doc.data();
          data.push({
            studentId: d.student_id,
            name: d.name,
            class: d.class_name,
            year: d.academic_year,
            subject1: d.subject1,
            subject2: d.subject2,
            subject3: d.subject3,
            subject4: d.subject4,
            subject5: d.subject5,
            cgpa: d.cgpa,
            assignmentsSubmitted: d.assignments_submitted
          });
        });
        setCsvData(data);
        // Also load ML-processed students so Dashboard/Students/Analytics pages are populated
        await fetchStudents();
      } catch (err) {
        console.error("Failed to load from firebase", err);
      } finally {
        setIsFetching(false);
      }
    };
    
    fetchFromFirebase();
  }, [counsellorClass, setCsvData, fetchStudents]);

  const syncToDatabase = async (inputData?: any) => {
    const dataToSync = Array.isArray(inputData) ? inputData : csvData;
    if (dataToSync.length === 0) return;
    
    setIsSyncing(true);
    setError(null);
    try {
      const chunkSize = 500;
      for (let i = 0; i < dataToSync.length; i += chunkSize) {
        const chunk = dataToSync.slice(i, i + chunkSize);
        const batch = writeBatch(db);
        
        chunk.forEach(student => {
          // Create a safe document ID by replacing invalid characters
          const safeId = String(student.studentId).replace(/[^a-zA-Z0-9-]/g, '_');
          const docRef = doc(db, 'students_data', safeId);
          batch.set(docRef, {
            student_id: student.studentId,
            name: student.name,
            class_name: student.class,
            academic_year: student.year,
            subject1: student.subject1,
            subject2: student.subject2,
            subject3: student.subject3,
            subject4: student.subject4,
            subject5: student.subject5,
            cgpa: student.cgpa,
            assignments_submitted: student.assignmentsSubmitted
          });
        });

        await batch.commit();
      }

      alert('Successfully synced data to Firestore!');
    } catch (err: any) {
      console.error(err);
      setError(`Database Sync Error: ${err.message}`);
    } finally {
      setIsSyncing(false);
    }
  };

  const handleDeleteRow = async (studentId: string) => {
    setCsvData(csvData.filter(s => s.studentId !== studentId));
    try {
      await deleteDoc(doc(db, 'students_data', studentId));
    } catch (err) {
      console.error("Failed to delete from DB", err);
    }
  };

  const handleClearAll = async () => {
    if (confirm("Are you sure you want to clear all data?")) {
      const ids = csvData.map(s => s.studentId);
      setCsvData([]);
      try {
        if (ids.length > 0) {
          const batch = writeBatch(db);
          ids.forEach(id => {
            batch.delete(doc(db, 'students_data', id));
          });
          await batch.commit();
        }
      } catch (err) {
        console.error("Failed to clear DB", err);
      }
    }
  };

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  }, []);

  const processData = async (data: any[]) => {
    setIsProcessing(true);
    // Helper to find a key in the row ignoring case and spaces/underscores
    const findValue = (row: any, searchKeys: string[]) => {
      const rowKeys = Object.keys(row);
      for (const searchKey of searchKeys) {
        const normalizedSearchKey = searchKey.toLowerCase().replace(/[^a-z0-9]/g, '');
        const matchedKey = rowKeys.find(k => k.toLowerCase().replace(/[^a-z0-9]/g, '') === normalizedSearchKey);
        if (matchedKey && row[matchedKey] !== undefined && row[matchedKey] !== null && row[matchedKey] !== '') {
          return row[matchedKey];
        }
      }
      return undefined;
    };

    // Helper to robustly parse numbers, handling commas and string formats like "85.5%"
    const parseNumber = (val: any) => {
      if (val === undefined || val === null || val === '') return 0;
      if (typeof val === 'number') return val;
      const cleaned = String(val).replace(/,/g, '.').replace(/[^0-9.-]/g, '');
      const parsed = parseFloat(cleaned);
      return isNaN(parsed) ? 0 : parsed;
    };

    // Transform and validate data if needed
    const mappedData: CSVStudentData[] = [];
    const predictions: any[] = [];

    for (let index = 0; index < data.length; index++) {
      const row = data[index];
      const studentId = findValue(row, ['studentid', 'student_id', 'id', 'rollno', 'rollnumber']);
      const name = findValue(row, ['name', 'studentname', 'student_name']);
      const cls = findValue(row, ['class', 'course', 'branch', 'department']);
      const year = findValue(row, ['year', 'semester', 'term']);
      const sub1 = findValue(row, ['subject1', 'sub1', 'subject 1']);
      const sub2 = findValue(row, ['subject2', 'sub2', 'subject 2']);
      const sub3 = findValue(row, ['subject3', 'sub3', 'subject 3']);
      const sub4 = findValue(row, ['subject4', 'sub4', 'subject 4']);
      const sub5 = findValue(row, ['subject5', 'sub5', 'subject 5']);
      const cgpa = findValue(row, ['cgpa', 'gpa']);
      const assignments = findValue(row, ['assignmentssubmitted', 'assignments', 'assignment']);

      const mappedStudent = {
        studentId: studentId?.toString() || `STU${index+1}`,
        name: name?.toString() || 'Unknown',
        class: counsellorClass || cls?.toString() || 'N/A',
        year: year?.toString() || '1',
        subject1: parseNumber(sub1),
        subject2: parseNumber(sub2),
        subject3: parseNumber(sub3),
        subject4: parseNumber(sub4),
        subject5: parseNumber(sub5),
        cgpa: parseNumber(cgpa),
        assignmentsSubmitted: parseNumber(assignments),
        ...row
      };
      mappedData.push(mappedStudent);

      // Extract ML Features
      const f: StudentFeatures = {
        attendancePercentage: parseNumber(findValue(row, ['Attendance_Percentage', 'Attendance', 'AttendancePercentage', 'Attendance %'])),
        internalMarks: parseNumber(findValue(row, ['Internal_Marks', 'InternalMarks', 'Marks', 'Grades'])),
        backlogs: parseNumber(findValue(row, ['Backlogs', 'Backlog'])),
        emotionalStatus: parseNumber(findValue(row, ['Emotional_Status', 'EmotionalStatus', 'Emotion', 'Emotional Status'])) || 5,
        stressLevel: parseNumber(findValue(row, ['Stress_Level', 'StressLevel', 'Stress', 'Stress Level'])) || 5,
        motivationLevel: parseNumber(findValue(row, ['Motivation_Level', 'MotivationLevel', 'Motivation', 'Motivation Level'])) || 5,
        mentalHealthHistory: parseNumber(findValue(row, ['Mental_Health_History', 'MentalHealthHistory', 'Mental Health', 'Mental Health History', 'MentalHealth'])),
        familyStatus: parseNumber(findValue(row, ['Family_Status', 'FamilyStatus', 'Family Status'])),
        financialStatus: parseNumber(findValue(row, ['Financial_Status', 'FinancialStatus', 'Financial Status', 'Financial'])),
        scholarshipStatus: parseNumber(findValue(row, ['Scholarship_Status', 'ScholarshipStatus', 'Scholarship Status', 'Scholarship'])),
      };

      const p = await predictRisk(f);
      
      predictions.push({
         id: mappedStudent.studentId,
         name: mappedStudent.name,
         program: mappedStudent.class,
         year: mappedStudent.year,
         attendance: `${f.attendancePercentage}%`,
         gpa: mappedStudent.cgpa,
         stress: f.stressLevel * 10,
         trend: 'Stable',
         lastInteraction: 'Just now',
         risk: p.riskLevel,
         riskScore: p.riskScore,
         features: f,
         ...p
      });
    }

    setCsvData(mappedData);
    setStudents(predictions);
    setError(null);
    setIsProcessing(false);
    // Automatically sync to database
    syncToDatabase(mappedData);
  };

  const processFile = async (file: File) => {
    if (file.name.toLowerCase().endsWith('.csv')) {
      Papa.parse(file, {
        header: true,
        skipEmptyLines: true,
        dynamicTyping: false, // Turn off dynamic typing to prevent ID corruption
        complete: (results) => {
          if (results.errors.length > 0 && results.data.length === 0) {
            setError(`Error parsing CSV: ${results.errors[0].message}`);
            return;
          }
          processData(results.data as any[]);
        },
        error: (err: any) => setError(err.message)
      });
    } else if (file.name.toLowerCase().endsWith('.xlsx') || file.name.toLowerCase().endsWith('.xls')) {
      try {
        const data = await file.arrayBuffer();
        const workbook = XLSX.read(data, { type: 'array' });
        const firstSheetName = workbook.SheetNames[0];
        const firstSheet = workbook.Sheets[firstSheetName];
        
        // Parse as a 2D array to handle potential title rows above the actual headers
        const rawData = XLSX.utils.sheet_to_json<any[]>(firstSheet, { header: 1, blankrows: false });
        
        if (rawData.length === 0) {
          setError("The uploaded Excel file appears to be empty.");
          return;
        }

        // Find the actual header row (the first row that has recognizable column names)
        let headerRowIndex = 0;
        let headers: string[] = [];

        for (let i = 0; i < Math.min(rawData.length, 10); i++) {
          const row = rawData[i];
          if (!Array.isArray(row)) continue;
          
          const rowString = row.join(' ').toLowerCase();
          // Look for common header keywords
          if (rowString.includes('name') || rowString.includes('id') || rowString.includes('subject') || rowString.includes('mark')) {
            headerRowIndex = i;
            headers = row.map(cell => String(cell || '').trim());
            break;
          }
        }

        if (headers.length === 0) {
           // Fallback if we couldn't confidently identify a header row
           headers = (rawData[0] || []).map(cell => String(cell || '').trim());
        }

        // Map the 2D array back to an array of objects based on the found headers
        const jsonData = [];
        for (let i = headerRowIndex + 1; i < rawData.length; i++) {
          const row = rawData[i];
          if (!Array.isArray(row)) continue;
          
          const rowObject: any = {};
          let hasData = false;
          headers.forEach((header, index) => {
            if (header) {
              rowObject[header] = row[index];
              if (row[index] !== undefined && row[index] !== null && row[index] !== '') {
                hasData = true;
              }
            }
          });
          
          if (hasData) {
            jsonData.push(rowObject);
          }
        }

        processData(jsonData);
      } catch (err: any) {
        setError(`Error parsing Excel: ${err.message}`);
      }
    } else {
      setError("Unsupported file format. Please upload CSV or Excel.");
    }
  };

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const downloadUnifiedTemplate = () => {
    const headers = "Student_ID,Name,Year,Class,Subject1,Subject2,Subject3,Subject4,Subject5,CGPA,AssignmentsSubmitted,Attendance_Percentage,Internal_Marks,Backlogs,Emotional_Status,Stress_Level,Motivation_Level,Mental_Health_History,Family_Status,Financial_Status,Scholarship_Status\nSTU-001,John Doe,1,CS,85,90,78,88,92,3.8,12,85,75,0,7,4,8,0,0,0,1";
    const blob = new Blob([headers], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'unified_student_template.csv';
    a.click();
  };

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      <div>
        <h2 className="text-2xl font-semibold text-gray-900 tracking-tight">Students Data</h2>
        <p className="text-gray-500 mt-1">Upload and manage student records via CSV/Excel.</p>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Upload & Sync Data</CardTitle>
          <Button 
            variant="outline" 
            size="sm" 
            onClick={() => {
              if (counsellorClass) {
                // Manually re-trigger fetch
                setIsFetching(true);
                const q = query(collection(db, 'students_data'), where('class_name', '==', counsellorClass));
                getDocs(q).then(snapshot => {
                  const data: CSVStudentData[] = [];
                  snapshot.forEach(doc => {
                    const d = doc.data();
                    data.push({
                      studentId: d.student_id,
                      name: d.name,
                      class: d.class_name,
                      year: d.academic_year,
                      subject1: d.subject1,
                      subject2: d.subject2,
                      subject3: d.subject3,
                      subject4: d.subject4,
                      subject5: d.subject5,
                      cgpa: d.cgpa,
                      assignmentsSubmitted: d.assignments_submitted
                    });
                  });
                  setCsvData(data);
                  // Also refresh ML-processed students
                  fetchStudents();
                }).catch(console.error).finally(() => setIsFetching(false));
              }
            }}
            disabled={isFetching}
          >
            {isFetching ? 'Loading...' : 'Fetch from Firebase'}
          </Button>
        </CardHeader>
        <CardContent>
          <div 
            className={`border-2 border-dashed rounded-xl p-12 text-center transition-colors ${dragActive ? 'border-indigo-500 bg-indigo-50' : 'border-gray-300 hover:border-gray-400'}`}
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
          >
            <UploadCloud className="w-12 h-12 mx-auto text-gray-400 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">Drag and drop your CSV file here</h3>
            <p className="text-sm text-gray-500 mb-6">or click to browse from your computer</p>
            
            <input 
              type="file" 
              accept=".csv,.xlsx,.xls" 
              onChange={handleChange} 
              className="hidden" 
              id="file-upload" 
            />
            <div className="flex gap-4 items-center justify-center">
               <Button variant="outline" onClick={downloadUnifiedTemplate} disabled={isProcessing}>
                  <Download className="w-4 h-4 mr-2" />
                  Download Template
               </Button>
               <Button onClick={() => document.getElementById('file-upload')?.click()} disabled={isProcessing}>
                 {isProcessing ? 'Processing AI...' : 'Select File'}
               </Button>
            </div>
            <p className="text-xs text-gray-400 mt-4 max-w-2xl mx-auto">This unified file populates both standard dashboards and AI Drop-out Risk pipelines.<br/>Required columns include standard (studentId, name, class, year, subject1-5, cgpa, assignmentsSubmitted) and ML features (Attendance_Percentage, Backlogs, Stress_Level, etc).</p>
          </div>

          {error && (
            <div className="mt-4 p-4 bg-red-50 text-red-700 rounded-lg flex items-center gap-2">
              <AlertCircle className="w-5 h-5" />
              <span>{error}</span>
            </div>
          )}

          {csvData.length > 0 && (
            <div className="mt-4 p-4 bg-emerald-50 text-emerald-700 rounded-lg flex items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5" />
                <span>Successfully loaded {csvData.length} student records. (Saved locally)</span>
              </div>
              <div className="flex gap-2">
                <Button 
                  onClick={handleClearAll} 
                  variant="outline"
                  className="text-red-600 border-red-200 hover:bg-red-50 hover:border-red-300"
                >
                  Clear All
                </Button>
                <Button 
                  onClick={syncToDatabase} 
                  disabled={isSyncing}
                  className="bg-emerald-600 hover:bg-emerald-700"
                >
                  {isSyncing ? 'Syncing...' : 'Sync to Database'}
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {csvData.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Data Preview</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left text-gray-500">
                <thead className="text-xs text-gray-700 uppercase bg-gray-50">
                  <tr>
                    <th className="px-6 py-3">Student ID</th>
                    <th className="px-6 py-3">Name</th>
                    <th className="px-6 py-3">Class/Year</th>
                    <th className="px-6 py-3">S1</th>
                    <th className="px-6 py-3">S2</th>
                    <th className="px-6 py-3">S3</th>
                    <th className="px-6 py-3">S4</th>
                    <th className="px-6 py-3">S5</th>
                    <th className="px-6 py-3">CGPA</th>
                    <th className="px-6 py-3">Assignments</th>
                    <th className="px-6 py-3">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {csvData.slice(0, 10).map((student, i) => (
                    <tr key={i} className="bg-white border-b">
                      <td className="px-6 py-4 font-medium text-gray-900">{student.studentId}</td>
                      <td className="px-6 py-4">{student.name}</td>
                      <td className="px-6 py-4">{student.class} / {student.year}</td>
                      <td className="px-6 py-4">{student.subject1}</td>
                      <td className="px-6 py-4">{student.subject2}</td>
                      <td className="px-6 py-4">{student.subject3}</td>
                      <td className="px-6 py-4">{student.subject4}</td>
                      <td className="px-6 py-4">{student.subject5}</td>
                      <td className="px-6 py-4 font-medium">{student.cgpa}</td>
                      <td className="px-6 py-4">{student.assignmentsSubmitted}</td>
                      <td className="px-6 py-4">
                        <Button
                          variant="outline"
                          size="sm"
                          className="text-red-500 hover:text-red-600 hover:bg-red-50 border-red-100"
                          onClick={() => handleDeleteRow(student.studentId)}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {csvData.length > 10 && (
              <p className="text-sm text-gray-500 mt-4 text-center">Showing first 10 rows...</p>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
};
