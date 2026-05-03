import { StructuredMedicine } from "@/lib/gemini";

export interface Reminder {
  id: string;
  medicineId: string;
  medicineName: string;
  time: string; // HH:mm
  days: number[]; // 0-6
  active: boolean;
  dosage: string;
  instructions: string;
}

export interface UserMedicine extends StructuredMedicine {
  id: string;
  addedAt: number;
}
