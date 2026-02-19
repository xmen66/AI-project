import { useState } from 'react';
import { StudioLayout } from '../layout/StudioLayout';
import { Wand2, Loader2, Sparkles, Film, Download, Share2 } from 'lucide-react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../lib/api';
import { useUserStore } from '../store/userStore';
import { cn } from '../utils/cn';

const STYLE_PRESETS = [
  { id: 'cinematic', name: 'Cinematic' },
  { id: 'anime', name: 'Anime' },
  { id: '3d-render', name: '3D Render' },
  { id: 'cyberpunk', name: 'Cyberpunk' },
  { id: 'documentary', name: 'Documentary' },
  { id: 'music-video', name: 'Music Video' },
];

const MOTION_PRESETS = [
  { id: 'pan-left', name: 'Pan Left' },
  { id: 'pan-right', name: 'Pan Right' },
  { id: 'zoom-in', name: 'Zoom In' },
  { id: 'zoom-out', name: 'Zoom Out' },
  { id: 'static', name: 'Static' },
];

export function TextToVideo() {
  const queryClient = useQueryClient();
  const { updateCredits, addNotification } = useUserStore();
  
  const [prompt, setPrompt] = useState('');
  const [generatedVideo, setGeneratedVideo] = useState<string | null>(null);
  const [isEnhancing, setIsEnhancing] = useState(false);
  
  const [settings, setSettings] = useState({
    aspectRatio: '16:9',
    style: 'cinematic',
    motion: 'pan-right',
    duration: 3,
    negativePrompt: '',
  });

  const mutation = useMutation({
    mutationFn: async () => {
       return api.createJob(prompt, { ...settings, type: 'text-to-video' }, 5);
    },
    onSuccess: (data: any) => {
      updateCredits(-5);
      queryClient.invalidateQueries({ queryKey: ['jobs'] });
      addNotification({ type: 'success', message: 'Video generated successfully!' });
      
      // Use the result URL from the job
      if (data.jobId) {
          // For simulation, we set a mock video URL immediately
          setGeneratedVideo('https://cdn.pixabay.com/vimeo/147029673/city-147029673.mp4?width=640&hash=d0d9c4b7d1d4d8d8d8d8d8d8d8d8d8d8d8d8d8d8');
      }
    },
    onError: (err: any) => {
      addNotification({ type: 'error', message: err.message });
    }
  });

  const handleEnhancePrompt = () => {
    setIsEnhancing(true);
    setTimeout(() => {
        setPrompt(prev => prev + ", cinematic lighting, 4k resolution, highly detailed, dramatic atmosphere");
        setIsEnhancing(false);
    }, 800);
  };

  // Controls Section (Right Sidebar)
  const controls = (
    <div className="space-y-8">
      {/* Prompt Input */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
            <label className="text-sm font-bold text-white">Prompt</label>
            <button 
                onClick={handleEnhancePrompt}
                disabled={isEnhancing || !prompt}
                className="text-xs flex items-center gap-1 text-indigo-400 hover:text-indigo-300 transition-colors"
            >
                <Sparkles size={12} /> {isEnhancing ? 'Enhancing...' : 'Enhance'}
            </button>
        </div>
        <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Describe your video scene..."
            className="w-full h-32 p-3 rounded-xl bg-black/40 border border-white/10 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none resize-none text-sm text-white placeholder:text-slate-600"
        />
      </div>

      {/* Style Selection */}
      <div className="space-y-3">
        <label className="text-sm font-bold text-white">Style</label>
        <div className="grid grid-cols-2 gap-2">
            {STYLE_PRESETS.map((s) => (
                <button
                    key={s.id}
                    onClick={() => setSettings({ ...settings, style: s.id })}
                    className={cn(
                        "px-3 py-2 rounded-lg text-xs font-medium border transition-all text-left",
                        settings.style === s.id
                            ? "bg-indigo-500/20 border-indigo-500/50 text-indigo-300"
                            : "bg-white/5 border-transparent text-slate-400 hover:bg-white/10 hover:text-slate-200"
                    )}
                >
                    {s.name}
                </button>
            ))}
        </div>
      </div>

       {/* Camera Motion */}
       <div className="space-y-3">
        <label className="text-sm font-bold text-white">Camera Motion</label>
        <div className="grid grid-cols-2 gap-2">
            {MOTION_PRESETS.map((m) => (
                <button
                    key={m.id}
                    onClick={() => setSettings({ ...settings, motion: m.id })}
                    className={cn(
                        "px-3 py-2 rounded-lg text-xs font-medium border transition-all text-left",
                        settings.motion === m.id
                            ? "bg-indigo-500/20 border-indigo-500/50 text-indigo-300"
                            : "bg-white/5 border-transparent text-slate-400 hover:bg-white/10 hover:text-slate-200"
                    )}
                >
                    {m.name}
                </button>
            ))}
        </div>
      </div>

      {/* Duration Slider */}
      <div className="space-y-3">
        <div className="flex justify-between">
            <label className="text-sm font-bold text-white">Duration</label>
            <span className="text-xs text-indigo-400 font-bold">{settings.duration}s</span>
        </div>
        <input 
            type="range" 
            min="2" 
            max="5" 
            step="1"
            value={settings.duration}
            onChange={(e) => setSettings({...settings, duration: parseInt(e.target.value)})}
            className="w-full accent-indigo-500 h-2 bg-white/10 rounded-lg appearance-none cursor-pointer"
        />
        <div className="flex justify-between text-[10px] text-slate-500 uppercase font-bold">
            <span>2s</span>
            <span>5s</span>
        </div>
      </div>

       {/* Generate Button */}
       <div className="pt-4">
            <button
                onClick={() => mutation.mutate()}
                disabled={mutation.isPending || !prompt}
                className={cn(
                    "w-full py-4 rounded-xl font-bold text-white shadow-lg transition-all flex items-center justify-center gap-2",
                    mutation.isPending || !prompt
                        ? "bg-slate-800 text-slate-500 cursor-not-allowed"
                        : "bg-indigo-600 hover:bg-indigo-500 hover:shadow-indigo-500/25 hover:-translate-y-0.5"
                )}
            >
                {mutation.isPending ? <Loader2 className="animate-spin" /> : <Wand2 size={18} />}
                Generate Video
            </button>
            <p className="text-center text-[10px] text-slate-500 mt-2">Cost: 5 Credits</p>
       </div>
    </div>
  );

  return (
    <StudioLayout title="Text to Video Studio" controls={controls}>
        <div className="flex flex-col items-center justify-center h-full w-full">
            {generatedVideo ? (
                <div className="relative group rounded-xl overflow-hidden shadow-2xl border border-white/10 max-h-[80vh] w-full max-w-4xl aspect-video bg-black">
                    <video 
                        src={generatedVideo} 
                        controls
                        autoPlay
                        loop
                        className="w-full h-full object-contain"
                    />
                    <div className="absolute top-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                         <button className="p-2 bg-black/50 hover:bg-black/70 rounded-lg text-white backdrop-blur-md transition-colors border border-white/10">
                            <Download size={20} />
                        </button>
                         <button className="p-2 bg-black/50 hover:bg-black/70 rounded-lg text-white backdrop-blur-md transition-colors border border-white/10">
                            <Share2 size={20} />
                        </button>
                    </div>
                </div>
            ) : (
                <div className="text-center space-y-4 opacity-50">
                    <div className="w-24 h-24 bg-white/5 rounded-full flex items-center justify-center mx-auto border border-white/10">
                        <Film size={40} className="text-slate-400" />
                    </div>
                    <p className="text-slate-400 font-medium">Your generated video will appear here</p>
                </div>
            )}
        </div>
    </StudioLayout>
  );
}
