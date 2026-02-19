import { StudioLayout } from '../layout/StudioLayout';
import { Zap, Upload } from 'lucide-react';

export function Animation() {
  const controls = (
    <div className="space-y-6">
        <div className="p-4 bg-white/5 rounded-xl border border-white/10 text-center">
            <h3 className="text-white font-bold mb-2">Animation Settings</h3>
            <p className="text-slate-400 text-sm">Upload an image to animate it.</p>
        </div>
        <button className="w-full py-3 bg-indigo-600 rounded-xl font-bold text-white hover:bg-indigo-500 transition-colors flex items-center justify-center gap-2">
            <Zap size={18} /> Animate
        </button>
    </div>
  );

  return (
    <StudioLayout title="Animation Studio" controls={controls}>
      <div className="flex flex-col items-center justify-center h-full opacity-50 space-y-4">
        <div className="w-24 h-24 bg-white/5 rounded-full flex items-center justify-center border border-white/10">
            <Upload size={32} className="text-slate-400" />
        </div>
        <p className="text-slate-400 font-medium">Upload an image to start animating</p>
      </div>
    </StudioLayout>
  );
}
