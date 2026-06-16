import React, { useState } from 'react';
import { Card } from '@/src/components/ui/Card';
import { Button } from '@/src/components/ui/Button';
import { Send, BrainCircuit, Sparkles, Smile, MessageSquare, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '@/src/lib/utils';
import { useStudyStore } from '@/src/store/studyStore';
import { useDiscoveryStore } from '@/src/store/discoveryStore';
import { useAuthStore } from '@/src/store/authStore';
import { db } from '@/src/lib/firebase';
import { collection, doc, setDoc, getDocs, query, where } from 'firebase/firestore';
export interface Message {
  id: string;
  role: 'assistant' | 'user';
  content: string;
  time: string;
}

export const AICounsellor: React.FC = () => {
  const studentId = useAuthStore(state => state.studentId);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  React.useEffect(() => {
    const fetchChat = async () => {
      if (!studentId) return;
      
      try {
        const q = query(collection(db, 'chat_messages'), where('student_id', '==', studentId));
        const querySnapshot = await getDocs(q);
        const fetched: Message[] = [];
        querySnapshot.forEach((doc) => {
          fetched.push(doc.data() as Message);
        });

        if (fetched.length > 0) {
          fetched.sort((a, b) => parseInt(a.id) - parseInt(b.id));
          setMessages(fetched);
        } else {
          // Default initial message
          const defaultMsg: Message = {
            id: Date.now().toString(),
            role: 'assistant',
            content: 'Hello. I noticed your stress levels seemed a bit elevated during midterms week. How are you feeling today?',
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          };
          setMessages([defaultMsg]);
          await setDoc(doc(db, 'chat_messages', defaultMsg.id), { ...defaultMsg, student_id: studentId });
        }
      } catch (err) {
        console.error("Failed to fetch chat:", err);
      }
    };
    fetchChat();
  }, [studentId]);

  const suggestedPrompts = [
    "I'm feeling overwhelmed with assignments.",
    "How can I stay motivated?",
    "Can we discuss my physics marks?",
    "I need a study schedule."
  ];

const GROQ_API_KEY = import.meta.env.VITE_GROQ_API_KEY || "";
const TAVILY_API_KEY = import.meta.env.VITE_TAVILY_API_KEY || "";

  const setSchedule = useStudyStore(state => state.setSchedule);
  const setResources = useDiscoveryStore(state => state.setResources);
  const setScholarships = useDiscoveryStore(state => state.setScholarships);
  
  const handleSend = async () => {
    if (!input.trim() || !studentId) return;
    
    const newUserMsg: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    
    setMessages(prev => [...prev, newUserMsg]);
    setInput('');
    setIsTyping(true);
    
    try {
      await setDoc(doc(db, 'chat_messages', newUserMsg.id), { ...newUserMsg, student_id: studentId });
    } catch (err) {
      console.error("Failed to save user message:", err);
    }
    try {
      // Prepare messages for Groq API
      const apiMessages = [
        {
          role: "system",
          content: "You are an empathetic student counsellor who also gives reality checks and actionable insights. Be supportive, but firm when needed. Provide concrete steps the student can take."
        },
        // We exclude the initial hardcoded message from context to save tokens, or we can include all
        ...messages.map(m => ({ role: m.role, content: m.content })),
        { role: "user", content: input }
      ];

      const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${GROQ_API_KEY}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          model: "llama-3.1-8b-instant",
          messages: apiMessages,
          temperature: 0.7,
          max_tokens: 500,
          tools: [
            {
              type: "function",
              function: {
                name: "generate_study_plan",
                description: "Generates a personalized daily study plan and schedule for the student based on their needs.",
                parameters: {
                  type: "object",
                  properties: {
                    tasks: {
                      type: "array",
                      description: "List of study tasks for the day",
                      items: {
                        type: "object",
                        properties: {
                          time: { type: "string", description: "Time of the task, e.g., '09:00 AM'" },
                          title: { type: "string", description: "Title of the task" },
                          type: { type: "string", description: "Type of task: 'Class', 'Self Study', 'Assignment', 'Meeting', or 'Break'" },
                          duration: { type: "string", description: "Duration, e.g., '1h', '30m'" }
                        },
                        required: ["time", "title", "type", "duration"]
                      }
                    }
                  },
                  required: ["tasks"]
                }
              }
            },
            {
              type: "function",
              function: {
                name: "find_academic_resources",
                description: "Searches the live web for academic resources like YouTube videos, PDFs, and articles.",
                parameters: {
                  type: "object",
                  properties: {
                    query: { type: "string", description: "The search query, e.g. 'Indian engineering data structures youtube'" }
                  },
                  required: ["query"]
                }
              }
            },
            {
              type: "function",
              function: {
                name: "find_scholarships",
                description: "Searches the live web for currently active scholarships or financial aid.",
                parameters: {
                  type: "object",
                  properties: {
                    query: { type: "string", description: "The search query, e.g. 'engineering scholarships for students in India 2026'" }
                  },
                  required: ["query"]
                }
              }
            }
          ],
          tool_choice: "auto"
        })
      });

      if (!response.ok) {
        throw new Error(`API error: ${response.status}`);
      }

      const data = await response.json();
      const messageObj = data.choices[0]?.message;
      
      let reply = messageObj?.content;

      if (messageObj?.tool_calls && messageObj.tool_calls.length > 0) {
         const toolCall = messageObj.tool_calls[0];
         if (toolCall.function.name === 'generate_study_plan') {
            const args = JSON.parse(toolCall.function.arguments);
            const newTasks = args.tasks.map((t: any, i: number) => ({
               id: `gen-${Date.now()}-${i}`,
               time: t.time,
               title: t.title,
               type: t.type,
               duration: t.duration,
               completed: false,
               aiSuggested: true
            }));
            
            setSchedule(newTasks);
            reply = "I've generated a personalized study plan based on your needs! You can view and customize it in your Study Plan tab.";
         } else if (toolCall.function.name === 'find_academic_resources') {
            const args = JSON.parse(toolCall.function.arguments);
            
            try {
               // 1. Fetch raw search results from Tavily
               const tavilyRes = await fetch("https://api.tavily.com/search", {
                 method: "POST",
                 headers: { "Content-Type": "application/json" },
                 body: JSON.stringify({
                   api_key: TAVILY_API_KEY,
                   query: args.query,
                   search_depth: "advanced",
                   include_answer: false,
                   max_results: 5
                 })
               });
               const tavilyData = await tavilyRes.json();
               
               // 2. Use Groq to format the results into a structured JSON object
               const groqFormatRes = await fetch("https://api.groq.com/openai/v1/chat/completions", {
                 method: "POST",
                 headers: {
                   "Authorization": `Bearer ${GROQ_API_KEY}`,
                   "Content-Type": "application/json"
                 },
                 body: JSON.stringify({
                   model: "llama-3.1-8b-instant",
                   messages: [
                     {
                       role: "system",
                       content: "You are a data formatting assistant. Your job is to extract raw search results and output them strictly as a JSON object."
                     },
                     {
                       role: "user",
                       content: `Format the following search results into a JSON object containing a "data" array. Each item in the array must be an academic resource with the keys: "title", "type" ("Video", "PDF", "Website"), "link" (use url from results), "subject", "duration", and "aiRecommended" (boolean true). Output ONLY JSON.\n\nSearch Results:\n${JSON.stringify(tavilyData.results)}`
                     }
                   ],
                   temperature: 0,
                   response_format: { type: "json_object" }
                 })
               });
               
               const formatData = await groqFormatRes.json();
               const rawText = formatData.choices[0]?.message?.content || '{"data":[]}';
               const parsedResources = JSON.parse(rawText).data.map((r: any, i: number) => ({...r, id: `res-${i}`}));
               
               setResources(parsedResources);
               reply = "I've searched the web using Tavily and updated your Resources tab with the best live materials I could find!";
            } catch (err: any) {
               console.error("Tavily/Groq API error:", err);
               reply = "I tried to search for resources, but encountered an error: " + (err.message || "Unknown error");
            }
         } else if (toolCall.function.name === 'find_scholarships') {
            const args = JSON.parse(toolCall.function.arguments);
            
            try {
               // 1. Fetch raw search results from Tavily
               const tavilyRes = await fetch("https://api.tavily.com/search", {
                 method: "POST",
                 headers: { "Content-Type": "application/json" },
                 body: JSON.stringify({
                   api_key: TAVILY_API_KEY,
                   query: args.query,
                   search_depth: "advanced",
                   include_answer: false,
                   max_results: 5
                 })
               });
               const tavilyData = await tavilyRes.json();
               
               // 2. Use Groq to format the results into a structured JSON object
               const groqFormatRes = await fetch("https://api.groq.com/openai/v1/chat/completions", {
                 method: "POST",
                 headers: {
                   "Authorization": `Bearer ${GROQ_API_KEY}`,
                   "Content-Type": "application/json"
                 },
                 body: JSON.stringify({
                   model: "llama-3.1-8b-instant",
                   messages: [
                     {
                       role: "system",
                       content: "You are a data formatting assistant. Your job is to extract raw search results and output them strictly as a JSON object."
                     },
                     {
                       role: "user",
                       content: `Format the following search results into a JSON object containing a "data" array. Each item in the array must represent a scholarship with the keys: "title", "provider", "amount" (e.g. "$5000", "Varies"), "deadline", "match" (number 1-100), "type" (e.g. "Merit-Based", "Need-Based"), and "link" (use url from results). Output ONLY JSON.\n\nSearch Results:\n${JSON.stringify(tavilyData.results)}`
                     }
                   ],
                   temperature: 0,
                   response_format: { type: "json_object" }
                 })
               });
               
               const formatData = await groqFormatRes.json();
               const rawText = formatData.choices[0]?.message?.content || '{"data":[]}';
               const parsedScholarships = JSON.parse(rawText).data.map((s: any, i: number) => ({...s, id: `schol-${i}`}));
               
               setScholarships(parsedScholarships);
               reply = "I've searched the web using Tavily and updated your Scholarships tab with live active scholarships you can apply for!";
            } catch (err: any) {
               console.error("Tavily/Groq API error:", err);
               reply = "I tried to search for scholarships, but encountered an error: " + (err.message || "Unknown error");
            }
         }
      }

      if (!reply) {
         reply = "I've updated your information.";
      }

      const newAssistantMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: reply,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setMessages(prev => [...prev, newAssistantMsg]);
      
      try {
        await setDoc(doc(db, 'chat_messages', newAssistantMsg.id), { ...newAssistantMsg, student_id: studentId });
      } catch (err) {
        console.error("Failed to save assistant message:", err);
      }
    } catch (error) {
      console.error("Error fetching from Groq:", error);
      setMessages(prev => [...prev, {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: "I'm having trouble connecting to my servers right now. Please try again later.",
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-4rem)] bg-gray-50/50 dark:bg-slate-950 transition-colors">
      {/* Header Area inside page */}
      <div className="shrink-0 p-6 max-w-5xl mx-auto w-full flex items-center justify-between border-b border-gray-100 dark:border-slate-800">
        <div className="flex items-center gap-4">
          <div className="h-10 w-10 rounded-full bg-gray-900 dark:bg-slate-800 flex items-center justify-center shadow-md">
            <BrainCircuit className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="text-lg font-medium text-gray-900 dark:text-slate-50">AI Counsellor</h2>
            <div className="flex items-center gap-1.5 mt-0.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              <span className="text-xs text-gray-500 dark:text-slate-400 font-medium">Online &middot; Powered by Groq Llama 3.1</span>
            </div>
          </div>
        </div>
        <div className="hidden sm:flex items-center gap-2">
           <div className="flex items-center gap-2 bg-white dark:bg-slate-900 px-3 py-1.5 rounded-full border border-gray-200 dark:border-slate-800">
             <Smile className="w-4 h-4 text-emerald-500" />
             <span className="text-xs font-medium text-gray-700 dark:text-slate-300">Detected: Receptive</span>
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
                  message.role === 'assistant' ? "bg-gray-900 dark:bg-slate-700" : "bg-gray-200 dark:bg-slate-800"
                )}>
                  {message.role === 'assistant' ? (
                    <Sparkles className="w-4 h-4 text-white" />
                  ) : (
                    <span className="text-xs font-semibold text-gray-700 dark:text-slate-400">A</span>
                  )}
                </div>
                <div className={cn(
                  "flex flex-col gap-1",
                  message.role === 'user' ? "items-end" : "items-start"
                )}>
                  <div className={cn(
                    "px-5 py-3.5 rounded-2xl text-sm leading-relaxed",
                    message.role === 'user' 
                      ? "bg-gray-900 dark:bg-slate-50 text-white dark:text-slate-900 rounded-tr-sm" 
                      : "bg-white dark:bg-slate-800 text-gray-800 dark:text-slate-200 border border-gray-100 dark:border-slate-700 rounded-tl-sm shadow-sm"
                  )}>
                    {message.content}
                  </div>
                  <span className="text-[10px] text-gray-400 dark:text-slate-500 font-medium px-1">{message.time}</span>
                </div>
              </motion.div>
            ))}
            
            {isTyping && (
              <motion.div 
                initial={{ opacity: 0, y: 5 }} 
                animate={{ opacity: 1, y: 0 }}
                className="flex gap-4 max-w-[85%]"
              >
                <div className="shrink-0 h-8 w-8 rounded-full bg-gray-900 dark:bg-slate-700 flex items-center justify-center">
                  <Sparkles className="w-4 h-4 text-white" />
                </div>
                <div className="px-5 py-4 rounded-2xl bg-white dark:bg-slate-800 border border-gray-100 dark:border-slate-700 rounded-tl-sm shadow-sm flex items-center gap-1.5">
                  <div className="w-1.5 h-1.5 rounded-full bg-gray-400 dark:bg-slate-500 animate-bounce" style={{ animationDelay: '0ms' }} />
                  <div className="w-1.5 h-1.5 rounded-full bg-gray-400 dark:bg-slate-500 animate-bounce" style={{ animationDelay: '150ms' }} />
                  <div className="w-1.5 h-1.5 rounded-full bg-gray-400 dark:bg-slate-500 animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Input Area */}
      <div className="shrink-0 bg-white dark:bg-slate-900 border-t border-gray-100 dark:border-slate-800 px-6 py-4">
        <div className="max-w-3xl mx-auto">
          {messages.length === 1 && (
            <div className="flex flex-wrap gap-2 mb-4">
              {suggestedPrompts.map((prompt, i) => (
                <button
                  key={i}
                  onClick={() => setInput(prompt)}
                  className="text-xs font-medium px-3 py-1.5 rounded-full bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 text-gray-600 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-700 hover:text-gray-900 dark:hover:text-slate-50 transition-colors"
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
                className="w-full bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-2xl pl-5 pr-14 py-4 text-sm text-gray-900 dark:text-slate-50 focus:outline-none focus:ring-2 focus:ring-gray-900/10 dark:focus:ring-slate-700 focus:border-gray-300 dark:focus:border-slate-600 transition-all placeholder:text-gray-400 dark:placeholder:text-slate-500"
              />
              <button 
                onClick={handleSend}
                disabled={!input.trim()}
                className="absolute right-2.5 p-2 bg-gray-900 dark:bg-slate-50 text-white dark:text-slate-900 rounded-xl hover:bg-gray-800 dark:hover:bg-slate-200 disabled:opacity-50 disabled:bg-gray-300 transition-colors"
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
