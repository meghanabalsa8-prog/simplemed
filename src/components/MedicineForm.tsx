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
    timing: initialData?.timing || { morning: false, afternoon: false, night: false },
    simpleInstructions: initialData?.simpleInstructions || "",
    foodRelation: initialData?.foodRelation || "After Food",
    warnings: initialData?.warnings || [],
    safetyWarnings: initialData?.safetyWarnings || { ageRelated: "N/A", genderSpecific: "N/A" }
  });

  return (
    <Card className="p-6 rounded-[2.5rem] border-none shadow-2xl space-y-6">
      <div className="space-y-4">
        <div className="space-y-2">
          <Label className="text-lg">Medicine Name</Label>
          <Input 
            value={formData.name} 
            onChange={(e) => setFormData({...formData, name: e.target.value})}
            className="h-12 rounded-xl"
          />
        </div>
        <div className="space-y-2">
          <Label className="text-lg">Dosage</Label>
          <Input 
            value={formData.dosage} 
            onChange={(e) => setFormData({...formData, dosage: e.target.value})}
            placeholder="e.g. 500mg"
            className="h-12 rounded-xl"
          />
        </div>
        
        <div className="space-y-2">
          <Label className="text-lg">Timing</Label>
          <div className="flex gap-4 p-2 bg-gray-50 rounded-xl">
             <div className="flex items-center space-x-2">
               <Checkbox 
                 id="morning" 
                 checked={formData.timing.morning} 
                 onCheckedChange={(checked) => setFormData({...formData, timing: {...formData.timing, morning: !!checked}})}
               />
               <label htmlFor="morning">Morning</label>
             </div>
             <div className="flex items-center space-x-2">
               <Checkbox 
                 id="afternoon" 
                 checked={formData.timing.afternoon} 
                 onCheckedChange={(checked) => setFormData({...formData, timing: {...formData.timing, afternoon: !!checked}})}
               />
               <label htmlFor="afternoon">Afternoon</label>
             </div>
             <div className="flex items-center space-x-2">
               <Checkbox 
                 id="night" 
                 checked={formData.timing.night} 
                 onCheckedChange={(checked) => setFormData({...formData, timing: {...formData.timing, night: !!checked}})}
               />
               <label htmlFor="night">Night</label>
             </div>
          </div>
        </div>

        <div className="space-y-2">
          <Label className="text-lg">Food Relation</Label>
          <Select 
            value={formData.foodRelation} 
            onValueChange={(val: any) => setFormData({...formData, foodRelation: val})}
          >
            <SelectTrigger className="h-12 rounded-xl">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Before Food">Before Food</SelectItem>
              <SelectItem value="After Food">After Food</SelectItem>
              <SelectItem value="With Food">With Food</SelectItem>
              <SelectItem value="No Relation">No Relation</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label className="text-lg">Simple Instructions</Label>
          <textarea 
            className="w-full p-3 rounded-xl border border-gray-200 h-24"
            value={formData.simpleInstructions}
            onChange={(e) => setFormData({...formData, simpleInstructions: e.target.value})}
          />
        </div>
      </div>

      <div className="flex gap-4 pt-4">
        <Button variant="outline" onClick={onCancel} className="flex-1 h-14 rounded-xl text-lg">Cancel</Button>
        <Button onClick={() => onSave(formData)} className="flex-1 h-14 rounded-xl text-lg bg-brand-primary">Save Medicine</Button>
      </div>
    </Card>
  );
}
