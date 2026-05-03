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
      <Card className="p-8 text-center bg-gray-50 border-dashed border-2 border-gray-200 rounded-3xl">
        <Clock className="mx-auto w-12 h-12 text-gray-300 mb-4" />
        <p className="text-xl text-gray-400">No reminders set.</p>
      </Card>
    );
  }

  const sortedReminders = [...reminders].sort((a, b) => a.time.localeCompare(b.time));
  const displayReminders = dashboardView ? sortedReminders.slice(0, 3) : sortedReminders;

  return (
    <div className="space-y-4">
      {displayReminders.map((reminder) => (
        <Card 
          key={reminder.id} 
          className={`p-5 rounded-[2rem] border-none shadow-sm flex items-center gap-4 transition-all ${reminder.active ? 'bg-white' : 'bg-gray-100 opacity-60'}`}
        >
          <div className={`w-14 h-14 rounded-2xl flex items-center justify-center flex-shrink-0 ${reminder.active ? 'bg-orange-50 text-orange-500' : 'bg-gray-200 text-gray-400'}`}>
            <AlarmClockIcon size={32} />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex justify-between items-center mb-1">
              <span className="text-2xl font-black text-gray-900 leading-none">{reminder.time}</span>
              {!dashboardView && (
                <Switch 
                  checked={reminder.active} 
                  onCheckedChange={() => toggleReminder(reminder.id)}
                  className="data-[state=checked]:bg-brand-primary"
                />
              )}
            </div>
            <h3 className="text-xl font-bold truncate text-gray-700">{reminder.medicineName}</h3>
            <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">{reminder.dosage}</p>
          </div>
          <div className="flex gap-2">
            <Button 
              size="icon" 
              variant="outline" 
              className="rounded-full w-10 h-10 border-gray-200 text-gray-500"
              onClick={() => {
                const snoozeTime = new Date(Date.now() + 5 * 60000);
                const timeStr = `${snoozeTime.getHours().toString().padStart(2, '0')}:${snoozeTime.getMinutes().toString().padStart(2, '0')}`;
                toast.success(`Snoozed for 5 minutes (New time: ${timeStr})`);
              }}
            >
              <RotateCcw size={20} />
            </Button>
            <Button 
              size="icon" 
              variant="outline" 
              className="rounded-full w-10 h-10 border-gray-200 text-gray-500"
              onClick={() => speakInstructions(reminder)}
            >
              <Volume2 size={20} />
            </Button>
            <Button 
              size="icon" 
              className="rounded-full w-10 h-10 bg-brand-primary hover:bg-brand-primary/90 text-white"
              onClick={() => takeMedNow(reminder)}
            >
              <Check size={20} />
            </Button>
          </div>
        </Card>
      ))}
      {dashboardView && sortedReminders.length > 3 && (
        <p className="text-center text-sm font-bold text-brand-primary mt-2">
          + {sortedReminders.length - 3} more schedule items
        </p>
      )}
    </div>
  );
}
