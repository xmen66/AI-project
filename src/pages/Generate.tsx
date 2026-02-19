import { useState, useEffect } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../lib/api';
import { useNavigate } from 'react-router-dom';
import { Wand2, Loader2, Info, Settings2, Image as ImageIcon, Type, Sparkles, Zap, Film } from 'lucide-react';
import { cn } from '@/utils/cn';
import { useUserStore } from '@/store/userStore';

const STYLE_PRESETS = [
  { id: 'cinematic', name: 'Cinematic', color: 'text-amber-400 border-amber-500/50 bg-amber-500/10' },
  { id: 'anime', name: 'Anime', color: 'text-pink-400 border-pink-500/50 bg-pink-500/10' },
  { id: 'cyberpunk', name: 'Cyberpunk', color: 'text-cyan-400 border-cyan-500/50 bg-cyan-500/10' },
  { id: '3d', name: '3D Render', color: 'text-blue-400 border-blue-500/50 bg-blue-500/10' },
  { id: 'analog', name: 'Analog Film', color: 'text-stone-400 border-stone-500/50 bg-stone-500/10' },
  { id: 'watercolor', name: 'Watercolor', color: 'text-emerald-400 border-emerald-500/50 bg-emerald-500/10' },
];

const MOTION_PRESETS = [
  { id: 'static', name: 'Static', icon: <ImageIcon size={16} /> },
  { id: 'pan-left', name: 'Pan Left', icon: <Film size={16} /> },
  { id: 'pan-right', name: 'Pan Right', icon: <Film size={16} /> },
  { id: 'zoom-in', name: 'Zoom In', icon: <Zap size={16} /> },
  { id: 'zoom-out', name: 'Zoom Out', icon: <Zap size={16} /> },
];

