import { useState, useEffect } from "react";
import { Reminder } from "@/types/medicine";
import { Card } from "@/components/ui/card";
import { Clock, Check, BellRing, AlarmClockIcon, Volume2, RotateCcw } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export default function ReminderList({ dashboardView = false }: { dashboardView?: boolean }) {
  const [reminders, setReminders] = useState<Reminder[]>([]);

  useEffect(() => {
    const saved = localStorage.getItem("reminders");
    if (saved) setReminders(JSON.parse(saved));
  }, []);

  const toggleReminder = (id: string) => {
    const updated = reminders.map(r => r.id === id ? { ...r, active: !r.active } : r);
    localStorage.setItem("reminders", JSON.stringify(updated));
    setReminders(updated);
  };

  const updateReminderTime = (id: string, newTime: string) => {
    const updated = reminders.map(r => r.id === id ? { ...r, time: newTime } : r);
    localStorage.setItem("reminders", JSON.stringify(updated));
    setReminders(updated);
    toast.info("Reminder time updated");
  };

  const takeMedNow = (reminder: Reminder) => {
    toast.success(`Taken: ${reminder.medicineName}`, {
      description: "Good job keeping up with your health!",
      icon: <Check className="text-green-500" />
    });
    // Optional: Log completion
  };

  const speakInstructions = (reminder: Reminder) => {
    const text = `Time for ${reminder.medicineName}. ${reminder.dosage}. ${reminder.instructions}.`;
    const utterance = new SpeechSynthesisUtterance(text);
    window.speechSynthesis.speak(utterance);
  };

  if (reminders.length === 0) {
    if (dashboardView) return null;
    return (
      <div className="p-8 text-center glass-card border-dashed border-2 border-white/5">
        <Clock className="mx-auto w-12 h-12 text-brand-primary/20 mb-4" />
        <p className="text-xl text-brand-primary/60 font-medium">No reminders set.</p>
      </div>
    );
  }

  const sortedReminders = [...reminders].sort((a, b) => a.time.localeCompare(b.time));
  const displayReminders = dashboardView ? sortedReminders.slice(0, 3) : sortedReminders;

  return (
    <div className="space-y-4">
      {displayReminders.map((reminder) => (
        <div 
          key={reminder.id} 
          className={`glass-card p-5 group flex items-center gap-4 transition-all ${reminder.active ? 'opacity-100' : 'opacity-40 grayscale pointer-events-none'}`}
        >
          <div className={`w-14 h-14 rounded-2xl flex items-center justify-center flex-shrink-0 transition-all ${reminder.active ? 'bg-brand-primary/20 text-brand-primary neon-glow border border-brand-primary/30' : 'bg-white/5 text-gray-500'}`}>
            <AlarmClockIcon size={28} />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex justify-between items-center mb-1">
              <div className="relative group">
                <input 
                  type="time" 
                  value={reminder.time}
                  onChange={(e) => updateReminderTime(reminder.id, e.target.value)}
                  className="text-2xl font-black text-brand-primary leading-none bg-transparent border-none focus:ring-0 cursor-pointer hover:neon-glow hover:bg-white/5 rounded-lg transition-all"
                />
              </div>
              {!dashboardView && (
                <Switch 
                  checked={reminder.active} 
                  onCheckedChange={() => toggleReminder(reminder.id)}
                  className="data-[state=checked]:bg-brand-primary"
                />
              )}
            </div>
            <h3 className="text-lg font-bold truncate text-white leading-tight">{reminder.medicineName}</h3>
            <p className="text-[10px] font-black text-brand-accent uppercase tracking-widest">{reminder.dosage}</p>
          </div>
          <div className="flex gap-2">
            <Button 
              size="icon" 
              variant="ghost" 
              className="rounded-xl w-10 h-10 bg-white/5 text-gray-400 hover:text-white hover:bg-white/10"
              onClick={() => speakInstructions(reminder)}
            >
              <Volume2 size={18} />
            </Button>
            <Button 
              size="icon" 
              className="rounded-xl w-10 h-10 bg-brand-primary/20 text-brand-primary border border-brand-primary/30 hover:bg-brand-primary hover:text-brand-background transition-all shadow-[0_0_15px_rgba(45,212,191,0.2)]"
              onClick={() => takeMedNow(reminder)}
            >
              <Check size={20} />
            </Button>
          </div>
        </div>
      ))}
      {dashboardView && sortedReminders.length > 3 && (
        <button 
          onClick={() => (window as any).setActiveTab?.("reminders")}
          className="w-full py-3 glass-card text-xs font-black text-brand-primary uppercase tracking-[0.2em] border-brand-primary/20 hover:bg-brand-primary/10 transition-all"
        >
          + {sortedReminders.length - 3} more schedule items
        </button>
      )}
    </div>
  );
}
