/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  BookOpen, 
  Calendar, 
  CheckCircle2, 
  Clock, 
  Plus, 
  Sparkles, 
  Timer, 
  Trash2,
  ChevronRight,
  LayoutDashboard,
  BrainCircuit,
  GraduationCap
} from 'lucide-react';
import { Subject, Task, DailyPlan } from './types.ts';
import { generateStudyPlan } from './services/aiService.ts';

export default function App() {
  const [subjects, setSubjects] = useState<Subject[]>(() => {
    const saved = localStorage.getItem('study_subjects');
    return saved ? JSON.parse(saved) : [];
  });
  
  const [tasks, setTasks] = useState<Task[]>(() => {
    const saved = localStorage.getItem('study_tasks');
    return saved ? JSON.parse(saved) : [];
  });

  const [activeTab, setActiveTab] = useState<'dashboard' | 'planner' | 'subjects'>('dashboard');
  const [dailyPlan, setDailyPlan] = useState<DailyPlan | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [pomodoro, setPomodoro] = useState({ timeLeft: 25 * 60, isActive: false, mode: 'work' as 'work' | 'break' });

  // Persistence
  useEffect(() => {
    localStorage.setItem('study_subjects', JSON.stringify(subjects));
  }, [subjects]);

  useEffect(() => {
    localStorage.setItem('study_tasks', JSON.stringify(tasks));
  }, [tasks]);

  // Pomodoro Logic
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (pomodoro.isActive && pomodoro.timeLeft > 0) {
      interval = setInterval(() => {
        setPomodoro(prev => ({ ...prev, timeLeft: prev.timeLeft - 1 }));
      }, 1000);
    } else if (pomodoro.timeLeft === 0) {
      const nextMode = pomodoro.mode === 'work' ? 'break' : 'work';
      setPomodoro({
        isActive: false,
        mode: nextMode,
        timeLeft: nextMode === 'work' ? 25 * 60 : 5 * 60
      });
      alert(nextMode === 'work' ? "Break over! Time to focus." : "Session complete! Take a break.");
    }
    return () => clearInterval(interval);
  }, [pomodoro.isActive, pomodoro.timeLeft]);

  const handleGeneratePlan = async () => {
    if (subjects.length === 0) {
      alert("Add some subjects first!");
      return;
    }
    setIsGenerating(true);
    const plan = await generateStudyPlan(subjects, tasks);
    setDailyPlan(plan);
    setIsGenerating(false);
    setActiveTab('planner');
  };

  const addSubject = (name: string, difficulty: number, examDate?: string) => {
    const colors = ['#3B82F6', '#EF4444', '#10B981', '#F59E0B', '#8B5CF6', '#EC4899'];
    const newSubject: Subject = {
      id: Math.random().toString(36).substring(2, 9),
      name,
      difficulty: difficulty as any,
      examDate,
      color: colors[subjects.length % colors.length]
    };
    setSubjects([...subjects, newSubject]);
  };

  const addTask = (title: string, subjectId: string, priority: 'low' | 'medium' | 'high') => {
    const newTask: Task = {
      id: Math.random().toString(36).substring(2, 9),
      subjectId,
      title,
      durationMinutes: 45,
      isCompleted: false,
      priority
    };
    setTasks([...tasks, newTask]);
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  return (
    <div className="min-h-screen bg-[#FDFCFB] text-[#1A1A1A] font-sans flex border-8 border-[#1A1A1A]">
      {/* Editorial Navigation Rail */}
      <nav className="w-20 border-r border-[#1A1A1A] flex flex-col items-center py-8 justify-between flex-shrink-0">
        <div className="flex flex-col gap-12 items-center">
          <div className="w-8 h-8 bg-[#1A1A1A] rounded-full"></div>
          
          <button 
            onClick={() => setActiveTab('dashboard')}
            className={`[writing-mode:vertical-rl] rotate-180 text-[10px] tracking-[0.2em] font-bold uppercase transition hover:opacity-100 ${activeTab === 'dashboard' ? 'opacity-100' : 'opacity-40'}`}
          >
            Dashboard
          </button>
          <button 
            onClick={() => setActiveTab('planner')}
            className={`[writing-mode:vertical-rl] rotate-180 text-[10px] tracking-[0.2em] font-bold uppercase transition hover:opacity-100 ${activeTab === 'planner' ? 'opacity-100' : 'opacity-40'}`}
          >
            Schedule
          </button>
          <button 
            onClick={() => setActiveTab('subjects')}
            className={`[writing-mode:vertical-rl] rotate-180 text-[10px] tracking-[0.2em] font-bold uppercase transition hover:opacity-100 ${activeTab === 'subjects' ? 'opacity-100' : 'opacity-40'}`}
          >
            Courses
          </button>
        </div>

        <div className="flex flex-col gap-4 items-center">
          <button 
            onClick={() => setPomodoro(p => ({ ...p, isActive: !p.isActive }))}
            className="w-10 h-10 border border-[#1A1A1A] flex items-center justify-center hover:bg-[#1A1A1A] hover:text-white transition"
          >
            {pomodoro.isActive ? <Timer size={16} /> : <Clock size={16} />}
          </button>
          <div className="text-[10px] font-bold">©2026</div>
        </div>
      </nav>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* HEADER SECTION */}
        <section className="h-[300px] border-b border-[#1A1A1A] flex flex-shrink-0">
          <div className="w-1/2 p-10 flex flex-col justify-end">
            <p className="text-[12px] font-bold uppercase tracking-widest mb-4">
              {activeTab === 'dashboard' && "Academic Command"}
              {activeTab === 'planner' && "Daily Sequences"}
              {activeTab === 'subjects' && "Course Directory"}
            </p>
            <h1 className="text-[100px] leading-[0.8] font-serif italic font-black -ml-2 select-none">
              {activeTab === 'dashboard' && "Monday"}
              {activeTab === 'planner' && "Plan"}
              {activeTab === 'subjects' && "Library"}
            </h1>
            <p className="mt-4 text-[14px] leading-relaxed max-w-[280px] opacity-70 italic">
              "Precision is the soul of excellence. Manage the minutes, and the hours will follow."
            </p>
          </div>
          <div className="w-1/2 border-l border-[#1A1A1A] p-10 flex items-center justify-center relative bg-white bg-opacity-50">
            <div className="text-[180px] font-serif font-black absolute opacity-5 -top-10 -right-4 select-none">
              {subjects.length}
            </div>
            
            <div className="flex flex-col items-center">
              <div className="w-48 h-48 rounded-full border-2 border-[#1A1A1A] flex items-center justify-center relative">
                <svg className="w-full h-full -rotate-90">
                  <circle cx="96" cy="96" r="88" stroke="currentColor" strokeWidth="12" fill="transparent" className="text-black opacity-10" />
                  <circle 
                    cx="96" cy="96" r="88" 
                    stroke="currentColor" strokeWidth="12" fill="transparent" 
                    strokeDasharray="552" 
                    strokeDashoffset={552 - (552 * (tasks.length > 0 ? (tasks.filter(t => t.isCompleted).length / tasks.length) : 0))} 
                    className="text-black transition-all duration-1000" 
                  />
                </svg>
                <div className="absolute flex flex-col items-center">
                  <span className="text-4xl font-serif italic">{tasks.length > 0 ? Math.round((tasks.filter(t => t.isCompleted).length / tasks.length) * 100) : 0}%</span>
                  <span className="text-[10px] uppercase font-bold tracking-tighter">Completion</span>
                </div>
              </div>
              <div className="mt-4 font-mono font-bold text-xl">{formatTime(pomodoro.timeLeft)}</div>
            </div>
          </div>
        </section>

        {/* BOTTOM CONTENT AREA */}
        <div className="flex-1 overflow-auto">
          <AnimatePresence mode="wait">
            {activeTab === 'dashboard' && (
              <motion.section 
                key="dashboard"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex h-full min-h-max"
              >
                {/* TIMELINE / TASKS */}
                <div className="w-2/3 p-10 border-r border-[#1A1A1A]">
                  <h3 className="text-[11px] uppercase font-black tracking-widest border-b border-[#1A1A1A] pb-2 mb-8 flex justify-between">
                    <span>Recent Tasks</span>
                    <span className="opacity-40">{new Date().toLocaleDateString()}</span>
                  </h3>
                  
                  <div className="space-y-8">
                    {tasks.length > 0 ? (
                      tasks.slice(0, 4).map((task, idx) => (
                        <div key={task.id} className="grid grid-cols-[80px_1fr] items-start group">
                          <span className="font-serif italic text-2xl opacity-20">0{idx + 1}</span>
                          <div className="border-l-2 border-[#1A1A1A] pl-6 pb-2">
                            <div className="flex items-center justify-between">
                              <h4 className={`font-bold text-xl ${task.isCompleted ? 'line-through opacity-40 italic' : ''}`}>{task.title}</h4>
                              <button 
                                onClick={() => setTasks(tasks.map(t => t.id === task.id ? { ...t, isCompleted: !t.isCompleted } : t))}
                                className="text-[10px] font-bold uppercase tracking-widest px-2 py-1 border border-[#1A1A1A] hover:bg-[#1A1A1A] hover:text-white transition"
                              >
                                {task.isCompleted ? 'Done' : 'Complete'}
                              </button>
                            </div>
                            <p className="text-sm font-mono mt-1 opacity-60">
                              {subjects.find(s => s.id === task.subjectId)?.name || 'General Study'}
                            </p>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="text-center py-20 border border-dashed border-[#1A1A1A] border-opacity-20 italic opacity-40">
                        No active assignments found in registry.
                      </div>
                    )}
                  </div>

                  <div className="mt-12">
                    <h3 className="text-[11px] uppercase font-black tracking-widest border-b border-[#1A1A1A] pb-2 mb-6">Workload Allocation</h3>
                    <div className="grid grid-cols-2 gap-8">
                      {subjects.slice(0, 4).map(subject => {
                         const subjectTasks = tasks.filter(t => t.subjectId === subject.id);
                         const progress = subjectTasks.length > 0 ? (subjectTasks.filter(t => !t.isCompleted).length / subjectTasks.length) * 100 : 0;
                         return (
                           <div key={subject.id} className="space-y-1">
                             <div className="flex justify-between text-[10px] font-bold uppercase tracking-wider">
                               <span>{subject.name}</span>
                               <span className="opacity-40">{Math.round(progress)}% Left</span>
                             </div>
                             <div className="h-1 w-full bg-[#E5E7EB]">
                               <div className="h-full bg-[#1A1A1A]" style={{ width: `${100 - progress}%` }}></div>
                             </div>
                           </div>
                         );
                      })}
                    </div>
                  </div>
                </div>

                {/* SIDEBAR STATS */}
                <div className="w-1/3 flex flex-col">
                  <div className="flex-1 p-8 border-b border-[#1A1A1A]">
                    <h3 className="text-[11px] uppercase font-black tracking-widest mb-6">Upcoming Deadlines</h3>
                    <div className="space-y-6">
                      {subjects.filter(s => s.examDate).sort((a, b) => new Date(a.examDate!).getTime() - new Date(b.examDate!).getTime()).map(subject => (
                        <div key={subject.id} className="space-y-1 border-b border-[#1A1A1A] border-opacity-10 pb-4">
                          <div className="flex justify-between items-start">
                            <p className="text-sm font-bold leading-tight">{subject.name} Finals</p>
                            <span className="text-[8px] font-black px-1.5 py-0.5 border border-[#1A1A1A] uppercase">Exam</span>
                          </div>
                          <p className="text-[10px] opacity-60 font-mono">{new Date(subject.examDate!).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</p>
                        </div>
                      ))}
                      {subjects.filter(s => s.examDate).length === 0 && (
                         <p className="text-[11px] italic opacity-40">No academic deadlines scheduled.</p>
                      )}
                    </div>
                  </div>
                  
                  <div className="h-40 bg-[#1A1A1A] text-white p-8 flex flex-col justify-center gap-2 group cursor-pointer overflow-hidden relative" onClick={handleGeneratePlan}>
                    <motion.div className="absolute inset-0 bg-white opacity-0 group-hover:opacity-10 transition-opacity" />
                    <Sparkles className="absolute right-4 top-4 opacity-20" size={40} />
                    <div className="text-4xl font-serif italic leading-none">{isGenerating ? '...' : String(tasks.filter(t => !t.isCompleted).length).padStart(2, '0')}</div>
                    <div className="text-[10px] uppercase tracking-widest font-black">
                      Tasks to be planned<br/>Optimize schedule →
                    </div>
                  </div>
                </div>
              </motion.section>
            )}

            {activeTab === 'subjects' && (
              <motion.section 
                key="subjects"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="p-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
              >
                <AddSubjectCard onAdd={addSubject} />
                {subjects.map(subject => (
                  <SubjectCard 
                    key={subject.id} 
                    subject={subject} 
                    onDelete={() => setSubjects(subjects.filter(s => s.id !== subject.id))}
                    onAddTask={(title, priority) => addTask(title, subject.id, priority)}
                  />
                ))}
              </motion.section>
            )}

            {activeTab === 'planner' && (
              <motion.section 
                key="planner"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex h-full min-h-max"
              >
                <div className="w-2/3 p-10 border-r border-[#1A1A1A] overflow-y-auto">
                  <h3 className="text-[11px] uppercase font-black tracking-widest border-b border-[#1A1A1A] pb-2 mb-8">Generated Study Sequence</h3>
                  
                  {dailyPlan ? (
                    <div className="space-y-12">
                      {dailyPlan.sessions.map((session, idx) => {
                        const subject = subjects.find(s => s.id === session.subjectId);
                        return (
                          <div key={session.id} className="grid grid-cols-[100px_1fr] items-start group">
                            <div className="flex flex-col">
                              <span className="font-serif italic text-2xl">{session.startTime}</span>
                              <span className="text-[10px] font-mono opacity-40">{session.endTime}</span>
                            </div>
                            <div className="border-l-2 border-[#1A1A1A] pl-8 pb-4">
                              <div className="flex items-center gap-3 mb-1">
                                <div className="h-2 w-2 rounded-full" style={{ backgroundColor: subject?.color || '#1A1A1A' }}></div>
                                <span className="text-[10px] font-black uppercase tracking-widest text-[#6B7280]">
                                  {subject?.name || 'General Activity'}
                                </span>
                              </div>
                              <h4 className="font-bold text-2xl leading-tight">{session.activity}</h4>
                              {idx < dailyPlan.sessions.length - 1 && (
                                <p className="text-xs italic opacity-50 mt-2">Next: {dailyPlan.sessions[idx+1].activity}</p>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center h-full py-20 border-2 border-dashed border-[#1A1A1A] border-opacity-10 text-center">
                      <BrainCircuit size={48} className="opacity-20 mb-4" />
                      <p className="font-serif italic text-xl opacity-40">The algorithm awaits your instructions.</p>
                      <button 
                        onClick={handleGeneratePlan}
                        className="mt-6 px-8 py-3 bg-[#1A1A1A] text-white font-bold uppercase tracking-widest text-xs hover:bg-black transition shadow-xl"
                      >
                        Initiate Logic
                      </button>
                    </div>
                  )}
                </div>

                <div className="w-1/3 p-10 flex flex-col">
                  {dailyPlan && (
                    <div className="flex-1">
                      <h3 className="text-[11px] uppercase font-black tracking-widest mb-6">AI Behavioral Analysis</h3>
                      <div className="bg-[#F3F4F6] p-8 border border-[#1A1A1A]">
                        <Sparkles size={24} className="mb-4" />
                        <p className="text-xl font-serif italic leading-relaxed text-[#1A1A1A]">
                          "{dailyPlan.aiAdvice}"
                        </p>
                      </div>
                      
                      <div className="mt-12 space-y-4">
                        <div className="flex items-center gap-3 text-[10px] font-black uppercase tracking-widest opacity-60">
                           <div className="w-4 h-[1px] bg-[#1A1A1A]"></div>
                           Strategy Notes
                        </div>
                        <ul className="text-xs space-y-4 font-medium italic opacity-70">
                          <li>• Priority sequence based on exam proximity.</li>
                          <li>• Cognitive load balanced across difficult subjects.</li>
                          <li>• Fixed recovery intervals maintained.</li>
                        </ul>
                      </div>
                    </div>
                  )}
                </div>
              </motion.section>
            )}
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}

// Updated Editorial Components
interface SubjectCardProps {
  subject: Subject;
  onDelete: () => void;
  onAddTask: (title: string, priority: 'low' | 'medium' | 'high') => void;
  key?: string | number;
}

function SubjectCard({ subject, onDelete, onAddTask }: SubjectCardProps) {
  const [showTaskForm, setShowTaskForm] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState('');

  return (
    <div className="bg-white border-2 border-[#1A1A1A] flex flex-col group hover:translate-x-[-4px] hover:translate-y-[-4px] hover:shadow-[8px_8px_0px_0px_rgba(26,26,26,1)] transition-all">
      <div className="p-8 flex-1">
        <div className="flex items-start justify-between mb-8">
          <div>
            <h3 className="font-serif italic font-black text-3xl leading-none">{subject.name}</h3>
            <div className="mt-3 flex items-center gap-3">
              <span className="text-[10px] font-black uppercase tracking-widest px-2 py-0.5 border border-[#1A1A1A]">
                Difficulty {subject.difficulty}/5
              </span>
              <div className="h-2 w-2 rounded-full" style={{ backgroundColor: subject.color }}></div>
            </div>
          </div>
          <button onClick={onDelete} className="p-2 border border-transparent hover:border-[#1A1A1A] transition">
            <Trash2 size={16} />
          </button>
        </div>

        {subject.examDate && (
          <div className="flex items-baseline gap-2 mb-8">
            <span className="text-[10px] font-black uppercase opacity-40">Finals:</span>
            <span className="text-sm font-mono font-bold underline underline-offset-4">{new Date(subject.examDate).toLocaleDateString()}</span>
          </div>
        )}

        <div className="mt-auto pt-8 border-t border-[#1A1A1A] border-opacity-10">
          {!showTaskForm ? (
            <button 
              onClick={() => setShowTaskForm(true)}
              className="w-full flex items-center justify-between group/btn"
            >
              <span className="text-[10px] font-black uppercase tracking-[0.2em] group-hover/btn:underline">Add Entry</span>
              <Plus size={16} />
            </button>
          ) : (
            <div className="space-y-4">
              <input 
                type="text" 
                placeholder="Log activity..."
                value={newTaskTitle}
                autoFocus
                onChange={(e) => setNewTaskTitle(e.target.value)}
                className="w-full bg-transparent border-b border-[#1A1A1A] pb-2 text-sm focus:outline-none focus:border-opacity-100 placeholder:opacity-30"
              />
              <div className="flex gap-4">
                <button 
                  onClick={() => {
                    if (newTaskTitle) {
                      onAddTask(newTaskTitle, 'medium');
                      setNewTaskTitle('');
                      setShowTaskForm(false);
                    }
                  }}
                  className="flex-1 py-2 bg-[#1A1A1A] text-white text-[10px] font-black uppercase tracking-widest hover:bg-black"
                >
                  Confirm
                </button>
                <button 
                  onClick={() => setShowTaskForm(false)}
                  className="px-4 py-2 text-[10px] font-black uppercase tracking-widest opacity-40"
                >
                  Abort
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function AddSubjectCard({ onAdd }: { onAdd: (n: string, diff: number, d?: string) => void }) {
  const [name, setName] = useState('');
  const [diff, setDiff] = useState(3);
  const [date, setDate] = useState('');

  return (
    <div className="bg-[#1A1A1A] text-white p-8 flex flex-col justify-between border-2 border-[#1A1A1A]">
      <div>
        <h3 className="font-serif italic text-3xl mb-8 leading-none">Enrollment</h3>
        <div className="space-y-6">
          <div className="space-y-2">
            <label className="text-[10px] font-black uppercase tracking-[0.2em] opacity-50">Identity</label>
            <input 
              type="text" 
              placeholder="Module Name" 
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-transparent border-b border-white border-opacity-20 pb-2 text-sm focus:outline-none focus:border-opacity-100 transition whitespace-nowrap overflow-hidden text-ellipsis"
            />
          </div>
          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-[0.2em] opacity-50">Stress (1-5)</label>
              <input 
                type="number" 
                min="1" max="5" value={diff}
                onChange={(e) => setDiff(Number(e.target.value))}
                className="w-full bg-transparent border-b border-white border-opacity-20 pb-2 text-sm focus:outline-none focus:border-opacity-100"
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-[0.2em] opacity-50">Milestone</label>
              <input 
                type="date" value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full bg-transparent border-b border-white border-opacity-20 pb-2 text-[10px] focus:outline-none focus:border-opacity-100"
              />
            </div>
          </div>
        </div>
      </div>
      <button 
        onClick={() => {
          if (name) {
            onAdd(name, diff, date);
            setName('');
            setDate('');
          }
        }}
        className="mt-12 w-full py-4 border-2 border-white text-white font-black uppercase tracking-[0.2em] text-[10px] hover:bg-white hover:text-[#1A1A1A] transition-all"
      >
        Registry Add →
      </button>
    </div>
  );
}
