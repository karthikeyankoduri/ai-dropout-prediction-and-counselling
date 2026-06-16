import React, { useState } from 'react';
import { Card, CardContent } from '@/src/components/ui/Card';
import { Button } from '@/src/components/ui/Button';
import { motion } from 'motion/react';
import { useNavigate, Link } from 'react-router-dom';
import { Sparkles, User, Lock, Mail } from 'lucide-react';
import { useAuthStore } from '@/src/store/authStore';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { auth } from '@/src/lib/firebase';

export const Login: React.FC = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'student' | 'counsellor'>('student');
  const [studentId, setStudentId] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  
  const loginStudent = useAuthStore(state => state.loginStudent);
  const loginCounsellor = useAuthStore(state => state.loginCounsellor);

  const handleStudentLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentId.trim()) return;
    // Option C: No true auth for students, just save their ID
    loginStudent(studentId.trim());
    navigate('/student');
  };

  const handleCounsellorLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) return;
    
    setError(null);
    setIsLoading(true);
    
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
      loginCounsellor(email.trim());
      navigate('/counsellor/select-class');
    } catch (err: any) {
      // If user doesn't exist or invalid credentials, let's try to create them instead for development ease
      if (err.code === 'auth/invalid-credential' || err.code === 'auth/user-not-found') {
        try {
          const { createUserWithEmailAndPassword } = await import('firebase/auth');
          await createUserWithEmailAndPassword(auth, email.trim(), password);
          loginCounsellor(email.trim());
          navigate('/counsellor/select-class');
          return;
        } catch (createErr: any) {
           setError(createErr.message || "Failed to create account.");
        }
      } else {
        setError(err.message || "Failed to login. Please check your credentials.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setError(null);
    setIsLoading(true);
    try {
      const { signInWithPopup, GoogleAuthProvider } = await import('firebase/auth');
      const { googleProvider } = await import('@/src/lib/firebase');
      const result = await signInWithPopup(auth, googleProvider);
      
      const credential = GoogleAuthProvider.credentialFromResult(result);
      const token = credential?.accessToken;

      if (result.user.email) {
        loginCounsellor(result.user.email, token);
        navigate('/counsellor/select-class');
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Failed to sign in with Google.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-950 flex transition-colors duration-300">
      {/* Brand Side - Left */}
      <div className="hidden lg:flex lg:w-1/2 bg-gray-900 text-white flex-col justify-between p-12 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-white via-gray-900 to-black pointer-events-none" />
        
        <Link to="/" className="relative z-10 flex items-center gap-3 cursor-pointer hover:opacity-90 transition-opacity">
          <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg">
            <span className="text-white font-bold text-xl">R</span>
          </div>
          <span className="text-xl font-medium tracking-tight text-white">RetainIQ</span>
        </Link>

        <div className="relative z-10 max-w-md">
          <Sparkles className="w-8 h-8 text-white/50 mb-6" />
          <h1 className="text-4xl font-medium leading-tight mb-6">
            Intelligent interventions for student success.
          </h1>
          <p className="text-gray-400 text-lg">
            Our predictive models and AI-driven counselling platform help institutions identify at-risk students securely and proactively.
          </p>
        </div>

        <div className="absolute bottom-8 left-12 text-gray-500 text-sm flex gap-6">
          <span>&copy; 2026 RetainIQ Inc.</span>
          <span>Privacy Policy</span>
          <span>Terms of Service</span>
        </div>
      </div>

      {/* Login Side - Right */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 bg-gray-50 dark:bg-slate-950">
        <div className="max-w-md w-full">
          <Link to="/" className="lg:hidden flex items-center gap-3 mb-10 cursor-pointer hover:opacity-90 transition-opacity">
            <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-md">
              <span className="text-white font-bold text-xl">R</span>
            </div>
            <span className="text-xl font-medium tracking-tight text-gray-900 dark:text-slate-50">RetainIQ</span>
          </Link>
          
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <h2 className="text-3xl font-semibold text-gray-900 dark:text-slate-50 tracking-tight mb-2">Welcome back</h2>
            <p className="text-gray-500 dark:text-slate-400 mb-8">Please login to your portal to continue.</p>

            <div className="flex bg-gray-100 dark:bg-slate-800 p-1 rounded-lg mb-6">
              <button
                className={`flex-1 py-2 text-sm font-medium rounded-md transition-all ${activeTab === 'student' ? 'bg-white dark:bg-slate-700 shadow-sm text-gray-900 dark:text-slate-50' : 'text-gray-500 dark:text-slate-400 hover:text-gray-700 dark:hover:text-slate-200'}`}
                onClick={() => setActiveTab('student')}
              >
                Student Portal
              </button>
              <button
                className={`flex-1 py-2 text-sm font-medium rounded-md transition-all ${activeTab === 'counsellor' ? 'bg-white dark:bg-slate-700 shadow-sm text-gray-900 dark:text-slate-50' : 'text-gray-500 dark:text-slate-400 hover:text-gray-700 dark:hover:text-slate-200'}`}
                onClick={() => setActiveTab('counsellor')}
              >
                Counsellor Portal
              </button>
            </div>

            <Card className="border-gray-200/60 shadow-sm mb-6">
              <CardContent className="p-6">
                {activeTab === 'student' ? (
                  <form onSubmit={handleStudentLogin} className="space-y-4">
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-gray-700 dark:text-slate-300 block">Student ID</label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400 dark:text-slate-500">
                          <User className="w-5 h-5" />
                        </div>
                        <input 
                          type="text" 
                          required
                          value={studentId}
                          onChange={(e) => setStudentId(e.target.value)}
                          className="w-full pl-10 pr-4 py-2 bg-transparent border border-gray-300 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-indigo-600 focus:border-transparent outline-none text-gray-900 dark:text-slate-100 placeholder:text-gray-400 dark:placeholder:text-slate-500" 
                          placeholder="e.g. STU-001" 
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-gray-700 dark:text-slate-300 block">Password</label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400 dark:text-slate-500">
                          <Lock className="w-5 h-5" />
                        </div>
                        <input 
                          type="password" 
                          required
                          className="w-full pl-10 pr-4 py-2 bg-transparent border border-gray-300 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-indigo-600 focus:border-transparent outline-none text-gray-900 dark:text-slate-100 placeholder:text-gray-400 dark:placeholder:text-slate-500" 
                          placeholder="••••••••" 
                        />
                      </div>
                    </div>
                    <Button type="submit" className="w-full h-11 text-base font-medium bg-indigo-600 hover:bg-indigo-700 mt-2">
                      Sign In as Student
                    </Button>
                  </form>
                ) : (
                  <form onSubmit={handleCounsellorLogin} className="space-y-4">
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-gray-700 dark:text-slate-300 block">Work Email</label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400 dark:text-slate-500">
                          <Mail className="w-5 h-5" />
                        </div>
                        <input 
                          type="email" 
                          required
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          className="w-full pl-10 pr-4 py-2 bg-transparent border border-gray-300 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-indigo-600 focus:border-transparent outline-none text-gray-900 dark:text-slate-100 placeholder:text-gray-400 dark:placeholder:text-slate-500" 
                          placeholder="counsellor@univ.edu" 
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-gray-700 dark:text-slate-300 block">Password</label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400 dark:text-slate-500">
                          <Lock className="w-5 h-5" />
                        </div>
                        <input 
                          type="password" 
                          required
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          className="w-full pl-10 pr-4 py-2 bg-transparent border border-gray-300 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-indigo-600 focus:border-transparent outline-none text-gray-900 dark:text-slate-100 placeholder:text-gray-400 dark:placeholder:text-slate-500" 
                          placeholder="••••••••" 
                        />
                      </div>
                    </div>
                    <Button type="submit" disabled={isLoading} className="w-full h-11 text-base font-medium bg-gray-900 hover:bg-gray-800 dark:bg-slate-50 dark:hover:bg-slate-200 text-white dark:text-slate-900 mt-2">
                      {isLoading ? 'Signing In...' : 'Sign In as Counsellor'}
                    </Button>
                    <div className="relative mt-6 mb-4">
                      <div className="absolute inset-0 flex items-center">
                        <div className="w-full border-t border-gray-200 dark:border-slate-800"></div>
                      </div>
                      <div className="relative flex justify-center text-sm">
                        <span className="px-2 bg-white dark:bg-slate-900 text-gray-500 dark:text-slate-400">Or continue with</span>
                      </div>
                    </div>
                    <Button 
                      type="button" 
                      onClick={handleGoogleSignIn}
                      disabled={isLoading} 
                      variant="outline"
                      className="w-full h-11 text-base font-medium bg-white border border-gray-300 text-gray-700 hover:bg-gray-50"
                    >
                      <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24">
                        <path
                          fill="currentColor"
                          d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                        />
                        <path
                          fill="#34A853"
                          d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                        />
                        <path
                          fill="#FBBC05"
                          d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                        />
                        <path
                          fill="#EA4335"
                          d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                        />
                      </svg>
                      Sign in with Google
                    </Button>
                    {error && (
                      <div className="p-3 text-sm text-red-600 bg-red-50 border border-red-100 rounded-md mt-4">
                        {error}
                      </div>
                    )}
                  </form>
                )}
              </CardContent>
            </Card>

            <div className="text-center">
              <p className="text-sm text-gray-500 dark:text-slate-400">
                Having trouble signing in? <a href="#" className="font-medium text-gray-900 dark:text-slate-300 hover:underline">Contact IT Support</a>
              </p>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};
