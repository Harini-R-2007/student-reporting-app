import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  AlertCircle, 
  CheckCircle2, 
  Clock, 
  Plus, 
  Shield, 
  User, 
  LogOut, 
  ChevronRight, 
  MapPin, 
  MessageSquare, 
  Filter,
  BarChart3,
  Search,
  Loader2,
  Send,
  Sparkles,
  Bot,
  X,
  Minimize2,
  Maximize2,
  Zap,
  Bell,
  ThumbsUp,
  TrendingUp,
  Activity,
  Award,
  QrCode,
  Image as ImageIcon,
  ArrowUpCircle,
  AlertTriangle,
  ChevronDown
} from 'lucide-react';
import { Issue, Comment, UserRole, User as UserType, Notification, AnalyticsData } from './types';
import { analyzeIssue, getChatResponse, summarizeIssue, detectDuplicates, rewriteComplaint, analyzeImage } from './services/geminiService';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  PieChart, Pie, Cell, LineChart, Line, AreaChart, Area
} from 'recharts';
import { QRCodeSVG } from 'qrcode.react';

const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];
const LOCATIONS = ["Block A", "Block B", "Lab 1", "Library", "Hostel", "Canteen"];

function NotificationCenter({ userId, notifications, onRead }: { userId: number, notifications: Notification[], onRead: (id: number) => void }) {
  const [isOpen, setIsOpen] = useState(false);
  const unreadCount = notifications.filter(n => !n.is_read).length;

  return (
    <div className="relative">
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all relative"
      >
        <Bell className="h-6 w-6" />
        {unreadCount > 0 && (
          <span className="absolute top-1.5 right-1.5 h-4 w-4 bg-red-500 text-white text-[10px] font-bold flex items-center justify-center rounded-full border-2 border-white">
            {unreadCount}
          </span>
        )}
      </button>

      <AnimatePresence>
        {isOpen && (
          <>
            <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />
            <motion.div
              initial={{ opacity: 0, y: 10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.95 }}
              className="absolute right-0 mt-2 w-80 bg-white rounded-2xl shadow-2xl border border-slate-100 z-50 overflow-hidden"
            >
              <div className="p-4 border-b border-slate-50 bg-slate-50/50 flex items-center justify-between">
                <h3 className="font-bold text-slate-900">Notifications</h3>
                <span className="text-[10px] font-bold text-indigo-600 uppercase tracking-widest">{unreadCount} New</span>
              </div>
              <div className="max-h-96 overflow-y-auto">
                {notifications.length === 0 ? (
                  <div className="p-8 text-center text-slate-400">
                    <Bell className="h-8 w-8 mx-auto mb-2 opacity-20" />
                    <p className="text-sm">No notifications yet</p>
                  </div>
                ) : (
                  notifications.map(n => (
                    <div 
                      key={n.id} 
                      onClick={() => onRead(n.id)}
                      className={`p-4 border-b border-slate-50 hover:bg-slate-50 transition-colors cursor-pointer ${!n.is_read ? 'bg-indigo-50/30' : ''}`}
                    >
                      <p className="text-sm text-slate-700 leading-relaxed">{n.text}</p>
                      <p className="text-[10px] text-slate-400 mt-1">{new Date(n.created_at).toLocaleString()}</p>
                    </div>
                  ))
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}

function AnalyticsDashboard({ data }: { data: AnalyticsData }) {
  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {data.healthScores.map(h => (
          <div key={h.location} className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">{h.location}</span>
              <Activity className={`h-4 w-4 ${h.score > 80 ? 'text-emerald-500' : h.score > 60 ? 'text-amber-500' : 'text-red-500'}`} />
            </div>
            <div className="flex items-end justify-between">
              <h4 className="text-3xl font-display font-bold text-slate-900">{h.score}%</h4>
              <span className="text-[10px] font-bold text-slate-400">Health Score</span>
            </div>
            <div className="mt-4 h-2 bg-slate-100 rounded-full overflow-hidden">
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: `${h.score}%` }}
                className={`h-full rounded-full ${h.score > 80 ? 'bg-emerald-500' : h.score > 60 ? 'bg-amber-500' : 'bg-red-500'}`}
              />
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm">
          <h3 className="text-lg font-bold text-slate-900 mb-6 flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-indigo-600" />
            Complaints by Category
          </h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.categoryStats}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="category" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#fff', borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                  cursor={{ fill: '#f8fafc' }}
                />
                <Bar dataKey="count" fill="#6366f1" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm">
          <h3 className="text-lg font-bold text-slate-900 mb-6 flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-emerald-600" />
            Location Problem Trends
          </h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data.locationStats}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="count"
                  nameKey="location"
                >
                  {data.locationStats.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ backgroundColor: '#fff', borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm">
        <h3 className="text-lg font-bold text-slate-900 mb-6 flex items-center gap-2">
          <Award className="h-5 w-5 text-amber-500" />
          Staff Performance Score
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="text-left border-b border-slate-50">
                <th className="pb-4 text-xs font-bold text-slate-400 uppercase tracking-widest">Staff Member</th>
                <th className="pb-4 text-xs font-bold text-slate-400 uppercase tracking-widest">Resolved</th>
                <th className="pb-4 text-xs font-bold text-slate-400 uppercase tracking-widest">Avg. Time</th>
                <th className="pb-4 text-xs font-bold text-slate-400 uppercase tracking-widest">Efficiency</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {data.staffStats.map(s => (
                <tr key={s.username} className="group hover:bg-slate-50/50 transition-colors">
                  <td className="py-4 font-bold text-slate-700">{s.username}</td>
                  <td className="py-4 text-slate-600">{s.resolved_count} issues</td>
                  <td className="py-4 text-slate-600">
                    {s.resolved_count > 0 ? `${Math.round(s.total_resolution_time / s.resolved_count)} mins` : 'N/A'}
                  </td>
                  <td className="py-4">
                    <div className="flex items-center gap-2">
                      <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden max-w-[100px]">
                        <div 
                          className="h-full bg-indigo-500 rounded-full" 
                          style={{ width: `${Math.min(100, s.resolved_count * 10)}%` }} 
                        />
                      </div>
                      <span className="text-xs font-bold text-indigo-600">{Math.min(100, s.resolved_count * 10)}%</span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function AIAssistant({ issues }: { issues: Issue[] }) {
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [messages, setMessages] = useState<{ role: 'user' | 'assistant', text: string }[]>([
    { role: 'assistant', text: "Hi! I'm your Campus Assistant. How can I help you with campus issues today?" }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMsg = input;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setLoading(true);

    const context = issues.slice(0, 5).map(i => `${i.title}: ${i.status}`).join(', ');
    const response = await getChatResponse(userMsg, context);
    
    setMessages(prev => [...prev, { role: 'assistant', text: response || "I'm sorry, I couldn't process that." }]);
    setLoading(false);
  };

  if (!isOpen) {
    return (
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 h-14 w-14 bg-indigo-600 text-white rounded-full shadow-2xl flex items-center justify-center z-50 group"
      >
        <Bot className="h-6 w-6 group-hover:animate-pulse" />
        <div className="absolute -top-1 -right-1 h-4 w-4 bg-emerald-500 rounded-full border-2 border-white" />
      </motion.button>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.9 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      className={`fixed bottom-6 right-6 w-80 sm:w-96 bg-white rounded-3xl shadow-2xl border border-slate-200 z-50 overflow-hidden flex flex-col transition-all duration-300 ${isMinimized ? 'h-16' : 'h-[500px]'}`}
    >
      <div className="p-4 bg-indigo-600 text-white flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Bot className="h-5 w-5" />
          <span className="font-bold">Campus Assistant</span>
          <span className="h-2 w-2 bg-emerald-400 rounded-full animate-pulse" />
        </div>
        <div className="flex items-center gap-1">
          <button onClick={() => setIsMinimized(!isMinimized)} className="p-1 hover:bg-white/20 rounded">
            {isMinimized ? <Maximize2 className="h-4 w-4" /> : <Minimize2 className="h-4 w-4" />}
          </button>
          <button onClick={() => setIsOpen(false)} className="p-1 hover:bg-white/20 rounded">
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {!isMinimized && (
        <>
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50/50">
            {messages.map((msg, i) => (
              <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[80%] p-3 rounded-2xl text-sm ${
                  msg.role === 'user' 
                    ? 'bg-indigo-600 text-white rounded-tr-none shadow-md shadow-indigo-100' 
                    : 'bg-white text-slate-700 border border-slate-100 rounded-tl-none shadow-sm'
                }`}>
                  {msg.text}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex justify-start">
                <div className="bg-white p-3 rounded-2xl rounded-tl-none border border-slate-100 shadow-sm">
                  <Loader2 className="h-4 w-4 animate-spin text-indigo-600" />
                </div>
              </div>
            )}
          </div>
          <form onSubmit={handleSend} className="p-4 bg-white border-t border-slate-100 flex gap-2">
            <input
              type="text"
              placeholder="Ask me anything..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              className="flex-1 px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
            />
            <button type="submit" className="p-2 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-colors">
              <Send className="h-4 w-4" />
            </button>
          </form>
        </>
      )}
    </motion.div>
  );
}

function Auth({ onLogin }: { onLogin: (user: UserType) => void }) {
  const [isRegister, setIsRegister] = useState(false);
  const [role, setRole] = useState<UserRole>('student');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const endpoint = isRegister ? '/api/register' : '/api/login';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password, role })
      });
      const data = await res.json();
      if (res.ok) {
        onLogin(data);
      } else {
        setError(data.error || 'Authentication failed');
      }
    } catch (err) {
      setError('Connection error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-md w-full bg-white p-8 rounded-3xl shadow-xl border border-slate-200"
      >
        <div className="text-center mb-8">
          <div className="mx-auto h-16 w-16 bg-indigo-600 rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-200 mb-6">
            <Shield className="h-8 w-8 text-white" />
          </div>
          <h1 className="text-3xl font-display font-bold text-slate-900 tracking-tight">CampusResolve</h1>
          <p className="mt-2 text-slate-500">{isRegister ? 'Create your account' : 'Welcome back'}</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && <div className="p-3 bg-red-50 text-red-600 text-sm rounded-xl border border-red-100">{error}</div>}
          
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-1">Username</label>
            <input
              required
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-slate-700 mb-1">Password</label>
            <input
              required
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
            />
          </div>

          {isRegister && (
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1">Role</label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setRole('student')}
                  className={`py-2 rounded-xl text-sm font-bold border transition-all ${role === 'student' ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-slate-600 border-slate-200'}`}
                >
                  Student
                </button>
                <button
                  type="button"
                  onClick={() => setRole('staff')}
                  className={`py-2 rounded-xl text-sm font-bold border transition-all ${role === 'staff' ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-slate-600 border-slate-200'}`}
                >
                  Staff
                </button>
              </div>
            </div>
          )}

          <button
            disabled={loading}
            type="submit"
            className="w-full py-4 bg-indigo-600 text-white rounded-2xl font-bold hover:bg-indigo-700 shadow-lg shadow-indigo-200 transition-all disabled:opacity-50"
          >
            {loading ? <Loader2 className="h-5 w-5 animate-spin mx-auto" /> : (isRegister ? 'Register' : 'Login')}
          </button>
        </form>

        <div className="mt-6 text-center">
          <button 
            onClick={() => setIsRegister(!isRegister)}
            className="text-sm font-medium text-indigo-600 hover:text-indigo-700"
          >
            {isRegister ? 'Already have an account? Login' : "Don't have an account? Register"}
          </button>
        </div>
      </motion.div>
    </div>
  );
}

export default function App() {
  const [user, setUser] = useState<UserType | null>(null);
  const [issues, setIssues] = useState<Issue[]>([]);
  const [loading, setLoading] = useState(true);
  const [showReportForm, setShowReportForm] = useState(false);
  const [selectedIssue, setSelectedIssue] = useState<Issue | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('All');
  const [sortBy, setSortBy] = useState<'date' | 'votes'>('date');
  const [aiSummary, setAiSummary] = useState<string | null>(null);
  const [isSummarizing, setIsSummarizing] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [showAnalytics, setShowAnalytics] = useState(false);
  const [isRewriting, setIsRewriting] = useState(false);
  const [duplicateWarning, setDuplicateWarning] = useState<Issue | null>(null);
  const [qrLocation, setQrLocation] = useState<string | null>(null);

  // Form state
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'Infrastructure',
    location: '',
    is_anonymous: false
  });
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const loc = params.get('location');
    if (loc && LOCATIONS.includes(loc)) {
      setFormData(prev => ({ ...prev, location: loc }));
      setShowReportForm(true);
    }
  }, []);

  useEffect(() => {
    if (user) {
      fetchIssues();
      fetchNotifications();
      if (user.role === 'staff') fetchAnalytics();
    }
  }, [user, sortBy]);

  useEffect(() => {
    if (selectedIssue) {
      fetchComments(selectedIssue.id);
    }
  }, [selectedIssue]);

  const fetchIssues = async () => {
    if (!user) return;
    try {
      const res = await fetch(`/api/issues?userId=${user.id}&role=${user.role}&sortBy=${sortBy}`);
      const data = await res.json();
      setIssues(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchNotifications = async () => {
    if (!user) return;
    try {
      const res = await fetch(`/api/notifications/${user.id}`);
      const data = await res.json();
      setNotifications(data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchAnalytics = async () => {
    try {
      const res = await fetch('/api/analytics');
      const data = await res.json();
      setAnalytics(data);
    } catch (err) {
      console.error(err);
    }
  };

  const markNotificationRead = async (id: number) => {
    try {
      await fetch(`/api/notifications/${id}/read`, { method: 'POST' });
      fetchNotifications();
    } catch (err) {
      console.error(err);
    }
  };

  const fetchComments = async (id: number) => {
    try {
      const res = await fetch(`/api/issues/${id}/comments`);
      const data = await res.json();
      setComments(data);
      setAiSummary(null); // Reset summary when issue changes
    } catch (err) {
      console.error(err);
    }
  };

  const handleSummarize = async () => {
    if (!selectedIssue || isSummarizing) return;
    setIsSummarizing(true);
    const summary = await summarizeIssue(selectedIssue, comments);
    setAiSummary(summary || "Could not generate summary.");
    setIsSummarizing(false);
  };

  const handleReportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setIsAnalyzing(true);
    
    // Use Gemini to suggest priority, sentiment and verify category
    const analysis = await analyzeIssue(formData.title, formData.description);
    
    try {
      const res = await fetch('/api/issues', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          priority: analysis.priority || 'Medium',
          sentiment: analysis.sentiment || 'Neutral',
          urgency_score: analysis.urgency_score || 50,
          user_id: user.id
        })
      });
      
      if (res.ok) {
        setShowReportForm(false);
        setFormData({ title: '', description: '', category: 'Infrastructure', location: '', is_anonymous: false });
        setDuplicateWarning(null);
        fetchIssues();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleRewrite = async () => {
    if (!formData.description.trim()) return;
    setIsRewriting(true);
    const rewritten = await rewriteComplaint(formData.description);
    setFormData(prev => ({ ...prev, description: rewritten || prev.description }));
    setIsRewriting(false);
  };

  const handleTitleChange = async (title: string) => {
    setFormData(prev => ({ ...prev, title }));
    if (title.length > 10) {
      const result = await detectDuplicates(title, issues);
      if (result.duplicateId && result.confidence > 0.7) {
        const dup = issues.find(i => i.id === result.duplicateId);
        if (dup) setDuplicateWarning(dup);
      } else {
        setDuplicateWarning(null);
      }
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = async () => {
      const base64 = reader.result as string;
      const base64Data = base64.split(',')[1];
      setIsAnalyzing(true);
      const result = await analyzeImage(base64Data);
      setFormData(prev => ({ 
        ...prev, 
        category: result.category || prev.category,
        image_url: base64
      }));
      setIsAnalyzing(false);
    };
    reader.readAsDataURL(file);
  };

  const handleVote = async (issueId: number) => {
    if (!user) return;
    try {
      const res = await fetch(`/api/issues/${issueId}/vote`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user.id })
      });
      if (res.ok) {
        fetchIssues();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const updateIssueStatus = async (id: number, status: string) => {
    try {
      const res = await fetch(`/api/issues/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status, staff_id: user?.id })
      });
      if (res.ok) {
        fetchIssues();
        if (user?.role === 'staff') fetchAnalytics();
        if (selectedIssue?.id === id) {
          const updated = await res.json();
          setSelectedIssue(updated);
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  const postComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim() || !selectedIssue || !user) return;

    try {
      const res = await fetch(`/api/issues/${selectedIssue.id}/comments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          author_id: user.id,
          author_name: user.role === 'staff' ? 'Staff Member' : user.username,
          text: newComment
        })
      });
      if (res.ok) {
        setNewComment('');
        fetchComments(selectedIssue.id);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const filteredIssues = issues.filter(issue => {
    const matchesSearch = issue.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          issue.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = filterStatus === 'All' || issue.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  if (!user) {
    return <Auth onLogin={setUser} />;
  }

  const role = user.role;

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => { setUser(null); setSelectedIssue(null); }}>
            <div className="h-8 w-8 bg-indigo-600 rounded-lg flex items-center justify-center">
              <Shield className="h-5 w-5 text-white" />
            </div>
            <span className="text-xl font-display font-bold text-slate-900">CampusResolve</span>
            <span className={`ml-2 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded-full ${role === 'staff' ? 'bg-emerald-100 text-emerald-700' : 'bg-indigo-100 text-indigo-700'}`}>
              {role}
            </span>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden sm:flex flex-col items-end mr-2">
              <span className="text-xs font-bold text-slate-900">{user.username}</span>
              <span className="text-[10px] text-slate-400 capitalize">{user.role}</span>
            </div>
            
            <NotificationCenter 
              userId={user.id} 
              notifications={notifications} 
              onRead={markNotificationRead} 
            />

            <button 
              onClick={() => setUser(null)}
              className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
              title="Logout"
            >
              <LogOut className="h-5 w-5" />
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Sidebar / Stats */}
          <div className="lg:col-span-3 space-y-6">
            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xl shadow-slate-200/50 overflow-hidden relative group">
              <div className="absolute top-0 right-0 -mt-4 -mr-4 h-24 w-24 bg-indigo-50 rounded-full blur-3xl group-hover:bg-indigo-100 transition-colors" />
              <h2 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-6 flex items-center gap-2">
                <BarChart3 className="h-4 w-4" />
                Campus Overview
              </h2>
              <div className="space-y-6 relative">
                <div className="flex items-center justify-between p-3 rounded-2xl bg-amber-50/50 border border-amber-100/50">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 bg-amber-100 rounded-xl flex items-center justify-center">
                      <AlertCircle className="h-5 w-5 text-amber-600" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-500">Pending</p>
                      <p className="text-xl font-display font-bold text-slate-900">{issues.filter(i => i.status === 'Pending').length}</p>
                    </div>
                  </div>
                </div>
                <div className="flex items-center justify-between p-3 rounded-2xl bg-indigo-50/50 border border-indigo-100/50">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 bg-indigo-100 rounded-xl flex items-center justify-center">
                      <Clock className="h-5 w-5 text-indigo-600" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-500">Active</p>
                      <p className="text-xl font-display font-bold text-slate-900">{issues.filter(i => i.status === 'In Progress').length}</p>
                    </div>
                  </div>
                </div>
                <div className="flex items-center justify-between p-3 rounded-2xl bg-emerald-50/50 border border-emerald-100/50">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 bg-emerald-100 rounded-xl flex items-center justify-center">
                      <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-500">Resolved</p>
                      <p className="text-xl font-display font-bold text-slate-900">{issues.filter(i => i.status === 'Resolved').length}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {role === 'staff' && (
              <button
                onClick={() => setShowAnalytics(!showAnalytics)}
                className={`w-full flex items-center justify-center gap-3 p-5 rounded-3xl font-bold transition-all shadow-2xl ${showAnalytics ? 'bg-slate-900 text-white' : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 shadow-slate-200/50'}`}
              >
                <BarChart3 className="h-6 w-6" />
                {showAnalytics ? 'Hide Analytics' : 'Show Analytics'}
              </button>
            )}

            {role === 'student' && (
              <motion.button
                whileHover={{ scale: 1.02, y: -2 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setShowReportForm(true)}
                className="w-full flex items-center justify-center gap-3 p-5 bg-indigo-600 text-white rounded-3xl font-bold hover:bg-indigo-700 shadow-2xl shadow-indigo-200 transition-all"
              >
                <Plus className="h-6 w-6" />
                Report New Issue
              </motion.button>
            )}

            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                <QrCode className="h-4 w-4" />
                Location QR
              </h3>
              <div className="space-y-3">
                <select 
                  onChange={(e) => setQrLocation(e.target.value)}
                  className="w-full p-2 text-xs bg-slate-50 border border-slate-100 rounded-lg focus:outline-none"
                >
                  <option value="">Select Location</option>
                  {LOCATIONS.map(l => <option key={l} value={l}>{l}</option>)}
                </select>
                {qrLocation && (
                  <div className="flex flex-col items-center gap-2 p-4 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                    <QRCodeSVG value={`${window.location.origin}?location=${qrLocation}`} size={100} />
                    <p className="text-[10px] text-slate-400">Scan to report for {qrLocation}</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Main Content Area */}
          <div className="lg:col-span-9 space-y-6">
            {showAnalytics && analytics ? (
              <AnalyticsDashboard data={analytics} />
            ) : (
              <>
                {/* Search and Filters */}
                <div className="flex flex-col sm:flex-row gap-4">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                    <input
                      type="text"
                      placeholder="Search issues..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full pl-10 pr-4 py-3 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all shadow-sm"
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <Filter className="h-5 w-5 text-slate-400" />
                    <select
                      value={filterStatus}
                      onChange={(e) => setFilterStatus(e.target.value)}
                      className="bg-white border border-slate-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all shadow-sm"
                    >
                      <option value="All">All Status</option>
                      <option value="Pending">Pending</option>
                      <option value="In Progress">In Progress</option>
                      <option value="Resolved">Resolved</option>
                    </select>
                    <select
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value as any)}
                      className="bg-white border border-slate-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all shadow-sm"
                    >
                      <option value="date">Newest</option>
                      <option value="votes">Most Upvoted</option>
                    </select>
                  </div>
                </div>

                {/* Issues List */}
                <div className="grid grid-cols-1 gap-4">
                  {loading ? (
                    <div className="flex flex-col items-center justify-center py-20 text-slate-400">
                      <Loader2 className="h-10 w-10 animate-spin mb-4" />
                      <p>Loading issues...</p>
                    </div>
                  ) : filteredIssues.length === 0 ? (
                    <div className="text-center py-20 bg-white rounded-3xl border border-dashed border-slate-300">
                      <BarChart3 className="h-12 w-12 text-slate-200 mx-auto mb-4" />
                      <h3 className="text-lg font-semibold text-slate-900">No issues found</h3>
                      <p className="text-slate-500">Try adjusting your search or filters.</p>
                    </div>
                  ) : (
                    filteredIssues.map((issue) => (
                      <motion.div
                        layoutId={`issue-${issue.id}`}
                        key={issue.id}
                        onClick={() => setSelectedIssue(issue)}
                        className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm hover:shadow-xl hover:border-indigo-200 transition-all cursor-pointer group relative overflow-hidden"
                      >
                        {issue.escalation_level > 0 && (
                          <div className={`absolute top-0 left-0 w-1 h-full ${issue.escalation_level === 2 ? 'bg-red-500' : 'bg-amber-500'}`} />
                        )}
                        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                          <div className="space-y-3">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                                issue.priority === 'Urgent' ? 'bg-red-100 text-red-700' :
                                issue.priority === 'High' ? 'bg-orange-100 text-orange-700' :
                                issue.priority === 'Medium' ? 'bg-blue-100 text-blue-700' :
                                'bg-slate-100 text-slate-700'
                              }`}>
                                {issue.priority}
                              </span>
                              {issue.sentiment && (
                                <span className="px-2 py-0.5 bg-slate-100 text-slate-600 rounded-full text-[10px] font-bold uppercase tracking-wider flex items-center gap-1">
                                  <Activity className="h-3 w-3" />
                                  {issue.sentiment}
                                </span>
                              )}
                              {issue.escalation_level > 0 && (
                                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider flex items-center gap-1 ${issue.escalation_level === 2 ? 'bg-red-600 text-white' : 'bg-amber-100 text-amber-700'}`}>
                                  <AlertTriangle className="h-3 w-3" />
                                  Escalated: {issue.escalation_level === 2 ? 'Principal' : 'HOD'}
                                </span>
                              )}
                              <span className="text-xs font-medium text-slate-400">•</span>
                              <span className="text-xs font-medium text-slate-500">{issue.category}</span>
                            </div>
                            <h3 className="text-xl font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">{issue.title}</h3>
                            <p className="text-slate-600 line-clamp-2 text-sm leading-relaxed">{issue.description}</p>
                            <div className="flex flex-wrap items-center gap-4 pt-2">
                              <div className="flex items-center gap-1.5 text-slate-400 text-xs">
                                <MapPin className="h-3.5 w-3.5" />
                                {issue.location}
                              </div>
                              <div className="flex items-center gap-1.5 text-slate-400 text-xs">
                                <Clock className="h-3.5 w-3.5" />
                                {new Date(issue.created_at).toLocaleDateString()}
                              </div>
                              <div className="flex items-center gap-1.5 text-indigo-600 text-xs font-bold">
                                <ThumbsUp className="h-3.5 w-3.5" />
                                {issue.votes} Upvotes
                              </div>
                            </div>
                          </div>
                          <div className="flex flex-col items-end gap-3">
                            <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm font-semibold ${
                              issue.status === 'Resolved' ? 'bg-emerald-50 text-emerald-700' :
                              issue.status === 'In Progress' ? 'bg-indigo-50 text-indigo-700' :
                              'bg-amber-50 text-amber-700'
                            }`}>
                              {issue.status === 'Resolved' ? <CheckCircle2 className="h-4 w-4" /> : 
                               issue.status === 'In Progress' ? <Clock className="h-4 w-4" /> : 
                               <AlertCircle className="h-4 w-4" />}
                              {issue.status}
                            </div>
                            {role === 'student' && (
                              <button 
                                onClick={(e) => { e.stopPropagation(); handleVote(issue.id); }}
                                className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all"
                              >
                                <ThumbsUp className="h-5 w-5" />
                              </button>
                            )}
                          </div>
                        </div>
                      </motion.div>
                    ))
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      </main>

      {/* Report Form Modal */}
      <AnimatePresence>
        {showReportForm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowReportForm(false)}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl overflow-hidden"
            >
              <div className="p-8">
                <div className="flex items-center justify-between mb-8">
                  <h2 className="text-2xl font-display font-bold text-slate-900">Report an Issue</h2>
                  <button onClick={() => setShowReportForm(false)} className="text-slate-400 hover:text-slate-600">
                    <Plus className="h-6 w-6 rotate-45" />
                  </button>
                </div>

                <form onSubmit={handleReportSubmit} className="space-y-6">
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-700">Issue Title</label>
                    <input
                      required
                      type="text"
                      placeholder="Briefly describe the problem"
                      value={formData.title}
                      onChange={(e) => handleTitleChange(e.target.value)}
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                    />
                    {duplicateWarning && (
                      <motion.div 
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        className="p-4 bg-amber-50 border border-amber-200 rounded-xl space-y-2"
                      >
                        <p className="text-xs font-bold text-amber-800 flex items-center gap-1">
                          <AlertTriangle className="h-3 w-3" />
                          Similar Issue Detected
                        </p>
                        <p className="text-xs text-amber-700">Someone already reported: "{duplicateWarning.title}". You can upvote it instead of creating a new one.</p>
                        <button 
                          type="button"
                          onClick={() => { handleVote(duplicateWarning.id); setShowReportForm(false); }}
                          className="text-xs font-bold text-indigo-600 flex items-center gap-1"
                        >
                          <ThumbsUp className="h-3 w-3" />
                          Upvote Existing Issue
                        </button>
                      </motion.div>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-slate-700">Category</label>
                      <select
                        value={formData.category}
                        onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                        className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                      >
                        <option>Infrastructure</option>
                        <option>Academic</option>
                        <option>Safety</option>
                        <option>Health</option>
                        <option>IT Services</option>
                        <option>Other</option>
                      </select>
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-slate-700">Location</label>
                      <select
                        required
                        value={formData.location}
                        onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                        className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                      >
                        <option value="">Select Location</option>
                        {LOCATIONS.map(l => <option key={l} value={l}>{l}</option>)}
                      </select>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <label className="text-sm font-bold text-slate-700">Detailed Description</label>
                      <button
                        type="button"
                        onClick={handleRewrite}
                        disabled={isRewriting || !formData.description}
                        className="text-xs font-bold text-indigo-600 hover:text-indigo-700 flex items-center gap-1 disabled:opacity-50"
                      >
                        {isRewriting ? <Loader2 className="h-3 w-3 animate-spin" /> : <Sparkles className="h-3 w-3" />}
                        AI Writing Assistant
                      </button>
                    </div>
                    <textarea
                      required
                      rows={4}
                      placeholder="Provide more details about the issue..."
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all resize-none"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-slate-700">Image Evidence</label>
                      <div className="relative group">
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleImageUpload}
                          className="hidden"
                          id="image-upload"
                        />
                        <label 
                          htmlFor="image-upload"
                          className="flex items-center justify-center gap-2 p-4 border-2 border-dashed border-slate-200 rounded-2xl hover:border-indigo-500 hover:bg-indigo-50 cursor-pointer transition-all"
                        >
                          {formData.image_url ? (
                            <img src={formData.image_url} className="h-20 w-20 object-cover rounded-lg" />
                          ) : (
                            <>
                              <ImageIcon className="h-6 w-6 text-slate-400" />
                              <span className="text-xs text-slate-500">Upload Image</span>
                            </>
                          )}
                        </label>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 p-4 bg-indigo-50 rounded-2xl border border-indigo-100 h-fit self-end">
                      <input
                        type="checkbox"
                        id="anonymous"
                        checked={formData.is_anonymous}
                        onChange={(e) => setFormData({ ...formData, is_anonymous: e.target.checked })}
                        className="h-5 w-5 rounded border-indigo-300 text-indigo-600 focus:ring-indigo-500"
                      />
                      <label htmlFor="anonymous" className="text-sm font-medium text-indigo-900">
                        Report anonymously
                      </label>
                    </div>
                  </div>

                  <button
                    disabled={isAnalyzing}
                    type="submit"
                    className="w-full flex items-center justify-center gap-2 py-4 bg-indigo-600 text-white rounded-2xl font-bold hover:bg-indigo-700 shadow-lg shadow-indigo-200 transition-all disabled:opacity-50"
                  >
                    {isAnalyzing ? (
                      <>
                        <Loader2 className="h-5 w-5 animate-spin" />
                        AI Analyzing & Submitting...
                      </>
                    ) : (
                      'Submit Report'
                    )}
                  </button>
                </form>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Issue Detail Modal */}
      <AnimatePresence>
        {selectedIssue && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedIssue(null)}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-4xl bg-white rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
            >
              <div className="flex-1 overflow-y-auto">
                <div className="p-8">
                  <div className="flex items-start justify-between mb-6">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                          selectedIssue.priority === 'Urgent' ? 'bg-red-100 text-red-700' :
                          selectedIssue.priority === 'High' ? 'bg-orange-100 text-orange-700' :
                          selectedIssue.priority === 'Medium' ? 'bg-blue-100 text-blue-700' :
                          'bg-slate-100 text-slate-700'
                        }`}>
                          {selectedIssue.priority}
                        </span>
                        <span className="text-xs font-medium text-slate-400">•</span>
                        <span className="text-xs font-medium text-slate-500">{selectedIssue.category}</span>
                      </div>
                      <h2 className="text-3xl font-display font-bold text-slate-900">{selectedIssue.title}</h2>
                    </div>
                    <button onClick={() => setSelectedIssue(null)} className="text-slate-400 hover:text-slate-600 p-2">
                      <Plus className="h-6 w-6 rotate-45" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    <div className="lg:col-span-2 space-y-8">
                      <div className="prose prose-slate max-w-none">
                        <p className="text-slate-600 leading-relaxed whitespace-pre-wrap">{selectedIssue.description}</p>
                        {selectedIssue.image_url && (
                          <div className="mt-6">
                            <img src={selectedIssue.image_url} className="w-full rounded-3xl shadow-lg border border-slate-100" />
                          </div>
                        )}
                      </div>

                      {role === 'staff' && (
                        <div className="bg-indigo-50/50 border border-indigo-100 p-6 rounded-3xl space-y-4">
                          <div className="flex items-center justify-between">
                            <h4 className="text-sm font-bold text-indigo-900 flex items-center gap-2">
                              <Sparkles className="h-4 w-4" />
                              AI Analysis Summary
                            </h4>
                            {!aiSummary && (
                              <button
                                onClick={handleSummarize}
                                disabled={isSummarizing}
                                className="text-xs font-bold text-indigo-600 hover:text-indigo-700 flex items-center gap-1 disabled:opacity-50"
                              >
                                {isSummarizing ? <Loader2 className="h-3 w-3 animate-spin" /> : <Zap className="h-3 w-3" />}
                                Generate Summary
                              </button>
                            )}
                          </div>
                          {aiSummary ? (
                            <motion.p
                              initial={{ opacity: 0, y: 10 }}
                              animate={{ opacity: 1, y: 0 }}
                              className="text-sm text-indigo-800 leading-relaxed italic"
                            >
                              "{aiSummary}"
                            </motion.p>
                          ) : (
                            <p className="text-xs text-indigo-400 italic">Click to generate an AI-powered summary of this issue and its discussion.</p>
                          )}
                        </div>
                      )}

                      <div className="flex flex-wrap gap-6 py-6 border-y border-slate-100">
                        <div className="flex items-center gap-3">
                          <div className="h-10 w-10 bg-slate-100 rounded-full flex items-center justify-center">
                            <MapPin className="h-5 w-5 text-slate-500" />
                          </div>
                          <div>
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Location</p>
                            <p className="text-sm font-semibold text-slate-700">{selectedIssue.location || 'Campus Wide'}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <div className="h-10 w-10 bg-slate-100 rounded-full flex items-center justify-center">
                            <User className="h-5 w-5 text-slate-500" />
                          </div>
                          <div>
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Reported By</p>
                            <p className="text-sm font-semibold text-slate-700">
                              {role === 'staff' ? 'Student (Identity Hidden)' : (selectedIssue.user_id === user.id ? 'You' : 'Student')}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <div className="h-10 w-10 bg-slate-100 rounded-full flex items-center justify-center">
                            <Clock className="h-5 w-5 text-slate-500" />
                          </div>
                          <div>
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Reported On</p>
                            <p className="text-sm font-semibold text-slate-700">{new Date(selectedIssue.created_at).toLocaleString()}</p>
                          </div>
                        </div>
                      </div>

                      <div className="space-y-4">
                        <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                          <MessageSquare className="h-5 w-5 text-indigo-500" />
                          Updates & Comments
                        </h3>
                        <div className="space-y-4">
                          {comments.length === 0 ? (
                            <p className="text-sm text-slate-400 italic">No updates yet.</p>
                          ) : (
                            comments.map((comment) => (
                              <div key={comment.id} className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                                <div className="flex items-center justify-between mb-2">
                                  <span className="text-sm font-bold text-slate-700">
                                    {role === 'staff' && comment.author_name !== 'Staff Member' ? 'Student' : comment.author_name}
                                  </span>
                                  <span className="text-[10px] text-slate-400">{new Date(comment.created_at).toLocaleString()}</span>
                                </div>
                                <p className="text-sm text-slate-600 leading-relaxed">{comment.text}</p>
                              </div>
                            ))
                          )}
                        </div>
                        
                        <form onSubmit={postComment} className="relative mt-6">
                          <input
                            type="text"
                            placeholder="Add a comment or update..."
                            value={newComment}
                            onChange={(e) => setNewComment(e.target.value)}
                            className="w-full pl-4 pr-12 py-3 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                          />
                          <button 
                            type="submit"
                            className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                          >
                            <Send className="h-5 w-5" />
                          </button>
                        </form>
                      </div>
                    </div>

                    <div className="space-y-6">
                      <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100">
                        <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">Status Control</h4>
                        <div className={`flex items-center gap-2 mb-6 p-3 rounded-xl font-bold text-sm ${
                          selectedIssue.status === 'Resolved' ? 'bg-emerald-100 text-emerald-700' :
                          selectedIssue.status === 'In Progress' ? 'bg-indigo-100 text-indigo-700' :
                          'bg-amber-100 text-amber-700'
                        }`}>
                          {selectedIssue.status === 'Resolved' ? <CheckCircle2 className="h-5 w-5" /> : 
                           selectedIssue.status === 'In Progress' ? <Clock className="h-5 w-5" /> : 
                           <AlertCircle className="h-5 w-5" />}
                          {selectedIssue.status}
                        </div>

                        {role === 'staff' && (
                          <div className="space-y-3">
                            <p className="text-xs font-bold text-slate-500">Update Status:</p>
                            <div className="grid grid-cols-1 gap-2">
                              <button 
                                onClick={() => updateIssueStatus(selectedIssue.id, 'Pending')}
                                className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${selectedIssue.status === 'Pending' ? 'bg-amber-600 text-white' : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'}`}
                              >
                                Pending
                              </button>
                              <button 
                                onClick={() => updateIssueStatus(selectedIssue.id, 'In Progress')}
                                className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${selectedIssue.status === 'In Progress' ? 'bg-indigo-600 text-white' : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'}`}
                              >
                                In Progress
                              </button>
                              <button 
                                onClick={() => updateIssueStatus(selectedIssue.id, 'Resolved')}
                                className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${selectedIssue.status === 'Resolved' ? 'bg-emerald-600 text-white' : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'}`}
                              >
                                Resolved
                              </button>
                            </div>
                          </div>
                        )}
                      </div>

                      <div className="bg-indigo-600 p-6 rounded-2xl text-white shadow-lg shadow-indigo-200">
                        <BarChart3 className="h-8 w-8 mb-4 opacity-50" />
                        <h4 className="font-bold mb-2">Resolution Goal</h4>
                        <p className="text-sm text-indigo-100 leading-relaxed">
                          Our target is to resolve all {selectedIssue.priority.toLowerCase()} priority issues within {
                            selectedIssue.priority === 'Urgent' ? '24 hours' :
                            selectedIssue.priority === 'High' ? '3 days' :
                            selectedIssue.priority === 'Medium' ? '7 days' : '14 days'
                          }.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <AIAssistant issues={issues} />
    </div>
  );
}
