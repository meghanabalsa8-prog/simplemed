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
  Heart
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
      <div className="min-h-screen bg-brand-secondary flex flex-col justify-center items-center p-4">
        <Auth onLogin={(u) => {
          setUser(u);
          localStorage.setItem("simple_med_user", JSON.stringify(u));
        }} />
        <Toaster position="top-center" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F9FBFA] flex flex-col max-w-md mx-auto relative shadow-2xl overflow-hidden font-sans">
      <header className="bg-white p-6 pb-4 border-b border-black/5 flex justify-between items-center sticky top-0 z-20">
        <div>
          <h1 className="text-3xl font-serif text-brand-primary font-bold">Simple Med</h1>
          <p className="text-sm text-gray-500 flex items-center gap-1">
            <Heart className="w-3 h-3 text-red-500 fill-red-500" /> Caring for you
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" className="rounded-full" onClick={() => setUser(null)}>
            <LogOut className="w-6 h-6 text-gray-400" />
          </Button>
          <div className="w-10 h-10 rounded-full bg-brand-secondary flex items-center justify-center border-2 border-brand-primary">
            <User className="w-6 h-6 text-brand-primary" />
          </div>
        </div>
      </header>

      <main className="flex-1 overflow-hidden relative">
        <AnimatePresence mode="wait">
          {activeTab === "home" && (
            <motion.div 
              key="home"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="p-6 h-full overflow-y-auto"
            >
              <section className="mb-8">
                <div className="flex justify-between items-end mb-4">
                  <h2 className="text-2xl font-bold">My Medicines</h2>
                  <Button onClick={() => setActiveTab("scan")} size="sm" className="rounded-full bg-brand-primary hover:bg-brand-primary/90 text-white">
                    <Plus className="w-4 h-4 mr-2" /> Add New
                  </Button>
                </div>
                <MedicineList />
              </section>

              <section>
                <div className="flex justify-between items-end mb-4">
                  <h2 className="text-2xl font-bold">Today's Schedule</h2>
                  <Button variant="ghost" onClick={() => setActiveTab("reminders")} className="text-brand-primary text-sm p-0">View All</Button>
                </div>
                <ReminderList dashboardView />
              </section>
            </motion.div>
          )}

          {activeTab === "scan" && (
            <motion.div 
              key="scan"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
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
              <h2 className="text-3xl font-bold mb-6">Reminders</h2>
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

      <nav className="bg-white border-t border-black/5 p-4 flex justify-around items-center sticky bottom-0 z-20">
        <NavButton active={activeTab === "home"} onClick={() => setActiveTab("home")} icon={<Home />} label="Home" />
        <NavButton active={activeTab === "scan"} onClick={() => setActiveTab("scan")} icon={<Camera />} label="Scan" />
        <div className="w-12"></div> {/* Spacer for center fab if needed */}
        <NavButton active={activeTab === "reminders"} onClick={() => setActiveTab("reminders")} icon={<Clock />} label="Time" />
        <NavButton active={activeTab === "map"} onClick={() => setActiveTab("map")} icon={<MapPin />} label="Map" />
      </nav>

      <Toaster position="top-center" expand visibleToasts={1} />
      
      <div className="absolute bottom-20 left-1/2 -translate-x-1/2 z-30">
        <Button 
          onClick={() => setActiveTab("scan")}
          className="w-16 h-16 rounded-full bg-brand-primary text-white shadow-xl hover:bg-brand-primary/90 flex items-center justify-center border-4 border-[#F9FBFA]"
        >
          <Plus className="w-8 h-8" />
        </Button>
      </div>

      <footer className="p-4 bg-brand-secondary text-[12px] text-center text-brand-primary font-medium">
        "This app provides simplified information. Always follow your doctor’s prescription."
      </footer>
    </div>
  );
}

function NavButton({ active, icon, label, onClick }: any) {
  return (
    <button 
      onClick={onClick}
      className={`flex flex-col items-center gap-1 transition-colors ${active ? 'text-brand-primary' : 'text-gray-400'}`}
    >
      <div className={`p-1 rounded-lg ${active ? 'bg-brand-secondary' : ''}`}>
        {cloneElement(icon, { size: active ? 28 : 24 })}
      </div>
      <span className="text-[10px] font-bold uppercase tracking-wider">{label}</span>
    </button>
  );
}
