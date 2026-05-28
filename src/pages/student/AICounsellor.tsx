import React, { useState } from 'react';
import { Card } from '@/src/components/ui/Card';
import { Button } from '@/src/components/ui/Button';
import { Send, BrainCircuit, Sparkles, Smile, MessageSquare, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '@/src/lib/utils';

interface Message {
  id: string;
  role: 'assistant' | 'user';
  content: string;
  time: string;
}

export const AICounsellor: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      role: 'assistant',
      content: 'Hello Alex. I noticed your stress levels seemed a bit elevated during midterms week. How are you feeling today?',
      time: '10:00 AM'
    }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  const suggestedPrompts = [
    "I'm feeling overwhelmed with assignments.",
    "How can I stay motivated?",
    "Can we discuss my physics marks?",
    "I need a study schedule."
  ];

  const handleSend = () => {
    if (!input.trim()) return;
    
    const newUserMsg: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      time: '10:05 AM'
    };
    
    setMessages(prev => [...prev, newUserMsg]);
    setInput('');
    setIsTyping(true);
    
    setTimeout(() => {
      setIsTyping(false);
      setMessages(prev => [...prev, {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: 'I understand how that can feel. Let\'s break this down together. When you say you feel overwhelmed, is there a specific subject causing the most friction, or is it the volume of work overall?',
        time: '10:05 AM'
      }]);
    }, 1500);
  };

  return (
    <div className="flex flex-col h-[calc(100vh-4rem)] bg-gray-50/50">
      {/* Header Area inside page */}
      <div className="shrink-0 p-6 max-w-5xl mx-auto w-full flex items-center justify-between border-b border-gray-100">
        <div className="flex items-center gap-4">
          <div className="h-10 w-10 rounded-full bg-gray-900 flex items-center justify-center shadow-md">
            <BrainCircuit className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="text-lg font-medium text-gray-900">AI Counsellor</h2>
            <div className="flex items-center gap-1.5 mt-0.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              <span className="text-xs text-gray-500 font-medium">Online &middot; Powered by Gemini</span>
            </div>
          </div>
        </div>
        <div className="hidden sm:flex items-center gap-2">
           <div className="flex items-center gap-2 bg-white px-3 py-1.5 rounded-full border border-gray-200">
             <Smile className="w-4 h-4 text-emerald-500" />
             <span className="text-xs font-medium text-gray-700">Detected: Receptive</span>
           </div>
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex-1 overflow-y-auto px-6 py-8">
        <div className="max-w-3xl mx-auto space-y-6">
          <AnimatePresence>
            {messages.map((message) => (
              <motion.div
                key={message.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={cn(
                  "flex gap-4 max-w-[85%]",
                  message.role === 'user' ? "ml-auto flex-row-reverse" : ""
                )}
              >
                <div className={cn(
                  "shrink-0 h-8 w-8 rounded-full flex items-center justify-center",
                  message.role === 'assistant' ? "bg-gray-900" : "bg-gray-200"
                )}>
                  {message.role === 'assistant' ? (
                    <Sparkles className="w-4 h-4 text-white" />
                  ) : (
                    <span className="text-xs font-semibold text-gray-700">A</span>
                  )}
                </div>
                <div className={cn(
                  "flex flex-col gap-1",
                  message.role === 'user' ? "items-end" : "items-start"
                )}>
                  <div className={cn(
                    "px-5 py-3.5 rounded-2xl text-sm leading-relaxed",
                    message.role === 'user' 
                      ? "bg-gray-900 text-white rounded-tr-sm" 
                      : "bg-white text-gray-800 border border-gray-100 rounded-tl-sm shadow-sm"
                  )}>
                    {message.content}
                  </div>
                  <span className="text-[10px] text-gray-400 font-medium px-1">{message.time}</span>
                </div>
              </motion.div>
            ))}
            
            {isTyping && (
              <motion.div 
                initial={{ opacity: 0, y: 5 }} 
                animate={{ opacity: 1, y: 0 }}
                className="flex gap-4 max-w-[85%]"
              >
                <div className="shrink-0 h-8 w-8 rounded-full bg-gray-900 flex items-center justify-center">
                  <Sparkles className="w-4 h-4 text-white" />
                </div>
                <div className="px-5 py-4 rounded-2xl bg-white border border-gray-100 rounded-tl-sm shadow-sm flex items-center gap-1.5">
                  <div className="w-1.5 h-1.5 rounded-full bg-gray-400 animate-bounce" style={{ animationDelay: '0ms' }} />
                  <div className="w-1.5 h-1.5 rounded-full bg-gray-400 animate-bounce" style={{ animationDelay: '150ms' }} />
                  <div className="w-1.5 h-1.5 rounded-full bg-gray-400 animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Input Area */}
      <div className="shrink-0 bg-white border-t border-gray-100 px-6 py-4">
        <div className="max-w-3xl mx-auto">
          {messages.length === 1 && (
            <div className="flex flex-wrap gap-2 mb-4">
              {suggestedPrompts.map((prompt, i) => (
                <button
                  key={i}
                  onClick={() => setInput(prompt)}
                  className="text-xs font-medium px-3 py-1.5 rounded-full bg-gray-50 border border-gray-200 text-gray-600 hover:bg-gray-100 hover:text-gray-900 transition-colors"
                >
                  {prompt}
                </button>
              ))}
            </div>
          )}
          <div className="relative flex items-center">
             <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                placeholder="Share what's on your mind..."
                className="w-full bg-gray-50 border border-gray-200 rounded-2xl pl-5 pr-14 py-4 text-sm focus:outline-none focus:ring-2 focus:ring-gray-900/10 focus:border-gray-300 transition-all placeholder:text-gray-400"
              />
              <button 
                onClick={handleSend}
                disabled={!input.trim()}
                className="absolute right-2.5 p-2 bg-gray-900 text-white rounded-xl hover:bg-gray-800 disabled:opacity-50 disabled:bg-gray-300 transition-colors"
              >
                <Send className="w-4 h-4" />
              </button>
          </div>
          <div className="text-center mt-3">
            <span className="text-[10px] text-gray-400 font-medium flex items-center justify-center gap-1">
              <AlertCircle className="w-3 h-3" /> AI Counsellor provides guidance, not medical advice.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
