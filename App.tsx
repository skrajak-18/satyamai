
import React, { useState, useRef, useEffect } from 'react';
import { AIMode, ChatMessage, MessagePart } from './types';
import { generateAIResponse, textToSpeech } from './services/gemini';
import { fileToBase64, formatTime, playAudio } from './utils/helpers';
import { 
  Send, 
  Mic, 
  Paperclip, 
  Camera, 
  Volume2, 
  Menu, 
  X, 
  User, 
  Trash2, 
  Moon, 
  Sun,
  Zap,
  ShieldCheck
} from 'lucide-react';

const App: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [mode] = useState<AIMode>(AIMode.STANDARD); // Keep default standard mode
  const [isThinking, setIsThinking] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [attachments, setAttachments] = useState<MessagePart[]>([]);
  const [isRecording, setIsRecording] = useState(false);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isThinking]);

  useEffect(() => {
    if (messages.length === 0) {
      setMessages([{
        id: 'initial',
        role: 'model',
        content: 'Namaste! I am SATYAM AI, your advanced assistant created by Satyam Kumar. How can I help you today?',
        timestamp: new Date()
      }]);
    }
  }, []);

  const handleSend = async (overrideInput?: string) => {
    const textToSend = overrideInput || input;
    if (!textToSend.trim() && attachments.length === 0) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: textToSend,
      parts: attachments,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setAttachments([]);
    setIsThinking(true);

    const history = messages.map(m => ({
      role: m.role,
      parts: [{ text: m.content }]
    }));

    const result = await generateAIResponse(textToSend, mode, history, userMessage.parts);

    const aiMessage: ChatMessage = {
      id: (Date.now() + 1).toString(),
      role: 'model',
      content: result.text,
      timestamp: new Date()
    };

    setIsThinking(false);
    setMessages(prev => [...prev, aiMessage]);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const base64 = await fileToBase64(file);
      const mimeType = file.type || 'application/octet-stream';
      setAttachments(prev => [...prev, {
        inlineData: { mimeType, data: base64 }
      }]);
    } catch (err) {
      console.error("File upload error", err);
    }
  };

  const handleCameraCapture = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const base64 = await fileToBase64(file);
    setAttachments(prev => [...prev, {
      inlineData: { mimeType: 'image/jpeg', data: base64 }
    }]);
  };

  const startVoiceInput = async () => {
    if (!('webkitSpeechRecognition' in window)) {
      alert("Voice input is not supported.");
      return;
    }

    const recognition = new (window as any).webkitSpeechRecognition();
    recognition.lang = 'en-US';
    recognition.onstart = () => setIsRecording(true);
    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      setInput(transcript);
      setIsRecording(false);
    };
    recognition.onerror = () => setIsRecording(false);
    recognition.onend = () => setIsRecording(false);
    recognition.start();
  };

  const handleTTS = async (text: string) => {
    const audioData = await textToSpeech(text);
    if (audioData) playAudio(audioData);
  };

  const clearChat = () => {
    setMessages([]);
    setAttachments([]);
  };

  return (
    <div className={`flex h-screen overflow-hidden ${isDarkMode ? 'dark' : ''}`}>
      <div className="flex flex-col w-full h-full bg-slate-50 dark:bg-slate-950 transition-colors duration-300">
        
        {/* Navigation Bar */}
        <header className="flex items-center justify-between px-6 py-4 bg-white dark:bg-slate-900 border-b border-blue-100 dark:border-slate-800 shadow-sm z-20">
          <div className="flex items-center gap-3">
            <button onClick={() => setIsSidebarOpen(true)} className="p-2 hover:bg-blue-50 dark:hover:bg-slate-800 rounded-lg md:hidden">
              <Menu size={20} className="text-blue-600 dark:text-blue-400" />
            </button>
            <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/40 transform rotate-3">
              <Zap className="text-white" size={24} fill="white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900 dark:text-white leading-tight tracking-tight">SATYAM AI</h1>
              <p className="text-[10px] text-blue-600 font-bold uppercase tracking-wider">Advanced Intelligent Assistant</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button onClick={() => setIsDarkMode(!isDarkMode)} className="p-2.5 rounded-xl hover:bg-blue-50 dark:hover:bg-slate-800 text-blue-600 dark:text-blue-400 transition-all border border-transparent hover:border-blue-100 dark:hover:border-slate-700">
              {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
            </button>
            <button onClick={clearChat} className="p-2.5 rounded-xl hover:bg-red-50 dark:hover:bg-red-900/20 text-slate-400 hover:text-red-500 transition-all">
              <Trash2 size={20} />
            </button>
          </div>
        </header>

        {/* Sidebar Overlay (Mobile) */}
        {isSidebarOpen && (
          <div className="fixed inset-0 bg-black/50 z-50 md:hidden" onClick={() => setIsSidebarOpen(false)}>
            <aside 
              className="w-72 h-full bg-white dark:bg-slate-900 p-6 flex flex-col gap-6 animate-in slide-in-from-left duration-300"
              onClick={e => e.stopPropagation()}
            >
              <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-800 pb-4">
                <div className="flex items-center gap-2">
                   <ShieldCheck size={20} className="text-blue-600" />
                   <h2 className="font-bold text-lg dark:text-white">SATYAM AI</h2>
                </div>
                <button onClick={() => setIsSidebarOpen(false)}><X size={20} /></button>
              </div>
              <div className="flex-1 space-y-4">
                <p className="text-sm text-slate-500 leading-relaxed">
                  SATYAM AI is a professional assistant designed by Satyam Kumar for students, developers, and researchers.
                </p>
              </div>
              <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
                <p className="text-[10px] text-center font-bold text-blue-600 uppercase tracking-widest">© 2024 Satyam Kumar</p>
              </div>
            </aside>
          </div>
        )}

        {/* Chat Area */}
        <main className="flex-1 overflow-y-auto px-4 md:px-8 py-6 custom-scrollbar">
          <div className="max-w-4xl mx-auto space-y-8">
            {messages.map((msg) => (
              <div 
                key={msg.id} 
                className={`flex gap-4 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'} message-animation`}
              >
                <div className={`w-10 h-10 rounded-xl flex-shrink-0 flex items-center justify-center shadow-md ${
                  msg.role === 'user' ? 'bg-blue-600 text-white' : 'bg-white dark:bg-slate-800 text-blue-600 border border-blue-50 dark:border-slate-700'
                }`}>
                  {msg.role === 'user' ? <User size={20} /> : <Zap size={20} fill="currentColor" />}
                </div>
                
                <div className={`flex flex-col gap-1.5 max-w-[85%] md:max-w-[75%] ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
                  <div className={`px-5 py-3.5 rounded-2xl shadow-sm text-sm md:text-base leading-relaxed ${
                    msg.role === 'user' 
                      ? 'bg-blue-600 text-white rounded-tr-none' 
                      : 'bg-white dark:bg-slate-900 dark:text-slate-200 rounded-tl-none border border-slate-100 dark:border-slate-800'
                  }`}>
                    {msg.parts && msg.parts.map((p, i) => p.inlineData && (
                      <div key={i} className="mb-3 rounded-lg overflow-hidden border border-white/20">
                        <img 
                          src={`data:${p.inlineData.mimeType};base64,${p.inlineData.data}`} 
                          alt="Attachment" 
                          className="max-h-60 object-contain bg-black/10"
                        />
                      </div>
                    ))}
                    
                    <div className="whitespace-pre-wrap prose dark:prose-invert max-w-none prose-sm sm:prose-base prose-blue">
                      {msg.content}
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-3 px-1">
                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-tight">
                      {msg.role === 'user' ? 'You' : 'SATYAM AI'} • {formatTime(msg.timestamp)}
                    </span>
                    {msg.role === 'model' && msg.content && (
                      <button 
                        onClick={() => handleTTS(msg.content)} 
                        className="text-slate-400 hover:text-blue-600 transition-colors"
                        title="Listen"
                      >
                        <Volume2 size={14} />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}

            {isThinking && (
              <div className="flex gap-4 message-animation">
                <div className="w-10 h-10 rounded-xl bg-white dark:bg-slate-800 text-blue-600 flex items-center justify-center shadow-md border border-blue-50 dark:border-slate-700 animate-pulse">
                  <Zap size={20} fill="currentColor" />
                </div>
                <div className="flex flex-col gap-2">
                  <div className="bg-white dark:bg-slate-900 px-5 py-3 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm">
                    <div className="flex items-center gap-2">
                      <div className="flex gap-1">
                        <div className="w-1.5 h-1.5 bg-blue-600 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                        <div className="w-1.5 h-1.5 bg-blue-600 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                        <div className="w-1.5 h-1.5 bg-blue-600 rounded-full animate-bounce"></div>
                      </div>
                      <span className="text-sm font-bold text-blue-600 dark:text-blue-400 italic">SATYAM AI is thinking...</span>
                    </div>
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        </main>

        {/* Input Controls */}
        <div className="bg-white dark:bg-slate-900 border-t border-blue-50 dark:border-slate-800 p-4 md:p-6 z-10">
          <div className="max-w-4xl mx-auto">
            {attachments.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-4">
                {attachments.map((a, i) => (
                  <div key={i} className="relative group bg-blue-50 dark:bg-slate-800 rounded-lg p-2 pr-8 border border-blue-100 dark:border-slate-700">
                    <span className="text-xs font-bold text-blue-600 dark:text-blue-400 truncate max-w-[120px] block">
                      {a.inlineData?.mimeType.startsWith('image') ? '📷 IMAGE' : '📄 FILE'}
                    </span>
                    <button 
                      onClick={() => setAttachments(attachments.filter((_, idx) => idx !== i))}
                      className="absolute right-1 top-1 text-slate-400 hover:text-red-500 transition-colors"
                    >
                      <X size={14} />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div className="relative flex items-end gap-2 bg-slate-50 dark:bg-slate-950 rounded-2xl p-2 pl-4 border border-blue-100 dark:border-slate-800 focus-within:ring-2 focus-within:ring-blue-500 focus-within:bg-white dark:focus-within:bg-slate-900 transition-all shadow-inner">
              <input type="file" ref={fileInputRef} onChange={handleFileUpload} className="hidden" />
              <input type="file" ref={cameraInputRef} accept="image/*" capture="environment" onChange={handleCameraCapture} className="hidden" />
              
              <div className="flex items-center">
                <button onClick={() => fileInputRef.current?.click()} className="p-2.5 text-slate-400 hover:text-blue-600 transition-colors" title="Attach file">
                  <Paperclip size={20} />
                </button>
                <button onClick={() => cameraInputRef.current?.click()} className="p-2.5 text-slate-400 hover:text-blue-600 transition-colors" title="Open Camera">
                  <Camera size={20} />
                </button>
              </div>

              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && (e.preventDefault(), handleSend())}
                placeholder="Message SATYAM AI..."
                className="flex-1 bg-transparent border-none focus:ring-0 text-slate-800 dark:text-slate-200 py-3 resize-none max-h-40 min-h-[44px] placeholder:text-slate-400"
                rows={1}
              />

              <div className="flex items-center gap-1.5 pr-1 pb-1">
                <button 
                  onClick={startVoiceInput}
                  className={`p-3 rounded-xl transition-all ${
                    isRecording 
                      ? 'bg-red-100 text-red-600 animate-pulse' 
                      : 'text-slate-400 hover:bg-blue-100 hover:text-blue-600 dark:hover:bg-slate-800'
                  }`}
                >
                  <Mic size={22} />
                </button>
                <button 
                  onClick={() => handleSend()}
                  disabled={!input.trim() && attachments.length === 0 || isThinking}
                  className={`p-3 rounded-xl shadow-lg transition-all ${
                    !input.trim() && attachments.length === 0 || isThinking
                      ? 'bg-slate-100 text-slate-400 dark:bg-slate-800'
                      : 'bg-blue-600 text-white shadow-blue-500/30 hover:bg-blue-700 transform hover:scale-105 active:scale-95'
                  }`}
                >
                  <Send size={22} />
                </button>
              </div>
            </div>
            
            <p className="text-center text-[10px] text-slate-400 mt-4 font-bold uppercase tracking-[0.2em]">
              Created by Satyam Kumar • Advanced AI
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default App;
