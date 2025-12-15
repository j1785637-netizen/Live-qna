import React, { useState, useEffect, useRef } from 'react';
import { User, Question, Page, UserRole, QuestionStatus } from './types';
import * as API from './services/mockBackend';
import { generateAiAnswer } from './services/geminiService';
import { 
  UserCircle, 
  LogOut, 
  MessageSquarePlus, 
  Send, 
  CheckCircle, 
  AlertCircle, 
  TrendingUp, 
  MessageCircle,
  Sparkles
} from 'lucide-react';

// --- SUB-COMPONENTS ---

// 1. LOGIN COMPONENT
const Login = ({ onLogin, onNavigate }: { onLogin: (u: User) => void, onNavigate: (p: Page) => void }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    const res = await API.mockLogin(email, password);
    setLoading(false);
    if (res) {
      onLogin(res.user);
    } else {
      setError('Invalid credentials. Try admin@qna.com / admin123');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 p-4">
      <div className="bg-white p-8 rounded-xl shadow-lg w-full max-w-md">
        <h2 className="text-2xl font-bold mb-6 text-gray-800 text-center">Admin Login</h2>
        {error && <div className="bg-red-50 text-red-600 p-3 rounded mb-4 text-sm">{error}</div>}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">Email</label>
            <input 
              type="email" 
              required 
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Password</label>
            <input 
              type="password" 
              required 
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          <button 
            type="submit" 
            disabled={loading}
            className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
          >
            {loading ? 'Logging in...' : 'Sign In'}
          </button>
        </form>
        <div className="mt-4 text-center">
          <p className="text-sm text-gray-600">
            For demo: <span className="font-mono bg-gray-100 px-1">admin@qna.com</span> / <span className="font-mono bg-gray-100 px-1">admin123</span>
          </p>
          <button onClick={() => onNavigate('REGISTER')} className="mt-2 text-sm text-blue-600 hover:underline">
            Register new account
          </button>
          <button onClick={() => onNavigate('DASHBOARD')} className="mt-2 block w-full text-sm text-gray-500 hover:underline">
            Continue as Guest
          </button>
        </div>
      </div>
    </div>
  );
};

// 2. REGISTER COMPONENT
const Register = ({ onLogin, onNavigate }: { onLogin: (u: User) => void, onNavigate: (p: Page) => void }) => {
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const user = await API.mockRegister(username, email);
    setLoading(false);
    onLogin(user);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 p-4">
      <div className="bg-white p-8 rounded-xl shadow-lg w-full max-w-md">
        <h2 className="text-2xl font-bold mb-6 text-gray-800 text-center">Create Account</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">Username</label>
            <input 
              type="text" 
              required 
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Email</label>
            <input 
              type="email" 
              required 
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <button 
            type="submit" 
            disabled={loading}
            className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:opacity-50"
          >
            {loading ? 'Creating...' : 'Register'}
          </button>
        </form>
        <div className="mt-4 text-center">
          <button onClick={() => onNavigate('LOGIN')} className="text-sm text-blue-600 hover:underline">
            Already have an account? Login
          </button>
        </div>
      </div>
    </div>
  );
};

