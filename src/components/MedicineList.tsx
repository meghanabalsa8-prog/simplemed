import { useState, useEffect } from "react";
import { UserMedicine } from "@/types/medicine";
import { Card } from "@/components/ui/card";
import { Trash2, Info, Siren, Sun, Cloud, Moon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";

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
      <Card className="p-8 text-center bg-gray-50 border-dashed border-2 border-gray-200 rounded-3xl">
        <p className="text-xl text-gray-400">No medicines added yet.</p>
        <p className="text-sm text-gray-400 mt-2">Scan a prescription to get started.</p>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {medicines.sort((a, b) => b.addedAt - a.addedAt).map((med) => (
        <Card key={med.id} className="p-5 rounded-[2rem] border-none shadow-sm hover:shadow-md transition-all flex items-start gap-4 hover:scale-[1.01]">
          <div className="w-16 h-16 rounded-2xl bg-brand-secondary flex items-center justify-center flex-shrink-0 border border-brand-primary/10">
            <Info className="w-8 h-8 text-brand-primary" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex justify-between items-start">
              <h3 className="text-2xl font-bold truncate pr-2">{med.name}</h3>
              <Button variant="ghost" size="icon" onClick={() => deleteMed(med.id)} className="text-gray-300 hover:text-red-500 rounded-full h-8 w-8">
                <Trash2 size={18} />
              </Button>
            </div>
            <div className="flex items-center gap-2 mt-1 mb-2">
              <Badge variant="secondary" className="bg-brand-secondary text-brand-primary font-bold px-3 py-1 text-sm rounded-lg">
                {med.dosage}
              </Badge>
              <span className="text-sm text-gray-500 font-medium">{med.foodRelation}</span>
            </div>
            <p className="text-lg text-gray-700 font-medium leading-tight mb-3">
              "{med.simpleInstructions}"
            </p>
            <div className="flex gap-4">
              {med.timing.morning && (
                <div className="flex flex-col items-center gap-1">
                  <Sun size={20} className="text-amber-500" />
                  <span className="text-[10px] font-bold text-gray-400">MORNING</span>
                </div>
              )}
              {med.timing.afternoon && (
                <div className="flex flex-col items-center gap-1">
                  <Cloud size={20} className="text-blue-400" />
                  <span className="text-[10px] font-bold text-gray-400">AFTERNOON</span>
                </div>
              )}
              {med.timing.night && (
                <div className="flex flex-col items-center gap-1">
                  <Moon size={20} className="text-indigo-600" />
                  <span className="text-[10px] font-bold text-gray-400">NIGHT</span>
                </div>
              )}
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
}
