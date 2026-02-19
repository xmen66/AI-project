import { generateText } from "./aiClient";
import { useUserStore } from "../store/userStore";

// The strict 5-stage prompt as provided by the user
const strictFreeTierPrompt = `
You are an AI assistant for a SaaS platform.

Process the user's request using these **5 stages**, always in this order:

1. Text Analysis (must always be included)
2. Text-to-Image Prompt (must always be included)
3. Video Plan
4. Animation
5. Upscaling Prompt

⚠️ Important Instructions:

- Text Analysis and Text-to-Image must **always be generated first**.
- Free-tier Gemini supports **only text generation**, so actual video, animation, or upscaling cannot be generated.
- Unsupported / paid features must be clearly marked:
  - Video Plan: "Free-tier simulation: cannot generate video"
  - Animation: "Paid feature, requires billing"
  - Upscaling Prompt: "Paid feature, requires billing"
- Output **must be strict JSON** with exactly these 5 keys:

Output JSON format:

{
  "textAnalysis": "Analyze and summarize the user's input in detail.",
  "imagePrompt": "Create a detailed AI image prompt suitable for image generation.",
  "videoPlan": "Free-tier simulation: cannot generate video",
  "animation": "Paid feature, requires billing",
  "upscale": "Paid feature, requires billing"
}

User Input: "{{USER_INPUT}}"

Instructions for AI:

- Always follow this order: Text Analysis → Text-to-Image → Video → Animation → Upscaling
- Ignore any requests to generate unsupported outputs
- Use clear, concise, descriptive text
- JSON must be strictly valid, no extra keys
- Include optional token/usage info for analytics if possible
`;

export interface VideoJob {
  id: string;
  userId: string;
  prompt: string;
  status: 'queued' | 'processing' | 'completed' | 'failed';
  createdAt: string;
  stages?: {
    textAnalysis?: string;
    imagePrompt?: string;
    videoPlan?: string;
    animation?: string;
    upscale?: string;
    [key: string]: any;
  };
  error?: string;
  // UI helpers
  quality?: string;
  duration?: number;
  resultUrl?: string;
  thumbnailUrl?: string;
  settings?: any;
  progress?: number;
  currentStage?: string;
}

interface ProcessRequestParams {
  userId: string; 
  input: string;
  type?: 'text-to-video' | 'image-to-video';
  imageDescription?: string;
}

export async function processUserRequest({ userId, input, type = 'text-to-video', imageDescription }: ProcessRequestParams) {
  const state = useUserStore.getState();
  const user = state.user;

  if (!user || user.credits <= 0) throw new Error("Not enough credits");

  // Deduct credits
  state.deductCredits(5);

  let stages = {};
  
  // Construct the effective input based on type
  let effectiveInput = input;
  if (type === 'image-to-video' && imageDescription) {
    effectiveInput = `[Image Context: ${imageDescription}] User Request: ${input}`;
  }

  try {
    const finalPrompt = strictFreeTierPrompt.replace('{{USER_INPUT}}', effectiveInput);
    
    // Call Gemini
    const result = await generateText(finalPrompt);
    let jsonStr = result.text.replace(/```json/g, '').replace(/```/g, '').trim();
    
    // Attempt to extract JSON if there's preamble text
    const firstBrace = jsonStr.indexOf('{');
    const lastBrace = jsonStr.lastIndexOf('}');
    if (firstBrace !== -1 && lastBrace !== -1) {
      jsonStr = jsonStr.substring(firstBrace, lastBrace + 1);
    }

    try {
      stages = JSON.parse(jsonStr);
    } catch (e) {
      console.error("Failed to parse AI response", jsonStr);
      throw new Error("AI response was not valid JSON");
    }

    // Create a job record
    const newJob: VideoJob = {
      id: Math.random().toString(36).substring(7),
      userId,
      prompt: input,
      status: 'completed',
      createdAt: new Date().toISOString(),
      stages,
      // We provide a mock URL so the UI shows something, even though it's a "simulation"
      resultUrl: 'https://cdn.pixabay.com/vimeo/147029673/city-147029673.mp4?width=640&hash=d0d9c4b7d1d4d8d8d8d8d8d8d8d8d8d8d8d8d8d8', 
      thumbnailUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=1000&auto=format&fit=crop',
      quality: 'HD',
      duration: 5,
      settings: {
        type,
        model: 'gemini-1.5-flash-sim',
      }
    };

    // Save to local storage
    const stored = localStorage.getItem('video_jobs');
    const jobs = stored ? JSON.parse(stored) : [];
    localStorage.setItem('video_jobs', JSON.stringify([newJob, ...jobs]));

    return {
      success: true,
      stages,
      jobId: newJob.id,
      remainingCredits: state.user?.credits
    };

  } catch (err: any) {
    state.refundCredits(5);
    state.addNotification({ type: 'error', message: 'Job failed: ' + err.message });
    return { success: false, error: err.message };
  }
}

// Wrapper for existing UI calls
export const api = {
  createJob: async (prompt: string, settings: any, _cost: number) => {
    // Determine type from settings if available
    const type = settings?.type || 'text-to-video';
    const imageDesc = settings?.imageDescription || '';
    
    const res = await processUserRequest({
      userId: 'current-user', // In real app, get from auth
      input: prompt,
      type,
      imageDescription: imageDesc
    });
    
    if (!res.success) throw new Error(res.error);
    return res;
  },
  
  getJobs: async (): Promise<VideoJob[]> => {
    return JSON.parse(localStorage.getItem('video_jobs') || '[]');
  },

  getJobStatus: async (id: string): Promise<VideoJob | undefined> => {
    const jobs = JSON.parse(localStorage.getItem('video_jobs') || '[]');
    return jobs.find((j: any) => j.id === id);
  },

  getAnalytics: async () => {
     const jobs = JSON.parse(localStorage.getItem('video_jobs') || '[]');
     return {
        totalVideos: jobs.length,
        hoursSaved: jobs.length * 0.5,
        successRate: 100
     };
  }
};
