import React from 'react';
import { motion } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import { 
  BrainCircuit, 
  ShieldCheck, 
  HeartHandshake, 
  ArrowRight,
  Sparkles,
  LineChart,
  Users
} from 'lucide-react';
import { Button } from '@/src/components/ui/Button';

export const Landing: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-gray-50 flex flex-col font-sans selection:bg-indigo-500/30">
      {/* Navigation */}
      <nav className="w-full fixed top-0 z-50 bg-[#0A0A0A]/80 backdrop-blur-xl border-b border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-[0_0_20px_rgba(79,70,229,0.3)]">
              <span className="text-white font-bold text-xl">R</span>
            </div>
            <span className="text-2xl font-bold tracking-tight text-white">RetainIQ</span>
          </div>
          <div className="hidden md:flex items-center gap-10">
            <a href="#platform" className="text-sm font-medium text-gray-400 hover:text-white transition-colors">Platform</a>
            <a href="#features" className="text-sm font-medium text-gray-400 hover:text-white transition-colors">Features</a>
            <a href="#compliance" className="text-sm font-medium text-gray-400 hover:text-white transition-colors">Compliance</a>
          </div>
          <div className="flex items-center gap-4">
            <Button variant="ghost" className="hidden md:inline-flex text-gray-300 hover:text-white hover:bg-white/5" onClick={() => navigate('/login')}>
              Sign In
            </Button>
            <Button onClick={() => navigate('/login')} className="bg-indigo-600 hover:bg-indigo-500 text-white shadow-[0_0_20px_rgba(79,70,229,0.3)] font-medium px-6 border-none">
              Request Demo
            </Button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section id="platform" className="relative pt-40 pb-20 lg:pt-48 lg:pb-32 overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-indigo-600/20 rounded-full blur-[120px] pointer-events-none" />
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center max-w-4xl mx-auto mb-16">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, ease: "easeOut" }}
            >
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 text-sm font-medium mb-8">
                <Sparkles className="w-4 h-4" />
                <span>The Intelligence Layer for Student Success</span>
              </div>
              <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold tracking-tight leading-[1.1] mb-8 text-transparent bg-clip-text bg-gradient-to-br from-white to-gray-400">
                Data-driven student retention & wellness.
              </h1>
              <p className="text-xl md:text-2xl text-gray-400 mb-10 leading-relaxed max-w-3xl mx-auto font-light">
                Empower your institution with predictive analytics and proactive mental health intervention to ensure every student reaches graduation.
              </p>
              
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <Button 
                  size="lg" 
                  onClick={() => navigate('/login')}
                  className="w-full sm:w-auto bg-indigo-600 hover:bg-indigo-500 text-white h-14 px-8 text-lg font-medium shadow-[0_0_30px_rgba(79,70,229,0.4)] transition-all hover:scale-105 border-none"
                >
                  Enter Platform
                </Button>
                <Button 
                  size="lg" 
                  variant="outline" 
                  className="w-full sm:w-auto bg-white/5 border-white/10 text-white hover:bg-white/10 h-14 px-8 text-lg font-medium transition-all"
                >
                  View Case Studies
                </Button>
              </div>
            </motion.div>
          </div>

          {/* Dashboard Mockup Image */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" }}
            className="relative mx-auto w-full max-w-5xl rounded-2xl border border-white/10 bg-[#111] shadow-[0_0_50px_rgba(0,0,0,0.5)] overflow-hidden"
          >
            <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0A] via-transparent to-transparent z-10 h-full pointer-events-none" />
            <img 
              src="/dashboard-mockup.png" 
              alt="RetainIQ Platform Interface" 
              className="w-full h-auto object-cover opacity-90 mix-blend-screen rounded-2xl"
            />
          </motion.div>
        </div>
      </section>

      {/* Metrics Strip */}
      <div className="border-y border-white/5 bg-white/[0.02] py-12 relative z-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center divide-x divide-white/5">
            <div>
              <p className="text-4xl font-bold text-white mb-2">15%</p>
              <p className="text-sm font-medium text-gray-400 tracking-wider">REDUCTION IN DROPOUTS</p>
            </div>
            <div>
              <p className="text-4xl font-bold text-white mb-2">24/7</p>
              <p className="text-sm font-medium text-gray-400 tracking-wider">AI INTERVENTION</p>
            </div>
            <div>
              <p className="text-4xl font-bold text-white mb-2">98%</p>
              <p className="text-sm font-medium text-gray-400 tracking-wider">PLACEMENT READINESS</p>
            </div>
            <div>
              <p className="text-4xl font-bold text-white mb-2">100%</p>
              <p className="text-sm font-medium text-gray-400 tracking-wider">ACCREDITATION READY</p>
            </div>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <section id="features" className="py-32 relative z-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-20">
            <h2 className="text-4xl font-bold text-white tracking-tight mb-6">
              A comprehensive intelligence suite.
            </h2>
            <p className="text-xl text-gray-400 font-light">
              We replace guesswork with precision, offering deep operational insights to support your institution's most valuable asset: your students.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            <div className="bg-white/[0.03] p-8 rounded-2xl border border-white/5 hover:border-indigo-500/30 transition-all group">
              <div className="w-14 h-14 bg-indigo-500/10 rounded-xl flex items-center justify-center mb-8 group-hover:scale-110 transition-transform">
                <BrainCircuit className="w-7 h-7 text-indigo-400" />
              </div>
              <h3 className="text-2xl font-semibold text-white mb-4">Predictive Risk Engine</h3>
              <p className="text-gray-400 leading-relaxed">
                Identify students at risk of attrition weeks in advance using multi-modal data analysis covering attendance, academics, and behavioral markers.
              </p>
            </div>

            <div className="bg-white/[0.03] p-8 rounded-2xl border border-white/5 hover:border-indigo-500/30 transition-all group">
              <div className="w-14 h-14 bg-indigo-500/10 rounded-xl flex items-center justify-center mb-8 group-hover:scale-110 transition-transform">
                <HeartHandshake className="w-7 h-7 text-indigo-400" />
              </div>
              <h3 className="text-2xl font-semibold text-white mb-4">Proactive Wellness</h3>
              <p className="text-gray-400 leading-relaxed">
                Deploy instant, confidential 24/7 psychological support via our specialized AI counsellor, designed explicitly for high-stress academic environments.
              </p>
            </div>

            <div className="bg-white/[0.03] p-8 rounded-2xl border border-white/5 hover:border-indigo-500/30 transition-all group">
              <div className="w-14 h-14 bg-indigo-500/10 rounded-xl flex items-center justify-center mb-8 group-hover:scale-110 transition-transform">
                <LineChart className="w-7 h-7 text-indigo-400" />
              </div>
              <h3 className="text-2xl font-semibold text-white mb-4">Placement Analytics</h3>
              <p className="text-gray-400 leading-relaxed">
                Map holistic skill progression and identify critical competency gaps to maximize placement rates and institutional reputation.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Compliance Section */}
      <section id="compliance" className="py-32 relative overflow-hidden bg-white/[0.02] border-y border-white/5">
        <div className="absolute right-0 top-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-emerald-600/10 rounded-full blur-[100px] pointer-events-none" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="flex flex-col lg:flex-row items-center gap-16">
            <div className="lg:w-1/2">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-sm font-medium mb-6">
                <ShieldCheck className="w-4 h-4" />
                <span>Accreditation Ready</span>
              </div>
              <h2 className="text-4xl font-bold text-white tracking-tight mb-6">
                Automate your institutional compliance.
              </h2>
              <p className="text-xl text-gray-400 mb-8 leading-relaxed font-light">
                Seamlessly generate rigorous documentation for NBA, AICTE, and NAAC accreditations without the administrative overhead.
              </p>
              <ul className="space-y-6">
                <li className="flex items-start gap-4">
                  <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center shrink-0 mt-1">
                    <div className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                  </div>
                  <div>
                    <h4 className="text-lg font-medium text-white mb-1">Standardized Logs</h4>
                    <p className="text-gray-400">Complete documentation of student mentorship and intervention strategies.</p>
                  </div>
                </li>
                <li className="flex items-start gap-4">
                  <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center shrink-0 mt-1">
                    <div className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                  </div>
                  <div>
                    <h4 className="text-lg font-medium text-white mb-1">Evidence of Support</h4>
                    <p className="text-gray-400">Verifiable, anonymized data proving proactive aid for vulnerable students.</p>
                  </div>
                </li>
              </ul>
            </div>
            <div className="lg:w-1/2 w-full">
              <div className="rounded-2xl bg-[#0A0A0A] p-8 shadow-2xl border border-white/10 relative overflow-hidden">
                <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-emerald-500/50 to-transparent" />
                <div className="space-y-6">
                  <div className="flex items-center justify-between pb-4 border-b border-white/5">
                    <span className="text-white font-medium">Compliance Audit Run</span>
                    <span className="px-3 py-1 bg-emerald-500/10 text-emerald-400 text-xs font-medium rounded-full">PASSED</span>
                  </div>
                  <div className="bg-white/[0.03] p-5 rounded-xl border border-white/5">
                    <p className="text-xs text-gray-500 font-mono mb-2">CRITERION_4.OP</p>
                    <div className="flex items-center justify-between">
                      <p className="text-gray-300 font-medium">Mentorship Records</p>
                      <span className="text-emerald-400 font-mono text-sm">100% Coverage</span>
                    </div>
                  </div>
                  <div className="bg-white/[0.03] p-5 rounded-xl border border-white/5">
                    <p className="text-xs text-gray-500 font-mono mb-2">CRITERION_9.OP</p>
                    <div className="flex items-center justify-between">
                      <p className="text-gray-300 font-medium">Counselling Interventions</p>
                      <span className="text-emerald-400 font-mono text-sm">Valid Evidence</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-32 relative z-20">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-5xl font-bold text-white tracking-tight mb-8">
            Deploy RetainIQ at your campus.
          </h2>
          <p className="text-xl text-gray-400 mb-12 max-w-2xl mx-auto font-light">
            Join the vanguard of engineering institutions leveraging predictive intelligence to secure their students' futures.
          </p>
          <Button 
            size="lg" 
            onClick={() => navigate('/login')}
            className="bg-white text-black hover:bg-gray-200 h-16 px-10 text-xl font-medium shadow-[0_0_40px_rgba(255,255,255,0.2)] transition-all hover:scale-105 border-none"
          >
            Schedule Implementation <ArrowRight className="ml-3 w-6 h-6" />
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#050505] border-t border-white/5 pt-20 pb-10 mt-auto z-20 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-16">
            <div className="col-span-1 md:col-span-2">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center shadow-sm">
                  <span className="text-white font-bold text-sm">R</span>
                </div>
                <span className="text-xl font-bold tracking-tight text-white">RetainIQ</span>
              </div>
              <p className="text-gray-500 max-w-sm leading-relaxed">
                The enterprise intelligence platform dedicated to student retention, proactive wellness, and institutional excellence.
              </p>
            </div>
            <div>
              <h4 className="text-white font-medium mb-6">Platform</h4>
              <ul className="space-y-4 text-gray-500">
                <li><a href="#" className="hover:text-white transition-colors">Risk Engine</a></li>
                <li><a href="#" className="hover:text-white transition-colors">AI Counsellor</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Analytics</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Integration</a></li>
              </ul>
            </div>
            <div>
              <h4 className="text-white font-medium mb-6">Company</h4>
              <ul className="space-y-4 text-gray-500">
                <li><a href="#" className="hover:text-white transition-colors">About Us</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Privacy</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Terms</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Contact</a></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-white/5 pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="text-sm text-gray-600">
              &copy; 2026 RetainIQ Inc. All rights reserved.
            </div>
            <div className="flex gap-6 text-gray-600">
              <a href="#" className="hover:text-white transition-colors"><Users className="w-5 h-5" /></a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};
