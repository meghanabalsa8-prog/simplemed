import { useState, useEffect } from "react";
import { UserMedicine } from "@/types/medicine";
import { Card } from "@/components/ui/card";
import { Trash2, Info, Siren, Sun, Cloud, Moon, Activity } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { motion } from "motion/react";

export default function MedicineList() {
  const [medicines, setMedicines] = useState<UserMedicine[]>([]);

  useEffect(() => {
    const saved = localStorage.getItem("medicines");
    if (saved) setMedicines(JSON.parse(saved));
  }, []);

  const deleteMed = (id: string) => {
    const filtered = medicines.filter(m => m.id !== id);
    localStorage.setItem("medicines", JSON.stringify(filtered));
    setMedicines(filtered);
    
    // Also remove reminders for this medicine
    const reminders = JSON.parse(localStorage.getItem("reminders") || "[]");
    localStorage.setItem("reminders", JSON.stringify(reminders.filter((r: any) => r.medicineId !== id)));
    
    toast.success("Medicine removed");
  };

  if (medicines.length === 0) {
    return (
      <div className="p-8 text-center glass-card border-dashed border-2 border-white/5">
        <p className="text-xl text-brand-primary/60 font-medium">No medicines added yet.</p>
        <p className="text-sm text-gray-500 mt-2">Scan a prescription to get started.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {medicines.sort((a, b) => b.addedAt - a.addedAt).map((med) => (
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          key={med.id} 
          className="glass-card p-5 group relative overflow-hidden transition-all hover:border-brand-primary/30"
        >
          {/* Subtle accent glow */}
          <div className="absolute top-0 right-0 w-32 h-32 bg-brand-primary/5 blur-3xl pointer-events-none group-hover:bg-brand-primary/10 transition-all"></div>
          
          <div className="flex items-start gap-5 relative z-10">
            <div className="w-14 h-14 rounded-2xl bg-brand-primary/10 flex items-center justify-center flex-shrink-0 border border-brand-primary/20 neon-glow">
              <Activity className="w-7 h-7 text-brand-primary" />
            </div>
            
            <div className="flex-1 min-w-0">
              <div className="flex justify-between items-start">
                <h3 className="text-xl font-bold text-white truncate pr-2 tracking-tight">{med.name}</h3>
                <Button variant="ghost" size="icon" onClick={() => deleteMed(med.id)} className="text-gray-500 hover:text-red-400 hover:bg-red-400/10 rounded-xl h-9 w-9">
                  <Trash2 size={18} />
                </Button>
              </div>
              
              <div className="flex items-center gap-3 mt-1.5 mb-3">
                <span className="text-[10px] font-black uppercase tracking-tighter bg-brand-primary/20 text-brand-primary px-3 py-1 rounded-lg border border-brand-primary/30">
                  {med.dosage}
                </span>
                <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">{med.foodRelation}</span>
              </div>
              
              <div className="bg-brand-background/50 rounded-2xl p-4 border border-white/5 mb-4 group-hover:border-brand-primary/10 transition-all">
                <p className="text-sm text-gray-300 leading-relaxed italic">
                  "{med.simpleInstructions}"
                </p>
              </div>
              
              <div className="flex gap-5 items-center">
                {med.timing.morning && (
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-amber-500/10 flex items-center justify-center border border-amber-500/20">
                      <Sun size={14} className="text-amber-400" />
                    </div>
                    <span className="text-[9px] font-bold text-gray-500 uppercase">Morning</span>
                  </div>
                )}
                {med.timing.afternoon && (
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-sky-500/10 flex items-center justify-center border border-sky-500/20">
                      <Cloud size={14} className="text-sky-400" />
                    </div>
                    <span className="text-[9px] font-bold text-gray-500 uppercase">Afternoon</span>
                  </div>
                )}
                {med.timing.night && (
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-indigo-500/10 flex items-center justify-center border border-indigo-500/20">
                      <Moon size={14} className="text-indigo-400" />
                    </div>
                    <span className="text-[9px] font-bold text-gray-500 uppercase">Night</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </motion.div>
      ))}
    </div>
  );
}
