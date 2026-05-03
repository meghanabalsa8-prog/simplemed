import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { StructuredMedicine } from "@/lib/gemini";

export default function MedicineForm({ 
  initialData, 
  onSave, 
  onCancel 
}: { 
  initialData?: Partial<StructuredMedicine>, 
  onSave: (data: StructuredMedicine) => void,
  onCancel: () => void 
}) {
  const [formData, setFormData] = useState<StructuredMedicine>({
    name: initialData?.name || "",
    dosage: initialData?.dosage || "",
    purpose: initialData?.purpose || "",
    preferredAgeGroup: initialData?.preferredAgeGroup || "",
    basicInformation: initialData?.basicInformation || "",
    timing: initialData?.timing || { morning: false, afternoon: false, night: false },
    simpleInstructions: initialData?.simpleInstructions || "",
    foodRelation: initialData?.foodRelation || "After Food",
    warnings: initialData?.warnings || [],
    safetyWarnings: initialData?.safetyWarnings || { ageRelated: "N/A", genderSpecific: "N/A" }
  });

  return (
    <div className="glass-card p-8 space-y-8 overflow-y-auto max-h-[80vh] border-white/10 relative">
      <div className="absolute top-0 right-0 w-32 h-32 bg-brand-primary/5 blur-[60px] pointer-events-none"></div>
      
      <div>
        <h3 className="text-3xl font-bold text-white tracking-tight">Manual Entry</h3>
        <p className="text-xs text-brand-primary/60 font-mono uppercase tracking-[0.2em] mt-1">Direct Database Input</p>
      </div>

      <div className="space-y-6 relative z-10">
        <div className="space-y-2">
          <Label className="text-xs font-black text-gray-500 uppercase tracking-widest pl-1">Medicine Nomenclature</Label>
          <Input 
            value={formData.name} 
            onChange={(e) => setFormData({...formData, name: e.target.value})}
            className="h-14 rounded-2xl bg-white/5 border-white/10 text-white text-lg focus-visible:ring-brand-primary/50"
            placeholder="e.g. Paracetamol"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label className="text-xs font-black text-gray-500 uppercase tracking-widest pl-1">Primary Indication</Label>
            <Input 
              value={formData.purpose} 
              onChange={(e) => setFormData({...formData, purpose: e.target.value})}
              placeholder="e.g. Pain relief"
              className="h-14 rounded-2xl bg-white/5 border-white/10 text-white"
            />
          </div>

          <div className="space-y-2">
            <Label className="text-xs font-black text-gray-500 uppercase tracking-widest pl-1">Age Demographics</Label>
            <Input 
              value={formData.preferredAgeGroup} 
              onChange={(e) => setFormData({...formData, preferredAgeGroup: e.target.value})}
              placeholder="e.g. Adults"
              className="h-14 rounded-2xl bg-white/5 border-white/10 text-white"
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label className="text-xs font-black text-gray-500 uppercase tracking-widest pl-1">Scientific Data</Label>
          <textarea 
            className="w-full p-4 rounded-2xl bg-white/5 border border-white/10 text-white h-24 focus:border-brand-primary/50 outline-none transition-all"
            value={formData.basicInformation}
            placeholder="Chemical components and data..."
            onChange={(e) => setFormData({...formData, basicInformation: e.target.value})}
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label className="text-xs font-black text-gray-500 uppercase tracking-widest pl-1">Dosage Units</Label>
            <Input 
              value={formData.dosage} 
              onChange={(e) => setFormData({...formData, dosage: e.target.value})}
              placeholder="e.g. 500mg"
              className="h-14 rounded-2xl bg-white/5 border-white/10 text-white"
            />
          </div>
          
          <div className="space-y-2">
            <Label className="text-xs font-black text-gray-500 uppercase tracking-widest pl-1">Dietary Interaction</Label>
            <Select 
              value={formData.foodRelation} 
              onValueChange={(val: any) => setFormData({...formData, foodRelation: val})}
            >
              <SelectTrigger className="h-14 rounded-2xl bg-white/5 border-white/10 text-white">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-brand-secondary border-white/10 text-white">
                <SelectItem value="Before Food">Before Food</SelectItem>
                <SelectItem value="After Food">After Food</SelectItem>
                <SelectItem value="With Food">With Food</SelectItem>
                <SelectItem value="No Relation">No Relation</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        
        <div className="space-y-3">
          <Label className="text-xs font-black text-gray-500 uppercase tracking-widest pl-1">Cycle Frequency</Label>
          <div className="flex gap-4 p-4 bg-white/5 rounded-2xl border border-white/10">
             <div className="flex items-center space-x-3">
               <Checkbox 
                 id="morning" 
                 checked={formData.timing.morning} 
                 onCheckedChange={(checked) => setFormData({...formData, timing: {...formData.timing, morning: !!checked}})}
                 className="w-6 h-6 rounded-lg border-brand-primary/30 data-[state=checked]:bg-brand-primary"
               />
               <label htmlFor="morning" className="text-sm font-bold text-gray-300">Morning</label>
             </div>
             <div className="flex items-center space-x-3">
               <Checkbox 
                 id="afternoon" 
                 checked={formData.timing.afternoon} 
                 onCheckedChange={(checked) => setFormData({...formData, timing: {...formData.timing, afternoon: !!checked}})}
                 className="w-6 h-6 rounded-lg border-brand-primary/30 data-[state=checked]:bg-brand-primary"
               />
               <label htmlFor="afternoon" className="text-sm font-bold text-gray-300">Afternoon</label>
             </div>
             <div className="flex items-center space-x-3">
               <Checkbox 
                 id="night" 
                 checked={formData.timing.night} 
                 onCheckedChange={(checked) => setFormData({...formData, timing: {...formData.timing, night: !!checked}})}
                 className="w-6 h-6 rounded-lg border-brand-primary/30 data-[state=checked]:bg-brand-primary"
               />
               <label htmlFor="night" className="text-sm font-bold text-gray-300">Night</label>
             </div>
          </div>
        </div>

        <div className="space-y-2">
          <Label className="text-xs font-black text-gray-500 uppercase tracking-widest pl-1">Simple Protocol Instructions</Label>
          <textarea 
            className="w-full p-4 rounded-2xl bg-white/5 border border-white/10 text-white h-28 focus:border-brand-primary/50 outline-none transition-all italic"
            value={formData.simpleInstructions}
            placeholder="e.g. Take one tablet twice daily after lunch..."
            onChange={(e) => setFormData({...formData, simpleInstructions: e.target.value})}
          />
        </div>
      </div>

      <div className="flex gap-4 pt-4 relative z-10">
        <Button variant="ghost" onClick={onCancel} className="flex-1 h-16 rounded-2xl text-lg font-bold text-gray-500 hover:bg-white/5">Abort</Button>
        <Button onClick={() => onSave(formData)} className="flex-1 h-16 rounded-2xl text-lg font-bold bg-brand-primary text-brand-background shadow-[0_0_20px_rgba(45,212,191,0.2)] hover:scale-105 active:scale-95 transition-all outline-none border-none">Commit Data</Button>
      </div>
    </div>

  );
}
