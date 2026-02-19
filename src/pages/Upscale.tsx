import { StudioLayout } from '../layout/StudioLayout';
import { Sparkles, Upload } from 'lucide-react';

export function Upscale() {
  const controls = (
    <div className="space-y-6">
        <div className="p-4 bg-white/5 rounded-xl border border-white/10 text-center">
            <h3 className="text-white font-bold mb-2">Upscale Settings</h3>
            <p className="text-slate-400 text-sm">Enhance your video to 4K.</p>
        </div>
        <button className="w-full py-3 bg-indigo-600 rounded-xl font-bold text-white hover:bg-indigo-500 transition-colors flex items-center justify-center gap-2">
            <Sparkles size={18} /> Enhance
        </button>
    </div>
  );

  return (
    <StudioLayout title="Upscaling Studio" controls={controls}>
      <div className="flex flex-col items-center justify-center h-full opacity-50 space-y-4">
        <div className="w-24 h-24 bg-white/5 rounded-full flex items-center justify-center border border-white/10">
            <Upload size={32} className="text-slate-400" />
        </div>
        <p className="text-slate-400 font-medium">Upload a video to enhance</p>
      </div>
    </StudioLayout>
  );
}
