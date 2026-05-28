import React from 'react';
import { Card, CardContent } from '@/src/components/ui/Card';
import { Button } from '@/src/components/ui/Button';
import { motion } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import { Sparkles } from 'lucide-react';

export const Login: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Brand Side - Left */}
      <div className="hidden lg:flex lg:w-1/2 bg-gray-900 text-white flex-col justify-between p-12 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-white via-gray-900 to-black pointer-events-none" />
        
        <div className="relative z-10 flex items-center gap-3">
          <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center">
            <span className="text-gray-900 font-bold text-xl">S</span>
          </div>
          <span className="text-xl font-medium tracking-tight">Serene</span>
        </div>

        <div className="relative z-10 max-w-md">
          <Sparkles className="w-8 h-8 text-white/50 mb-6" />
          <h1 className="text-4xl font-medium leading-tight mb-6">
            Intelligent interventions for student success.
          </h1>
          <p className="text-gray-400 text-lg">
            Our predictive models and AI-driven counselling platform help institutions identify at-risk students securely and proactively.
          </p>
        </div>

        <div className="relative z-10 flex items-center gap-4 text-sm text-gray-400">
          <span>&copy; 2026 Serene Inc.</span>
          <span>Privacy Policy</span>
          <span>Terms of Service</span>
        </div>
      </div>

      {/* Login Side - Right */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8">
        <div className="max-w-md w-full">
          <div className="lg:hidden flex items-center gap-3 mb-10">
            <div className="w-10 h-10 bg-gray-900 rounded-xl flex items-center justify-center">
              <span className="text-white font-bold text-xl">S</span>
            </div>
            <span className="text-xl font-medium tracking-tight text-gray-900">Serene</span>
          </div>
          
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <h2 className="text-3xl font-semibold text-gray-900 tracking-tight mb-2">Welcome back</h2>
            <p className="text-gray-500 mb-8">Please select your portal to continue.</p>

            <Card className="border-gray-200/60 shadow-sm mb-6">
              <CardContent className="p-6 space-y-4">
                <Button 
                  onClick={() => navigate('/student')} 
                  variant="outline" 
                  className="w-full justify-between h-14 text-base font-medium px-6"
                >
                  Student Portal
                  <span className="text-gray-400 text-sm font-normal">alex@univ.edu</span>
                </Button>
                <Button 
                  onClick={() => navigate('/counsellor')} 
                  variant="outline" 
                  className="w-full justify-between h-14 text-base font-medium px-6"
                >
                  Counsellor Portal
                  <span className="text-gray-400 text-sm font-normal">sarah@univ.edu</span>
                </Button>
              </CardContent>
            </Card>

            <div className="text-center">
              <p className="text-sm text-gray-500">
                Having trouble signing in? <a href="#" className="font-medium text-gray-900 hover:underline">Contact IT Support</a>
              </p>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};
