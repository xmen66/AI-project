import { useQuery } from '@tanstack/react-query';
import { api } from '../lib/api';
import { VideoCard } from '../components/VideoCard';
import { Link } from 'react-router-dom';
import { Plus, ArrowRight, TrendingUp, Zap, Clock, Sparkles, Film } from 'lucide-react';
import { useUserStore } from '@/store/userStore';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const data = [
  { name: 'Mon', credits: 4 },
  { name: 'Tue', credits: 12 },
  { name: 'Wed', credits: 8 },
  { name: 'Thu', credits: 25 },
  { name: 'Fri', credits: 18 },
  { name: 'Sat', credits: 30 },
  { name: 'Sun', credits: 15 },
];

export function Dashboard() {
  const { user } = useUserStore();
  const { data: jobs, isLoading } = useQuery({
    queryKey: ['jobs'],
    queryFn: api.getJobs,
    refetchInterval: 2000,
  });

  const recentJobs = jobs?.slice(0, 3) || [];
  const totalGenerations = jobs?.length || 0;
  const hoursSaved = (totalGenerations * 2.5).toFixed(1); // Mock calculation

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight">Welcome back, {user?.name.split(' ')[0]}</h1>
          <p className="text-slate-400 mt-1">Here's your studio overview for today.</p>
        </div>
        <Link
          to="/generate"
          className="flex items-center justify-center gap-2 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white px-6 py-3 rounded-xl font-bold transition-all shadow-lg shadow-indigo-500/25 ring-1 ring-white/10 hover:ring-white/30 transform hover:-translate-y-1"
        >
          <Plus size={18} strokeWidth={3} />
          Create New Video
        </Link>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white/5 backdrop-blur-md p-5 rounded-2xl border border-white/5 shadow-xl flex items-center gap-4 hover:bg-white/10 transition-colors">
            <div className="p-3 bg-indigo-500/20 text-indigo-400 rounded-xl shadow-[0_0_15px_rgba(99,102,241,0.2)]">
                <Zap size={24} />
            </div>
            <div>
                <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Credits Left</p>
                <p className="text-2xl font-bold text-white neon-text">{user?.credits}</p>
            </div>
        </div>
        <div className="bg-white/5 backdrop-blur-md p-5 rounded-2xl border border-white/5 shadow-xl flex items-center gap-4 hover:bg-white/10 transition-colors">
            <div className="p-3 bg-violet-500/20 text-violet-400 rounded-xl shadow-[0_0_15px_rgba(139,92,246,0.2)]">
                <Sparkles size={24} />
            </div>
            <div>
                <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Total Videos</p>
                <p className="text-2xl font-bold text-white">{totalGenerations}</p>
            </div>
        </div>
        <div className="bg-white/5 backdrop-blur-md p-5 rounded-2xl border border-white/5 shadow-xl flex items-center gap-4 hover:bg-white/10 transition-colors">
            <div className="p-3 bg-amber-500/20 text-amber-400 rounded-xl shadow-[0_0_15px_rgba(251,191,36,0.2)]">
                <Clock size={24} />
            </div>
            <div>
                <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Hours Saved</p>
                <p className="text-2xl font-bold text-white">{hoursSaved}h</p>
            </div>
        </div>
        <div className="bg-white/5 backdrop-blur-md p-5 rounded-2xl border border-white/5 shadow-xl flex items-center gap-4 hover:bg-white/10 transition-colors">
            <div className="p-3 bg-emerald-500/20 text-emerald-400 rounded-xl shadow-[0_0_15px_rgba(16,185,129,0.2)]">
                <TrendingUp size={24} />
            </div>
            <div>
                <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Success Rate</p>
                <p className="text-2xl font-bold text-white">98%</p>
            </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Chart Section */}
        <div className="lg:col-span-2 bg-black/20 backdrop-blur-md p-6 rounded-3xl border border-white/5 shadow-2xl relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-32 bg-indigo-600/10 blur-3xl rounded-full pointer-events-none group-hover:bg-indigo-600/20 transition-all duration-1000"></div>
            <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
                <TrendingUp size={18} className="text-indigo-400" />
                Usage Activity
            </h3>
            <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={data}>
                        <defs>
                            <linearGradient id="colorCredits" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#818cf8" stopOpacity={0.5}/>
                                <stop offset="95%" stopColor="#818cf8" stopOpacity={0}/>
                            </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.05)" />
                        <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} dy={10} />
                        <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
                        <Tooltip 
                            contentStyle={{borderRadius: '12px', border: '1px solid rgba(255,255,255,0.1)', background: 'rgba(0,0,0,0.8)', color: '#fff', boxShadow: '0 10px 30px -10px rgba(0,0,0,0.5)'}} 
                            cursor={{stroke: '#6366f1', strokeWidth: 1, strokeDasharray: '4 4'}}
                        />
                        <Area type="monotone" dataKey="credits" stroke="#818cf8" strokeWidth={3} fillOpacity={1} fill="url(#colorCredits)" />
                    </AreaChart>
                </ResponsiveContainer>
            </div>
        </div>

        {/* Viral Trends / Community */}
        <div className="space-y-6">
            <div className="bg-gradient-to-br from-indigo-600 to-violet-700 p-6 rounded-3xl text-white shadow-2xl relative overflow-hidden">
                <div className="absolute -bottom-10 -right-10 p-24 bg-white/10 blur-3xl rounded-full"></div>
                <h3 className="font-bold text-xl mb-2 flex items-center gap-2">
                    <Sparkles size={20} fill="currentColor" className="text-yellow-300" />
                    Unlock Enterprise
                </h3>
                <p className="text-indigo-100 text-sm mb-6 leading-relaxed">
                    Get full API access, custom model fine-tuning, and dedicated H100 GPU clusters for your business.
                </p>
                <button className="w-full bg-white text-indigo-900 text-sm font-bold py-3 rounded-xl hover:bg-indigo-50 transition-colors shadow-lg">
                    Upgrade to Enterprise
                </button>
            </div>
             <div className="bg-black/20 backdrop-blur-md p-6 rounded-3xl border border-white/5 shadow-xl">
                 <h3 className="font-bold text-lg mb-4 text-white flex items-center justify-between">
                    <span>Trending Styles</span>
                    <span className="text-xs font-normal text-slate-500 bg-white/5 px-2 py-1 rounded-md">Last 24h</span>
                 </h3>
                 <div className="space-y-2">
                    {['Cyberpunk Neon', 'Ghibli Anime', '80s Synthwave', 'Cinematic Drone'].map((style, i) => (
                        <div key={i} className="flex items-center justify-between group cursor-pointer hover:bg-white/5 p-3 rounded-xl transition-all">
                            <span className="text-sm font-medium text-slate-300 group-hover:text-white transition-colors flex items-center gap-2">
                                <span className="w-1.5 h-1.5 rounded-full bg-indigo-500"></span>
                                {style}
                            </span>
                            <span className="text-xs text-indigo-400 font-bold">+{20 - i}%</span>
                        </div>
                    ))}
                 </div>
            </div>
        </div>
      </div>

      <section>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Film size={20} className="text-indigo-500" />
            Recent Creations
          </h2>
          <Link to="/history" className="text-sm text-indigo-400 hover:text-indigo-300 font-bold flex items-center gap-1 transition-colors">
            View History <ArrowRight size={16} />
          </Link>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-64 bg-white/5 rounded-2xl animate-pulse border border-white/5" />
            ))}
          </div>
        ) : recentJobs.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {recentJobs.map((job) => (
              <VideoCard key={job.id} job={job} />
            ))}
          </div>
        ) : (
          <div className="text-center py-24 bg-white/5 rounded-3xl border border-dashed border-white/10 backdrop-blur-sm">
            <div className="w-20 h-20 bg-gradient-to-br from-indigo-500/20 to-violet-500/20 text-indigo-400 rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner ring-1 ring-white/5">
                <Sparkles size={32} />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">Start your journey</h3>
            <p className="text-slate-400 mb-8 max-w-md mx-auto">You haven't generated any videos yet. Create your first AI masterpiece today.</p>
            <Link to="/generate" className="inline-flex items-center gap-2 bg-white text-slate-900 px-8 py-3.5 rounded-xl font-bold hover:bg-indigo-50 transition-colors shadow-lg hover:shadow-xl hover:scale-105 transform duration-200">
                <Plus size={20} /> Create First Video
            </Link>
          </div>
        )}
      </section>
    </div>
  );
}
