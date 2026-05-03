/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, cloneElement } from "react";
import { 
  Home, 
  Camera, 
  Clock, 
  MapPin, 
  Settings, 
  Plus, 
  LogOut, 
  User,
  Activity,
  Heart,
  MessageCircle
} from "lucide-react";
import { Toaster, toast } from "sonner";
import { motion, AnimatePresence } from "motion/react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";

import MedicineForm from "@/components/MedicineForm";
import Scanner from "@/components/Scanner";
import MedicineList from "@/components/MedicineList";
import ReminderList from "@/components/ReminderList";
import PharmacyMap from "@/components/PharmacyMap";
import Auth from "@/components/Auth";
import ChatBot from "@/components/ChatBot";

export default function App() {
  const [user, setUser] = useState<{ email: string } | null>(() => {
    const saved = localStorage.getItem("simple_med_user");
    return saved ? JSON.parse(saved) : null;
  });
  
  const [activeTab, setActiveTab] = useState("home");
  const [showAddModal, setShowAddModal] = useState(false);

  useEffect(() => {
    // Basic service to check for reminders every minute
    const interval = setInterval(() => {
      checkReminders();
    }, 60000);
    return () => clearInterval(interval);
  }, []);

  const checkReminders = () => {
    const remindersStr = localStorage.getItem("reminders");
    if (!remindersStr) return;
    
    const reminders = JSON.parse(remindersStr);
    const now = new Date();
    const currentTime = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
    
    reminders.forEach((r: any) => {
      if (r.active && r.time === currentTime) {
        triggerReminder(r);
      }
    });
  };

  const triggerReminder = (reminder: any) => {
    const message = `Time to take your medicine: ${reminder.medicineName}. ${reminder.dosage}. ${reminder.instructions}`;
    
    toast.success("Medicine Reminder", {
      description: message,
      duration: 10000,
    });

    // Voice alert
    const utterance = new SpeechSynthesisUtterance(message);
    window.speechSynthesis.speak(utterance);
    
    // Safety Alert message
    const safetyMessage = "Time to take your medicine. Please take your medicine only if it was prescribed by your doctor.";
    const safetyUtterance = new SpeechSynthesisUtterance(safetyMessage);
    setTimeout(() => {
      window.speechSynthesis.speak(safetyUtterance);
    }, 5000);
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-brand-background ecg-pattern flex flex-col justify-center items-center p-4 relative overflow-hidden">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-brand-primary/10 blur-[120px] rounded-full"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-brand-accent/10 blur-[120px] rounded-full"></div>
        <Auth onLogin={(u) => {
          setUser(u);
          localStorage.setItem("simple_med_user", JSON.stringify(u));
        }} />
        <Toaster position="top-center" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-brand-background text-gray-100 flex flex-col max-w-md mx-auto relative shadow-[0_0_100px_rgba(0,0,0,0.5)] overflow-hidden font-sans border-x border-white/5">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-[500px] bg-gradient-to-b from-brand-primary/5 to-transparent pointer-events-none"></div>
      
      <header className="bg-brand-background/80 backdrop-blur-md p-6 pb-4 border-b border-white/5 flex justify-between items-center sticky top-0 z-20">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-brand-primary to-brand-accent bg-clip-text text-transparent">Simple Med</h1>
          <p className="text-xs text-brand-primary/60 flex items-center gap-1 font-mono uppercase tracking-wider">
            <Activity className="w-3 h-3 neon-glow" /> AI-Powered Care
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" className="rounded-full hover:bg-white/5" onClick={() => setUser(null)}>
            <LogOut className="w-5 h-5 text-gray-400" />
          </Button>
          <div className="w-10 h-10 rounded-full bg-brand-background flex items-center justify-center border border-brand-primary/30 neon-glow overflow-hidden">
            <User className="w-6 h-6 text-brand-primary" />
          </div>
        </div>
      </header>

      <main className="flex-1 overflow-hidden relative ecg-pattern">
        <AnimatePresence mode="wait">
          {activeTab === "home" && (
            <motion.div 
              key="home"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              className="p-6 h-full overflow-y-auto space-y-8"
            >
              <section>
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-xl font-bold text-white/90">My Medicines</h2>
                  <Button onClick={() => setActiveTab("scan")} size="sm" className="rounded-xl bg-brand-primary/20 hover:bg-brand-primary/30 text-brand-primary border border-brand-primary/30">
                    <Plus className="w-4 h-4 mr-1" /> Add
                  </Button>
                </div>
                <MedicineList />
              </section>

              <section>
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-xl font-bold text-white/90">Daily Schedule</h2>
                  <Button variant="ghost" onClick={() => setActiveTab("reminders")} className="text-brand-primary text-xs hover:bg-brand-primary/10">View Schedule</Button>
                </div>
                <ReminderList dashboardView />
              </section>
            </motion.div>
          )}

          {activeTab === "chat" && (
            <motion.div 
              key="chat"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="h-full flex flex-col"
            >
              <ChatBot inline />
            </motion.div>
          )}

          {activeTab === "scan" && (
            <motion.div 
              key="scan"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              className="h-full flex flex-col"
            >
              <Scanner onResult={() => setActiveTab("home")} />
            </motion.div>
          )}

          {activeTab === "reminders" && (
            <motion.div 
              key="reminders"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="p-6 h-full overflow-y-auto"
            >
              <h2 className="text-2xl font-bold mb-6 text-brand-primary">Schedule</h2>
              <ReminderList />
            </motion.div>
          )}

          {activeTab === "map" && (
            <motion.div 
              key="map"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="h-full"
            >
              <PharmacyMap />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <nav className="bg-brand-background/90 backdrop-blur-xl border-t border-white/5 p-4 flex justify-around items-center sticky bottom-0 z-20">
        <NavButton active={activeTab === "home"} onClick={() => setActiveTab("home")} icon={<Home />} label="Home" />
        <NavButton active={activeTab === "chat"} onClick={() => setActiveTab("chat")} icon={<MessageCircle />} label="Chat" />
        <NavButton active={activeTab === "scan"} onClick={() => setActiveTab("scan")} icon={<Camera />} label="Scan" />
        <NavButton active={activeTab === "reminders"} onClick={() => setActiveTab("reminders")} icon={<Clock />} label="Time" />
        <NavButton active={activeTab === "map"} onClick={() => setActiveTab("map")} icon={<MapPin />} label="Map" />
      </nav>

      <Toaster position="top-center" expand visibleToasts={1} />
      
      <div className="absolute bottom-[88px] left-1/2 -translate-x-1/2 z-30">
        <Button 
          onClick={() => setActiveTab("scan")}
          className={`w-14 h-14 rounded-full bg-gradient-to-br from-brand-primary to-brand-accent text-white shadow-[0_0_20px_rgba(45,212,191,0.4)] hover:scale-105 active:scale-95 flex items-center justify-center border-4 border-brand-background transition-all duration-300 ${activeTab === 'scan' ? 'scale-0 opacity-0' : 'scale-100 opacity-100'}`}
        >
          <Plus className="w-8 h-8" />
        </Button>
      </div>

      <footer className="p-3 bg-brand-background border-t border-white/5 text-[10px] text-center text-brand-primary/40 font-mono uppercase tracking-[0.2em]">
        AI Medical Assistant • Trusted Healthcare
      </footer>
    </div>
  );
}

function NavButton({ active, icon, label, onClick }: any) {
  return (
    <button 
      onClick={onClick}
      className={`flex flex-col items-center gap-1 transition-all duration-300 ${active ? 'text-brand-primary' : 'text-gray-500 hover:text-gray-300'}`}
    >
      <div className={`p-1.5 rounded-xl transition-all ${active ? 'bg-brand-primary/10 neon-glow' : ''}`}>
        {cloneElement(icon, { size: active ? 26 : 22 })}
      </div>
      <span className={`text-[9px] font-bold uppercase tracking-widest ${active ? 'opacity-100' : 'opacity-60'}`}>{label}</span>
    </button>
  );
}
