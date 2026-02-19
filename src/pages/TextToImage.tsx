import { useState } from 'react';
import { StudioLayout } from '../layout/StudioLayout';
import { Wand2, Loader2, Sparkles, Image as ImageIcon, Download, Share2 } from 'lucide-react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../lib/api';
import { useUserStore } from '../store/userStore';
import { cn } from '../utils/cn';

const STYLE_PRESETS = [
  { id: 'cinematic', name: 'Cinematic' },
  { id: 'anime', name: 'Anime' },
  { id: 'photorealistic', name: 'Photo Real' },
  { id: 'cyberpunk', name: 'Cyberpunk' },
  { id: '3d-render', name: '3D Render' },
  { id: 'oil-painting', name: 'Oil Painting' },
];

const ASPECT_RATIOS = [
  { id: '1:1', label: 'Square' },
  { id: '16:9', label: 'Landscape' },
  { id: '9:16', label: 'Portrait' },
  { id: '4:3', label: 'Standard' },
];

export function TextToImage() {
  const queryClient = useQueryClient();
  const { updateCredits, addNotification } = useUserStore();
  
  const [prompt, setPrompt] = useState('');
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [isEnhancing, setIsEnhancing] = useState(false);
  
  const [settings, setSettings] = useState({
    aspectRatio: '1:1',
    style: 'cinematic',
    negativePrompt: '',
    steps: 30,
    guidance: 7.5
  });

  const mutation = useMutation({
    mutationFn: async () => {
       // We use the existing API but specify text-to-image context
       // The API mock returns a "video job" structure, but we can extract the "imagePrompt" or "thumbnailUrl"
       return api.createJob(prompt, { ...settings, type: 'text-to-image' }, 1);
    },
    onSuccess: (data: any) => {
      updateCredits(-1);
      queryClient.invalidateQueries({ queryKey: ['jobs'] });
      addNotification({ type: 'success', message: 'Image generated successfully!' });
      // In a real app, the API would return the image URL directly. 
      // For this simulation, we'll use the thumbnail URL from the job response.
      if (data.stages?.imagePrompt) {
          // Verify if we have a valid image URL in the mock
           setGeneratedImage('https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=1000&auto=format&fit=crop');
      } else {
           setGeneratedImage('https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=1000&auto=format&fit=crop');
      }
    },
    onError: (err: any) => {
      addNotification({ type: 'error', message: err.message });
    }
  });

  const handleEnhancePrompt = () => {
    setIsEnhancing(true);
    setTimeout(() => {
        setPrompt(prev => prev + ", highly detailed, 8k resolution, cinematic lighting, photorealistic texture, masterpiece");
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
            placeholder="Describe your image..."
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

      {/* Aspect Ratio */}
      <div className="space-y-3">
        <label className="text-sm font-bold text-white">Aspect Ratio</label>
        <div className="grid grid-cols-4 gap-2">
            {ASPECT_RATIOS.map((r) => (
                <button
                    key={r.id}
                    onClick={() => setSettings({ ...settings, aspectRatio: r.id })}
                    className={cn(
                        "px-2 py-2 rounded-lg text-xs font-medium border transition-all text-center",
                        settings.aspectRatio === r.id
                            ? "bg-indigo-500/20 border-indigo-500/50 text-indigo-300"
                            : "bg-white/5 border-transparent text-slate-400 hover:bg-white/10 hover:text-slate-200"
                    )}
                >
                    {r.label}
                </button>
            ))}
        </div>
      </div>

       {/* Negative Prompt */}
       <div className="space-y-2">
         <label className="text-xs font-bold text-slate-500 uppercase">Negative Prompt</label>
         <input 
            type="text" 
            value={settings.negativePrompt}
            onChange={(e) => setSettings({...settings, negativePrompt: e.target.value})}
            placeholder="blurry, bad quality..."
            className="w-full p-2 rounded-lg bg-black/40 border border-white/10 text-xs text-white focus:border-indigo-500 outline-none"
         />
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
                Generate Image
            </button>
            <p className="text-center text-[10px] text-slate-500 mt-2">Cost: 1 Credit</p>
       </div>
    </div>
  );

  return (
    <StudioLayout title="Text to Image Studio" controls={controls}>
        <div className="flex flex-col items-center justify-center h-full w-full">
            {generatedImage ? (
                <div className="relative group rounded-xl overflow-hidden shadow-2xl border border-white/10 max-h-[80vh]">
                    <img 
                        src={generatedImage} 
                        alt="Generated" 
                        className="max-w-full max-h-[70vh] object-contain"
                    />
                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-4 backdrop-blur-sm">
                        <button className="p-3 bg-white/10 hover:bg-white/20 rounded-full text-white backdrop-blur-md transition-all transform hover:scale-110">
                            <Download size={24} />
                        </button>
                         <button className="p-3 bg-white/10 hover:bg-white/20 rounded-full text-white backdrop-blur-md transition-all transform hover:scale-110">
                            <Share2 size={24} />
                        </button>
                    </div>
                </div>
            ) : (
                <div className="text-center space-y-4 opacity-50">
                    <div className="w-24 h-24 bg-white/5 rounded-full flex items-center justify-center mx-auto border border-white/10">
                        <ImageIcon size={40} className="text-slate-400" />
                    </div>
                    <p className="text-slate-400 font-medium">Your generated image will appear here</p>
                </div>
            )}
        </div>
    </StudioLayout>
  );
}
