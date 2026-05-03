import React, { useState, useRef, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { MessageCircle, Send, X, Bot, User, Loader2 } from "lucide-react";
import { chatWithMedicineExpert, ChatMessage } from "@/lib/chat";
import { StructuredMedicine } from "@/lib/gemini";
import { motion, AnimatePresence } from "motion/react";

export default function ChatBot({ inline = false }: { inline?: boolean }) {
  const [isOpen, setIsOpen] = useState(inline);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [medicines, setMedicines] = useState<StructuredMedicine[]>([]);
  const [language, setLanguage] = useState("English");

  useEffect(() => {
    const saved = localStorage.getItem("medicines");
    if (saved) setMedicines(JSON.parse(saved));

    const savedLang = localStorage.getItem("selectedLanguage");
    if (savedLang) setLanguage(savedLang);
    
    if (inline) setIsOpen(true);
  }, [isOpen, inline]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage = input.trim();
    setInput("");
    const newMessages: ChatMessage[] = [...messages, { role: "user", parts: userMessage }];
    setMessages(newMessages);
    setIsLoading(true);

    try {
      const response = await chatWithMedicineExpert(userMessage, messages, medicines, language);
      setMessages([...newMessages, { role: "model", parts: response }]);
    } catch (error) {
      setMessages([...newMessages, { role: "model", parts: "Sorry, I'm having trouble connecting. Please try again." }]);
    } finally {
      setIsLoading(false);
    }
  };

  const chatContent = (
    <div className={`${inline ? "flex-1 h-full" : "fixed inset-0 md:inset-auto md:bottom-28 md:right-6 md:w-96 md:h-[600px] shadow-2xl z-50"} bg-brand-background md:rounded-[2.5rem] flex flex-col overflow-hidden border border-white/5`}>
      <div className={`p-6 bg-brand-primary text-brand-background flex items-center justify-between ${inline ? "hidden" : ""}`}>
        <div className="flex items-center gap-3">
          <div className="p-2 bg-brand-background/20 rounded-full">
            <Bot size={24} />
          </div>
          <div>
            <h3 className="font-bold text-lg">AI Assistant</h3>
            <p className="text-xs opacity-70">Medical Protocol Logic</p>
          </div>
        </div>
        <Button variant="ghost" size="icon" onClick={() => setIsOpen(false)} className="text-brand-background hover:bg-black/10">
          <X size={24} />
        </Button>
      </div>

      {inline && (
        <div className="p-6 bg-brand-primary/5 flex items-center gap-4 border-b border-white/5 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-brand-primary/5 blur-2xl"></div>
          <div className="p-3 bg-brand-primary text-brand-background rounded-2xl shadow-[0_0_15px_rgba(45,212,191,0.4)]">
            <Bot size={28} />
          </div>
          <div className="relative z-10">
            <h3 className="text-xl font-bold text-white tracking-tight">AI Diagnostic Bot</h3>
            <p className="text-xs text-brand-primary/60 font-mono uppercase tracking-widest">Active Link • {language}</p>
          </div>
        </div>
      )}

      <div 
        ref={scrollRef}
        className="flex-1 p-6 overflow-y-auto space-y-5 bg-brand-background ecg-pattern"
      >
        {messages.length === 0 && (
          <div className="text-center py-10 space-y-6">
            <div className="w-20 h-20 bg-brand-primary/10 rounded-full flex items-center justify-center mx-auto border border-brand-primary/20 neon-glow">
              <Bot size={40} className="text-brand-primary" />
            </div>
            <div>
              <h4 className="text-2xl font-bold text-white tracking-tight">How can I assist?</h4>
              <p className="text-gray-500 max-w-[240px] mx-auto text-sm mt-1">Diagnostic AI ready for interaction in {language}.</p>
            </div>
            <div className="grid grid-cols-1 gap-3 pt-4">
              {["Explain my schedule", "Medicine side effects", "Emergency instructions"].map(q => (
                <button 
                  key={q}
                  onClick={() => { setInput(q); }}
                  className="p-4 text-sm glass-card text-white hover:border-brand-primary/50 hover:bg-white/5 transition-all font-bold text-left shadow-lg border border-white/5"
                >
                  <span className="text-brand-primary mr-2">/</span> {q}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
            <div className={`max-w-[85%] p-4 rounded-2xl border ${
              m.role === "user" 
                ? "bg-brand-primary/20 text-brand-primary border-brand-primary/30 rounded-tr-none shadow-[0_0_20px_rgba(45,212,191,0.1)] font-bold" 
                : "bg-white/5 text-gray-200 border-white/10 rounded-tl-none font-medium leading-relaxed backdrop-blur-md"
            }`}>
              <p className="text-sm whitespace-pre-wrap">{m.parts}</p>
            </div>
          </div>
        ))}
        
        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-white/5 p-4 rounded-2xl rounded-tl-none border border-white/10 flex items-center gap-3 glass-card">
              <div className="flex gap-1.5">
                <span className="w-1.5 h-1.5 bg-brand-primary rounded-full animate-bounce [animation-duration:0.6s]"></span>
                <span className="w-1.5 h-1.5 bg-brand-primary rounded-full animate-bounce [animation-delay:0.1s] [animation-duration:0.6s]"></span>
                <span className="w-1.5 h-1.5 bg-brand-primary rounded-full animate-bounce [animation-delay:0.2s] [animation-duration:0.6s]"></span>
              </div>
              <span className="text-[10px] text-brand-primary/60 font-black uppercase tracking-[0.2em] font-mono">Neural Processing</span>
            </div>
          </div>
        )}
      </div>

      <div className={`p-5 bg-brand-background border-t border-white/5 ${inline ? "pb-8" : ""}`}>
        <form 
          onSubmit={(e) => { e.preventDefault(); handleSend(); }}
          className="flex gap-3"
        >
          <Input 
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type your query..."
            className="flex-1 rounded-2xl h-14 bg-white/5 border border-white/10 text-white px-5 focus-visible:ring-brand-primary/50 transition-all"
          />
          <Button 
            type="submit"
            disabled={!input.trim() || isLoading}
            className="rounded-2xl h-14 w-14 p-0 shrink-0 bg-brand-primary text-brand-background hover:bg-brand-primary/90 shadow-[0_0_20px_rgba(45,212,191,0.3)] transition-all"
          >
            <Send size={24} />
          </Button>
        </form>
      </div>
    </div>

  );

  if (inline) return chatContent;

  return (
    <>
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="fixed bottom-24 right-6 w-16 h-16 bg-brand-primary text-white rounded-full shadow-2xl flex items-center justify-center hover:scale-110 active:scale-95 transition-all z-40 border-4 border-white"
        >
          <MessageCircle size={32} />
        </button>
      )}

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 100, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 100, scale: 0.9 }}
            className="fixed inset-0 z-50 pointer-events-none flex items-end justify-end p-6"
          >
            <div className="pointer-events-auto contents">
              {chatContent}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