export function Generate() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user, updateCredits, addNotification } = useUserStore();
  
  const [activeTab, setActiveTab] = useState<'text' | 'image'>('text');
  const [prompt, setPrompt] = useState('');
  const [negativePrompt, setNegativePrompt] = useState('');
  const [showAdvanced, setShowAdvanced] = useState(false);
  
  const [settings, setSettings] = useState({
    aspectRatio: '16:9',
    style: 'cinematic',
    motion: 'pan-right',
    seed: -1,
    steps: 30,
    cfgScale: 7.5,
    duration: 3, // seconds
    quality: 'balanced' // fast, balanced, quality
  });

  const [estimatedCost, setEstimatedCost] = useState(5);

  // Recalculate cost when settings change
  useEffect(() => {
    let cost = 2; // Base cost
    if (settings.quality === 'quality') cost += 3;
    if (settings.quality === 'balanced') cost += 1;
    if (settings.duration > 3) cost += 2;
    setEstimatedCost(cost);
  }, [settings]);

  const mutation = useMutation({
    mutationFn: (data: { prompt: string; settings: any; cost: number }) => 
      api.createJob(data.prompt, data.settings, data.cost),
    onSuccess: () => {
      updateCredits(-estimatedCost);
      queryClient.invalidateQueries({ queryKey: ['jobs'] });
      addNotification({
        type: 'success',
        message: 'Video generation started successfully!',
      });
      navigate('/history');
    },
    onError: () => {
       addNotification({
        type: 'error',
        message: 'Failed to start generation. Please try again.',
      });
    }
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) return;
    
    if (user && user.credits < estimatedCost) {
        addNotification({
            type: 'error',
            message: 'Insufficient credits. Please upgrade your plan.',
        });
        return;
    }

    const finalSettings = {
        ...settings,
        negativePrompt: negativePrompt.trim() || undefined,
        mode: activeTab === 'text' ? 'text-to-video' : 'image-to-video'
    };

    mutation.mutate({ prompt, settings: finalSettings, cost: estimatedCost });
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-12 animate-in fade-in zoom-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Create New Video</h1>
          <p className="text-slate-400">Transform your ideas into cinematic videos with AI.</p>
        </div>
        <div className="flex items-center gap-2 bg-indigo-500/10 px-4 py-2 rounded-lg border border-indigo-500/20 text-indigo-400 font-medium">
            <Zap size={18} />
            <span>{user?.credits || 0} Credits Available</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Main Input Area */}
        <div className="lg:col-span-8 space-y-6">
          
          {/* Tabs */}
          <div className="flex items-center gap-1 bg-white/5 p-1 rounded-xl w-fit border border-white/10">
            <button
              onClick={() => setActiveTab('text')}
              className={cn(
                "px-4 py-2 rounded-lg text-sm font-medium transition-all",
                activeTab === 'text' ? "bg-indigo-600 text-white shadow-sm" : "text-slate-400 hover:text-white"
              )}
            >
              <div className="flex items-center gap-2">
                <Type size={16} /> Text to Video
              </div>
            </button>
            <button
              onClick={() => setActiveTab('image')}
              className={cn(
                "px-4 py-2 rounded-lg text-sm font-medium transition-all",
                activeTab === 'image' ? "bg-indigo-600 text-white shadow-sm" : "text-slate-400 hover:text-white"
              )}
            >
              <div className="flex items-center gap-2">
                <ImageIcon size={16} /> Image to Video
              </div>
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <label className="block text-sm font-medium text-slate-300">
                {activeTab === 'text' ? 'Prompt' : 'Image Description'}
              </label>
              <div className="relative">
                <textarea
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    placeholder={activeTab === 'text' ? "A futuristic city with flying cars in a cyberpunk style, neon lights, rainy atmosphere..." : "Describe the motion you want for your uploaded image..."}
                    className="w-full h-40 p-4 rounded-xl bg-black/20 border border-white/10 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none resize-none text-white placeholder:text-slate-600"
                />
                <button
                    type="button"
                    onClick={() => setPrompt(prev => prev + " Cinematic lighting, 8k resolution, highly detailed")}
                    className="absolute bottom-3 right-3 text-xs flex items-center gap-1 bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-400 px-2 py-1 rounded-md transition-colors border border-indigo-500/20"
                >
                    <Sparkles size={14} /> Enhance
                </button>
              </div>
            </div>
            
            {activeTab === 'image' && (
                <div className="border-2 border-dashed border-white/10 rounded-xl p-8 flex flex-col items-center justify-center text-slate-400 hover:bg-white/5 hover:border-white/20 transition-colors cursor-pointer bg-black/20">
                    <ImageIcon size={32} className="mb-2 text-slate-500" />
                    <p className="text-sm font-medium">Click to upload or drag and drop</p>
                    <p className="text-xs text-slate-500 mt-1">PNG, JPG up to 10MB</p>
                </div>
            )}

            {/* Advanced Settings Toggle */}
            <div className="border border-white/10 rounded-xl overflow-hidden bg-white/5">
                <button
                    type="button"
                    onClick={() => setShowAdvanced(!showAdvanced)}
                    className="w-full flex items-center justify-between p-4 bg-transparent hover:bg-white/5 transition-colors text-sm font-medium text-slate-300"
                >
                    <div className="flex items-center gap-2">
                        <Settings2 size={16} /> Advanced Settings
                    </div>
                    <span className="text-xs text-slate-500">{showAdvanced ? 'Hide' : 'Show'}</span>
                </button>
                
                {showAdvanced && (
                    <div className="p-4 bg-black/20 border-t border-white/10 space-y-4">
                        <div className="space-y-2">
                            <label className="text-xs font-medium text-slate-500 uppercase">Negative Prompt</label>
                            <input
                                type="text"
                                value={negativePrompt}
                                onChange={(e) => setNegativePrompt(e.target.value)}
                                placeholder="blurry, bad quality, distorted, ugly..."
                                className="w-full p-2 rounded-lg bg-black/20 border border-white/10 text-sm focus:border-indigo-500 outline-none text-white placeholder:text-slate-600"
                            />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                             <div className="space-y-2">
                                <label className="text-xs font-medium text-slate-500 uppercase">Seed</label>
                                <input
                                    type="number"
                                    value={settings.seed}
                                    onChange={(e) => setSettings({...settings, seed: parseInt(e.target.value)})}
                                    placeholder="-1 (Random)"
                                    className="w-full p-2 rounded-lg bg-black/20 border border-white/10 text-sm focus:border-indigo-500 outline-none text-white placeholder:text-slate-600"
                                />
                             </div>
                             <div className="space-y-2">
                                <label className="text-xs font-medium text-slate-500 uppercase">CFG Scale ({settings.cfgScale})</label>
                                <input
                                    type="range"
                                    min="1"
                                    max="20"
                                    step="0.5"
                                    value={settings.cfgScale}
                                    onChange={(e) => setSettings({...settings, cfgScale: parseFloat(e.target.value)})}
                                    className="w-full accent-indigo-500"
                                />
                             </div>
                        </div>
                    </div>
                )}
            </div>

            <div className="flex items-center justify-between p-4 bg-indigo-500/10 rounded-xl border border-indigo-500/20">
                <div className="flex items-center gap-2 text-indigo-300">
                    <Info size={18} className="text-indigo-400" />
                    <span className="text-sm font-medium">Estimated Cost</span>
                </div>
                <div className="text-xl font-bold text-indigo-400 neon-text">{estimatedCost} Credits</div>
            </div>

            <button
              type="submit"
              disabled={mutation.isPending || !prompt.trim()}
              className={cn(
                "w-full flex items-center justify-center gap-2 py-4 rounded-xl text-white font-bold text-lg transition-all shadow-lg shadow-indigo-500/25 ring-1 ring-white/10 hover:ring-white/30 transform hover:-translate-y-1",
                mutation.isPending || !prompt.trim()
                  ? "bg-slate-800 cursor-not-allowed shadow-none transform-none text-slate-500"
                  : "bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500"
              )}
            >
              {mutation.isPending ? (
                <>
                  <Loader2 className="animate-spin" size={24} /> Generating...
                </>
              ) : (
                <>
                  <Wand2 size={24} /> Generate Video
                </>
              )}
            </button>
          </form>
        </div>

        {/* Sidebar Settings */}
        <div className="lg:col-span-4 space-y-6">
           {/* Aspect Ratio */}
           <div className="p-5 bg-white/5 backdrop-blur-md rounded-xl border border-white/10 space-y-4 shadow-xl">
                <label className="text-sm font-bold text-white flex items-center gap-2">
                    Aspect Ratio
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                      { id: '16:9', label: 'Landscape', dim: 'w-8 h-5' },
                      { id: '9:16', label: 'Portrait', dim: 'w-5 h-8' },
                      { id: '1:1', label: 'Square', dim: 'w-6 h-6' },
                      { id: '2.35:1', label: 'Cinema', dim: 'w-8 h-3' }
                  ].map((ratio) => (
                    <button
                      key={ratio.id}
                      onClick={() => setSettings({ ...settings, aspectRatio: ratio.id })}
                      className={cn(
                        "flex flex-col items-center justify-center gap-2 p-3 border rounded-xl transition-all",
                        settings.aspectRatio === ratio.id
                          ? "border-indigo-500 bg-indigo-500/20 text-indigo-300 ring-1 ring-indigo-500/50"
                          : "border-white/10 text-slate-400 hover:border-white/20 hover:bg-white/5"
                      )}
                    >
                      <div className={cn("border-2 border-current rounded-sm", ratio.dim)} />
                      <span className="text-xs font-medium">{ratio.label}</span>
                    </button>
                  ))}
                </div>
            </div>

            {/* Style Presets */}
            <div className="p-5 bg-white/5 backdrop-blur-md rounded-xl border border-white/10 space-y-4 shadow-xl">
                <label className="text-sm font-bold text-white">Style Preset</label>
                <div className="grid grid-cols-2 gap-2">
                    {STYLE_PRESETS.map((preset) => (
                        <button
                            key={preset.id}
                            onClick={() => setSettings({ ...settings, style: preset.id })}
                            className={cn(
                                "p-2 rounded-lg text-xs font-bold transition-all border",
                                settings.style === preset.id
                                    ? "ring-1 scale-105 shadow-lg " + preset.color
                                    : "border-transparent bg-white/5 text-slate-400 hover:bg-white/10 hover:text-white"
                            )}
                        >
                            {preset.name}
                        </button>
                    ))}
                </div>
            </div>

            {/* Motion Settings */}
            <div className="p-5 bg-white/5 backdrop-blur-md rounded-xl border border-white/10 space-y-4 shadow-xl">
                <label className="text-sm font-bold text-white">Camera Motion</label>
                <div className="grid grid-cols-1 gap-2">
                    {MOTION_PRESETS.map((motion) => (
                        <button
                            key={motion.id}
                            onClick={() => setSettings({ ...settings, motion: motion.id })}
                            className={cn(
                                "flex items-center gap-3 p-2.5 rounded-lg text-sm transition-all text-left",
                                settings.motion === motion.id
                                    ? "bg-indigo-500/20 text-indigo-300 font-medium border border-indigo-500/30"
                                    : "text-slate-400 hover:bg-white/5 hover:text-white border border-transparent"
                            )}
                        >
                            <span className={cn(
                                "p-1.5 rounded-md",
                                settings.motion === motion.id ? "bg-indigo-500/20 text-indigo-300" : "bg-white/5 text-slate-500"
                            )}>{motion.icon}</span>
                            {motion.name}
                        </button>
                    ))}
                </div>
            </div>

            {/* Duration & Quality */}
            <div className="p-5 bg-white/5 backdrop-blur-md rounded-xl border border-white/10 space-y-4 shadow-xl">
                <div className="space-y-3">
                    <label className="text-sm font-bold text-white flex justify-between">
                        <span>Duration</span>
                        <span className="text-indigo-400">{settings.duration}s</span>
                    </label>
                    <input
                        type="range"
                        min="2"
                        max="5"
                        step="1"
                        value={settings.duration}
                        onChange={(e) => setSettings({...settings, duration: parseInt(e.target.value)})}
                        className="w-full accent-indigo-500"
                    />
                    <div className="flex justify-between text-xs text-slate-500">
                        <span>2s</span>
                        <span>5s</span>
                    </div>
                </div>

                <div className="pt-4 border-t border-white/10 space-y-3">
                    <label className="text-sm font-bold text-white">Quality Mode</label>
                    <div className="flex bg-black/20 p-1 rounded-lg border border-white/5">
                        {['fast', 'balanced', 'quality'].map((mode) => (
                            <button
                                key={mode}
                                onClick={() => setSettings({ ...settings, quality: mode })}
                                className={cn(
                                    "flex-1 py-1.5 text-xs font-medium rounded-md capitalize transition-all",
                                    settings.quality === mode
                                        ? "bg-indigo-600 text-white shadow-sm"
                                        : "text-slate-500 hover:text-slate-300"
                                )}
                            >
                                {mode}
                            </button>
                        ))}
                    </div>
                </div>
            </div>
        </div>
      </div>
    </div>
  );
}
