import { VideoJob } from '../lib/api';
import { Play, Clock, AlertCircle, Download, Share2, Wand2, FileText, X } from 'lucide-react';
import { cn } from '@/utils/cn';
import { useNavigate } from 'react-router-dom';
import { useState } from 'react';

export function VideoCard({ job }: { job: VideoJob }) {
  const navigate = useNavigate();
  const [showDetails, setShowDetails] = useState(false);

  const handleRemix = () => {
      navigate('/generate');
  };

  return (
    <div className="group relative bg-white border border-slate-200 rounded-xl overflow-hidden hover:shadow-lg transition-all duration-300 flex flex-col h-full">
      {/* Details Overlay */}
      {showDetails && (
        <div className="absolute inset-0 z-20 bg-slate-900/95 p-4 overflow-y-auto text-xs text-slate-300 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="flex justify-between items-start mb-4 sticky top-0 bg-slate-900/95 pb-2 border-b border-white/10">
                <h4 className="font-bold text-white text-sm">AI Analysis & Plan</h4>
                <button onClick={() => setShowDetails(false)} className="text-slate-400 hover:text-white">
                    <X size={16} />
                </button>
            </div>
            
            {job.stages ? (
                <div className="space-y-4">
                    {job.stages.textAnalysis && (
                        <div>
                            <span className="text-indigo-400 font-bold block mb-1">Text Analysis</span>
                            <p>{job.stages.textAnalysis}</p>
                        </div>
                    )}
                    {job.stages.imagePrompt && (
                        <div>
                            <span className="text-emerald-400 font-bold block mb-1">Image Prompt</span>
                            <p className="italic text-slate-400">"{job.stages.imagePrompt}"</p>
                        </div>
                    )}
                    {job.stages.videoPlan && (
                        <div>
                            <span className="text-amber-400 font-bold block mb-1">Video Plan</span>
                            <p>{job.stages.videoPlan}</p>
                        </div>
                    )}
                     {job.stages.animation && (
                        <div>
                            <span className="text-pink-400 font-bold block mb-1">Animation</span>
                            <p>{job.stages.animation}</p>
                        </div>
                    )}
                     {job.stages.upscale && (
                        <div>
                            <span className="text-blue-400 font-bold block mb-1">Upscale</span>
                            <p>{job.stages.upscale}</p>
                        </div>
                    )}
                </div>
            ) : (
                <p className="text-slate-500 italic">No detailed analysis available.</p>
            )}
        </div>
      )}
      {/* Thumbnail / Preview Area */}
      <div className="aspect-video bg-slate-100 relative overflow-hidden flex-shrink-0">
        {job.status === 'completed' && job.thumbnailUrl ? (
          <img src={job.thumbnailUrl} alt={job.prompt} className="w-full h-full object-cover transition-transform group-hover:scale-105 duration-700" />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center text-slate-400 p-4 text-center bg-slate-50">
            {job.status === 'processing' ? (
               <div className="space-y-3 w-full max-w-[140px]">
                 <div className="relative h-1 w-full bg-slate-200 rounded-full overflow-hidden">
                    <div 
                        className="absolute top-0 left-0 h-full bg-indigo-600 transition-all duration-500" 
                        style={{ width: `${job.progress}%` }}
                    />
                 </div>
                 <span className="text-xs font-bold text-indigo-600 uppercase tracking-wider block">
                    {job.currentStage?.replace('_', ' ') || 'Generating'}...
                 </span>
               </div>
            ) : job.status === 'failed' ? (
               <div className="flex flex-col items-center gap-2 text-red-500">
                 <AlertCircle size={24} />
                 <span className="text-xs font-bold uppercase">Generation Failed</span>
               </div>
            ) : (
               <div className="flex flex-col items-center gap-2 text-slate-400">
                 <Clock size={24} />
                 <span className="text-xs font-bold uppercase">Queued</span>
               </div>
            )}
          </div>
        )}

        {/* Overlay for Completed */}
        {job.status === 'completed' && (
          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-4 backdrop-blur-[1px]">
             <button className="p-4 bg-white/20 backdrop-blur-md hover:bg-white/40 text-white rounded-full transition-all transform hover:scale-110 shadow-lg border border-white/20">
               <Play size={24} fill="currentColor" className="ml-1" />
             </button>
          </div>
        )}
        
        {/* Status Badge */}
        <div className="absolute top-3 right-3 flex gap-2">
            {job.settings.mode && (
                 <span className="px-2 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider backdrop-blur-md bg-black/50 text-white border border-white/10">
                    {job.settings.mode === 'text-to-video' ? 'TXT2VID' : 'IMG2VID'}
                 </span>
            )}
            <span className={cn(
                "px-2 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider backdrop-blur-md border",
                job.status === 'completed' ? "bg-emerald-500/90 text-white border-emerald-400/50" :
                job.status === 'processing' ? "bg-indigo-500/90 text-white border-indigo-400/50 animate-pulse" :
                job.status === 'failed' ? "bg-red-500/90 text-white border-red-400/50" :
                "bg-slate-500/90 text-white border-slate-400/50"
            )}>
                {job.status}
            </span>
        </div>
      </div>

      {/* Content */}
      <div className="p-4 flex flex-col flex-1">
        <div className="flex-1">
            <p className="text-sm text-slate-900 font-medium line-clamp-2 mb-3 leading-relaxed" title={job.prompt}>
            {job.prompt}
            </p>
            <div className="flex flex-wrap gap-2 mb-4">
                <span className="px-2 py-0.5 rounded text-[10px] bg-slate-100 text-slate-500 font-medium uppercase tracking-wide border border-slate-200">
                    {job.settings.aspectRatio}
                </span>
                <span className="px-2 py-0.5 rounded text-[10px] bg-slate-100 text-slate-500 font-medium uppercase tracking-wide border border-slate-200">
                    {job.settings.style}
                </span>
                {job.duration && (
                    <span className="px-2 py-0.5 rounded text-[10px] bg-slate-100 text-slate-500 font-medium uppercase tracking-wide border border-slate-200">
                        {job.duration}s
                    </span>
                )}
            </div>
        </div>
        
        <div className="pt-4 border-t border-slate-100 flex items-center justify-between mt-auto">
          <span className="text-xs text-slate-400 font-medium">
            {new Date(job.createdAt).toLocaleDateString()}
          </span>
          <div className="flex gap-1">
             <button 
               onClick={() => setShowDetails(!showDetails)}
               className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
               title="Show AI Plan"
             >
               <FileText size={16} />
             </button>
             <button 
               onClick={handleRemix}
               className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
               title="Remix"
             >
               <Wand2 size={16} />
             </button>
             <button 
               className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
               title="Download"
               disabled={job.status !== 'completed'}
             >
               <Download size={16} />
             </button>
             <button 
               className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
               title="Share"
               disabled={job.status !== 'completed'}
             >
               <Share2 size={16} />
             </button>
          </div>
        </div>
      </div>
    </div>
  );
}