// 3. DASHBOARD COMPONENT
const Dashboard = ({ user, onLogout }: { user: User | null, onLogout: () => void }) => {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [newQuestion, setNewQuestion] = useState('');
  const [validationError, setValidationError] = useState('');
  const [replyContent, setReplyContent] = useState<{[key: string]: string}>({});
  const [loadingAI, setLoadingAI] = useState<string | null>(null);

  // Poll for updates (Simulates WebSockets)
  useEffect(() => {
    const fetchQuestions = async () => {
      const data = await API.mockGetQuestions();
      // Only update if something changed (JSON comparison for simplicity in this demo)
      setQuestions(prev => {
        if (JSON.stringify(prev) !== JSON.stringify(data)) return data;
        return prev;
      });
    };

    fetchQuestions(); // Initial fetch
    const interval = setInterval(fetchQuestions, 2000); // Poll every 2s
    return () => clearInterval(interval);
  }, []);

  const handlePostQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError('');

    // Requirement: Use AJAX XLMHttpRequest Object for validation
    const isValid = await API.validateWithXHR(newQuestion);
    
    if (!isValid) {
      setValidationError('Question cannot be blank (validated via XHR).');
      return;
    }

    await API.mockPostQuestion(newQuestion, user);
    setNewQuestion('');
    // Optimistic update or wait for poll
    const updated = await API.mockGetQuestions();
    setQuestions(updated);
  };

  const handlePostAnswer = async (qId: string) => {
    const content = replyContent[qId];
    if (!content || !content.trim()) return;

    await API.mockPostAnswer(qId, content, user);
    setReplyContent(prev => ({ ...prev, [qId]: '' }));
    // Immediate refresh
    const updated = await API.mockGetQuestions();
    setQuestions(updated);
  };

  const handleStatusChange = async (qId: string, status: QuestionStatus) => {
    await API.mockUpdateStatus(qId, status);
    const updated = await API.mockGetQuestions();
    setQuestions(updated);
  };

  const handleAskAI = async (qId: string, qContent: string) => {
    setLoadingAI(qId);
    const aiAnswer = await generateAiAnswer(qContent);
    await API.mockPostAnswer(qId, aiAnswer, null, true); // true = isAi
    setLoadingAI(null);
    const updated = await API.mockGetQuestions();
    setQuestions(updated);
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* NAVBAR */}
      <nav className="bg-white shadow-sm sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <MessageCircle className="h-8 w-8 text-blue-600" />
              <span className="ml-2 text-xl font-bold text-gray-800">Q&A Live</span>
            </div>
            <div className="flex items-center space-x-4">
              {user ? (
                <div className="flex items-center text-sm font-medium text-gray-700 bg-gray-100 py-1 px-3 rounded-full">
                  <UserCircle className="h-5 w-5 mr-2 text-blue-500" />
                  {user.username} {user.role === UserRole.ADMIN && <span className="ml-1 text-xs bg-blue-100 text-blue-800 px-1.5 py-0.5 rounded">Admin</span>}
                </div>
              ) : (
                <span className="text-sm text-gray-500">Guest Mode</span>
              )}
              <button onClick={onLogout} className="p-2 rounded-full hover:bg-gray-100 text-gray-500" title="Logout / Exit">
                <LogOut className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* MAIN CONTENT */}
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 py-8 sm:px-6">
        
        {/* SUBMIT QUESTION FORM */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-8 border-l-4 border-blue-500">
          <h3 className="text-lg font-semibold text-gray-900 mb-2 flex items-center">
            <MessageSquarePlus className="h-5 w-5 mr-2" />
            Ask a Question
          </h3>
          <form onSubmit={handlePostQuestion} className="relative">
            <input
              type="text"
              value={newQuestion}
              onChange={(e) => setNewQuestion(e.target.value)}
              placeholder="What's on your mind?"
              className="w-full border border-gray-300 rounded-lg pl-4 pr-12 py-3 focus:ring-2 focus:ring-blue-500 focus:border-transparent shadow-sm"
            />
            <button 
              type="submit"
              className="absolute right-2 top-2 bg-blue-600 text-white p-1.5 rounded-md hover:bg-blue-700 transition"
            >
              <Send className="h-5 w-5" />
            </button>
          </form>
          {validationError && <p className="text-red-500 text-sm mt-2 flex items-center"><AlertCircle className="h-4 w-4 mr-1"/> {validationError}</p>}
        </div>

        {/* QUESTIONS LIST */}
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-gray-800">Live Questions ({questions.length})</h2>
            <span className="flex items-center text-xs text-gray-500">
              <span className="w-2 h-2 bg-green-500 rounded-full mr-1 animate-pulse"></span>
              Live Updates
            </span>
          </div>

          {questions.length === 0 && (
            <div className="text-center py-10 text-gray-400">
              No questions yet. Be the first to ask!
            </div>
          )}

          {questions.map((q) => (
            <div key={q.id} className={`bg-white rounded-lg shadow transition-all duration-300 ${q.status === QuestionStatus.ESCALATED ? 'ring-2 ring-red-400 order-first' : ''}`}>
              
              {/* Question Header */}
              <div className="p-5 border-b border-gray-100">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-1">
                      <span className="font-semibold text-gray-900">{q.username}</span>
                      <span className="text-xs text-gray-400">• {new Date(q.timestamp).toLocaleTimeString()}</span>
                      {q.status === QuestionStatus.ESCALATED && (
                        <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-red-100 text-red-800">
                          <TrendingUp className="w-3 h-3 mr-1" /> Escalated
                        </span>
                      )}
                      {q.status === QuestionStatus.ANSWERED && (
                        <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-green-100 text-green-800">
                          <CheckCircle className="w-3 h-3 mr-1" /> Answered
                        </span>
                      )}
                      {q.status === QuestionStatus.PENDING && (
                         <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-yellow-100 text-yellow-800">
                         Pending
                       </span>
                      )}
                    </div>
                    <p className="text-lg text-gray-800">{q.content}</p>
                  </div>

                  {/* Admin Actions */}
                  {user?.role === UserRole.ADMIN && (
                    <div className="flex space-x-2 ml-4">
                      {q.status !== QuestionStatus.ANSWERED && (
                         <button 
                         onClick={() => handleStatusChange(q.id, QuestionStatus.ANSWERED)}
                         className="text-xs bg-green-50 text-green-600 px-2 py-1 rounded border border-green-200 hover:bg-green-100"
                       >
                         Mark Answered
                       </button>
                      )}
                      {q.status !== QuestionStatus.ESCALATED && (
                        <button 
                          onClick={() => handleStatusChange(q.id, QuestionStatus.ESCALATED)}
                          className="text-xs bg-red-50 text-red-600 px-2 py-1 rounded border border-red-200 hover:bg-red-100"
                        >
                          Escalate
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* Answers Section */}
              <div className="bg-gray-50 p-5 rounded-b-lg">
                <div className="space-y-3 mb-4 max-h-60 overflow-y-auto pr-2">
                  {q.answers.map((a) => (
                    <div key={a.id} className={`flex flex-col ${a.isAiGenerated ? 'items-start' : 'items-start'}`}>
                      <div className={`rounded-lg p-3 text-sm max-w-[90%] ${a.isAiGenerated ? 'bg-indigo-50 border border-indigo-100' : 'bg-white border border-gray-200'}`}>
                         <div className="flex items-center justify-between mb-1">
                            <span className={`font-semibold text-xs ${a.isAiGenerated ? 'text-indigo-600 flex items-center' : 'text-gray-700'}`}>
                                {a.isAiGenerated && <Sparkles className="w-3 h-3 mr-1"/>}
                                {a.username}
                            </span>
                            <span className="text-[10px] text-gray-400 ml-2">{new Date(a.timestamp).toLocaleTimeString()}</span>
                         </div>
                         <p className="text-gray-700">{a.content}</p>
                      </div>
                    </div>
                  ))}
                  {q.answers.length === 0 && <p className="text-sm text-gray-400 italic">No answers yet.</p>}
                </div>

                {/* Reply Input */}
                <div className="flex items-center gap-2">
                  <input 
                    type="text" 
                    placeholder="Type an answer..." 
                    className="flex-1 text-sm border-gray-300 rounded-md border p-2 focus:ring-1 focus:ring-blue-500 focus:outline-none"
                    value={replyContent[q.id] || ''}
                    onChange={(e) => setReplyContent(prev => ({ ...prev, [q.id]: e.target.value }))}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handlePostAnswer(q.id);
                    }}
                  />
                  <button 
                    onClick={() => handlePostAnswer(q.id)}
                    className="text-blue-600 hover:text-blue-700 p-2"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                  
                  {/* AI Feature Button */}
                  <button 
                    onClick={() => handleAskAI(q.id, q.content)}
                    disabled={loadingAI === q.id}
                    className="flex items-center text-xs text-indigo-600 bg-indigo-50 hover:bg-indigo-100 px-3 py-2 rounded-md transition-colors"
                    title="Ask Gemini AI for a suggestion"
                  >
                    {loadingAI === q.id ? (
                        <div className="w-4 h-4 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
                    ) : (
                        <>
                            <Sparkles className="w-4 h-4 mr-1" />
                            AI
                        </>
                    )}
                  </button>
                </div>
              </div>

            </div>
          ))}
        </div>
      </main>
    </div>
  );
};

// --- MAIN APP WRAPPER ---
export default function App() {
  const [currentPage, setCurrentPage] = useState<Page>('LOGIN');
  const [user, setUser] = useState<User | null>(null);

  const handleLogin = (u: User) => {
    setUser(u);
    setCurrentPage('DASHBOARD');
  };

  const handleLogout = () => {
    setUser(null);
    setCurrentPage('LOGIN');
  };

  const handleNavigate = (p: Page) => {
    if (p === 'DASHBOARD' && !user) {
        // Guest mode access
        setUser(null);
    }
    setCurrentPage(p);
  };

  return (
    <>
      {currentPage === 'LOGIN' && <Login onLogin={handleLogin} onNavigate={handleNavigate} />}
      {currentPage === 'REGISTER' && <Register onLogin={handleLogin} onNavigate={handleNavigate} />}
      {currentPage === 'DASHBOARD' && <Dashboard user={user} onLogout={handleLogout} />}
    </>
  );
}