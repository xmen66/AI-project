import { useState, useRef, useEffect } from 'react';
import { StudioLayout } from '../layout/StudioLayout';
import { Send, User, Bot, Loader2, Trash2 } from 'lucide-react';
import { generateText } from '../lib/aiClient';
import { cn } from '../utils/cn';

interface Message {
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

export function AiChat() {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'assistant',
      content: "Hello! I'm your AI creative assistant. I can help you brainstorm video ideas, write scripts, or answer questions about the platform. How can I help you today?",
      timestamp: new Date()
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage: Message = {
      role: 'user',
      content: input,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      // Use a simple prompt for chat
      const prompt = `You are a helpful AI assistant for a video generation SaaS platform. 
User: ${userMessage.content}
Assistant:`;
      
      const result = await generateText(prompt);
      
      const aiMessage: Message = {
        role: 'assistant',
        content: result.text,
        timestamp: new Date()
      };
      
      setMessages(prev => [...prev, aiMessage]);
    } catch (error) {
      const errorMessage: Message = {
        role: 'assistant',
        content: "I'm sorry, I encountered an error. Please try again.",
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const clearChat = () => {
    setMessages([
      {
        role: 'assistant',
        content: "Chat cleared. How can I help you now?",
        timestamp: new Date()
      }
    ]);
  };

  const controls = (
    <div className="space-y-6">
        <div className="p-4 bg-white/5 rounded-xl border border-white/10 text-center">
            <h3 className="text-white font-bold mb-2">AI Assistant</h3>
            <p className="text-slate-400 text-sm">Ask me anything about video creation, scripting, or prompting.</p>
        </div>
        
        <div className="space-y-2">
            <h4 className="text-xs font-bold text-slate-500 uppercase">Suggested Questions</h4>
            {[
                "Write a script for a 30s shoe commercial",
                "Suggest 5 cyberpunk prompt ideas",
                "How do I use the image-to-video tool?",
                "What is the best aspect ratio for TikTok?"
            ].map((q, i) => (
                <button 
                    key={i}
                    onClick={() => setInput(q)}
                    className="w-full text-left p-3 rounded-lg bg-white/5 hover:bg-white/10 text-xs text-slate-300 transition-colors border border-transparent hover:border-white/10"
                >
                    {q}
                </button>
            ))}
        </div>

        <button 
            onClick={clearChat}
            className="w-full py-3 bg-red-500/10 text-red-400 border border-red-500/20 rounded-xl font-bold hover:bg-red-500/20 transition-colors flex items-center justify-center gap-2"
        >
            <Trash2 size={16} /> Clear Chat
        </button>
    </div>
  );

  return (
    <StudioLayout title="AI Assistant Chat" controls={controls}>
      <div className="flex flex-col h-full max-w-3xl mx-auto w-full">
        {/* Chat Area */}
        <div className="flex-1 overflow-y-auto space-y-6 p-4">
            {messages.map((msg, idx) => (
                <div 
                    key={idx} 
                    className={cn(
                        "flex gap-4 max-w-[85%]",
                        msg.role === 'user' ? "ml-auto flex-row-reverse" : ""
                    )}
                >
                    <div className={cn(
                        "w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 mt-1",
                        msg.role === 'user' ? "bg-indigo-600" : "bg-emerald-600"
                    )}>
                        {msg.role === 'user' ? <User size={16} /> : <Bot size={16} />}
                    </div>
                    <div className={cn(
                        "p-4 rounded-2xl text-sm leading-relaxed shadow-md",
                        msg.role === 'user' 
                            ? "bg-indigo-600 text-white rounded-tr-none" 
                            : "bg-white/10 text-slate-200 rounded-tl-none border border-white/5"
                    )}>
                        {msg.content}
                    </div>
                </div>
            ))}
            {isLoading && (
                <div className="flex gap-4 max-w-[85%]">
                     <div className="w-8 h-8 rounded-full bg-emerald-600 flex items-center justify-center flex-shrink-0 mt-1">
                        <Bot size={16} />
                    </div>
                    <div className="p-4 rounded-2xl bg-white/10 text-slate-200 rounded-tl-none border border-white/5 flex items-center gap-2">
                        <Loader2 size={16} className="animate-spin" /> Thinking...
                    </div>
                </div>
            )}
            <div ref={scrollRef} />
        </div>

        {/* Input Area */}
        <div className="p-4 border-t border-white/10 bg-background/50 backdrop-blur-md sticky bottom-0">
            <div className="relative flex items-end gap-2 bg-black/40 border border-white/10 rounded-xl p-2 focus-within:border-indigo-500 focus-within:ring-1 focus-within:ring-indigo-500 transition-all">
                <textarea
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="Type a message..."
                    className="w-full max-h-32 p-2 bg-transparent outline-none resize-none text-sm text-white placeholder:text-slate-500"
                    rows={1}
                    style={{ minHeight: '44px' }}
                />
                <button 
                    onClick={handleSend}
                    disabled={!input.trim() || isLoading}
                    className={cn(
                        "p-2 rounded-lg transition-all mb-0.5",
                        input.trim() && !isLoading 
                            ? "bg-indigo-600 text-white hover:bg-indigo-500" 
                            : "bg-white/5 text-slate-500 cursor-not-allowed"
                    )}
                >
                    <Send size={18} />
                </button>
            </div>
            <p className="text-center text-[10px] text-slate-600 mt-2">AI can make mistakes. Consider checking important information.</p>
        </div>
      </div>
    </StudioLayout>
  );
}
