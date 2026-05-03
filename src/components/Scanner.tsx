import { useState, useRef, useEffect } from "react";
import { Camera, Image as ImageIcon, FileText, Loader2, CheckCircle2, AlertCircle, X, CameraOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { simplifyPrescription, StructuredMedicine } from "@/lib/gemini";

export default function Scanner({ onResult }: { onResult: () => void }) {
  const [step, setStep] = useState<"choose" | "input" | "loading" | "result" | "camera">("choose");
  const [loadingMsg, setLoadingMsg] = useState("Analyzing prescription...");
  const [manualText, setManualText] = useState("");
  const [result, setResult] = useState<StructuredMedicine | null>(null);
  
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [cameraLoading, setCameraLoading] = useState(false);
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);

  // Cleanup camera on unmount
  useEffect(() => {
    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [stream]);

  const startLiveCamera = async () => {
    setStep("camera");
    setCameraLoading(true);

    // Auto-fallback timeout
    const timeoutId = setTimeout(() => {
      if (cameraLoading || !stream) {
        console.warn("Camera initialization timed out. Falling back.");
        setCameraLoading(false);
        stopCamera();
        toast.info("Live camera slow to respond. Opening system camera...");
        cameraInputRef.current?.click();
      }
    }, 8000);

    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { 
          facingMode: { ideal: "environment" },
          width: { ideal: 1280 }
        },
        audio: false
      });
      clearTimeout(timeoutId);
      setStream(mediaStream);
      setCameraLoading(false);
    } catch (err) {
      clearTimeout(timeoutId);
      console.error("Camera access failed", err);
      setCameraLoading(false);
      
      // Don't show toast if we already fall back via timeout or user action
      if (step === "camera") {
        toast.error("Live camera failed. Using system camera...");
        setStep("choose");
        setTimeout(() => {
          cameraInputRef.current?.click();
        }, 500);
      }
    }
  };

  useEffect(() => {
    if (step === "camera" && videoRef.current && stream) {
      videoRef.current.srcObject = stream;
      videoRef.current.play().catch(e => console.error("Play failed", e));
    }
  }, [step, stream]);

  const capturePhoto = () => {
    if (videoRef.current && stream) {
      const canvas = document.createElement("canvas");
      canvas.width = videoRef.current.videoWidth;
      canvas.height = videoRef.current.videoHeight;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.drawImage(videoRef.current, 0, 0);
        const base64Data = canvas.toDataURL("image/jpeg", 0.8).split(",")[1];
        stream.getTracks().forEach(t => t.stop());
        setStream(null);
        processFile(base64Data, "image/jpeg");
      }
    }
  };

  const stopCamera = () => {
    if (stream) stream.getTracks().forEach(t => t.stop());
    setStream(null);
    setStep("choose");
  };

  const handleCapture = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64Data = (reader.result as string).split(",")[1];
      processFile(base64Data, file.type);
    };
    reader.readAsDataURL(file);
  };

  const processFile = async (base64Data: string, mimeType: string) => {
    setStep("loading");
    setLoadingMsg("Analyzing prescription...");
    try {
      const data = await simplifyPrescription({ mimeType, data: base64Data });
      if (data) {
        setResult(data);
        setStep("result");
      } else {
        toast.error("Could not read image. Try typing.");
        setStep("choose");
      }
    } catch (error) {
      toast.error("Analysis failed.");
      setStep("choose");
    }
  };

  const handleManualSubmit = async () => {
    if (!manualText) return;
    setStep("loading");
    setLoadingMsg("Simplifying instructions...");
    const data = await simplifyPrescription(manualText);
    if (data) {
      setResult(data);
      setStep("result");
    } else {
      toast.error("Simplification failed.");
      setStep("choose");
    }
  };

  const saveMedicine = () => {
    if (!result) return;
    const existing = JSON.parse(localStorage.getItem("medicines") || "[]");
    const newMed = { ...result, id: crypto.randomUUID(), addedAt: Date.now() };
    localStorage.setItem("medicines", JSON.stringify([...existing, newMed]));
    
    const reminders = JSON.parse(localStorage.getItem("reminders") || "[]");
    const times = { morning: "08:00", afternoon: "13:00", night: "21:00" };
    
    if (result.timing.morning) reminders.push({ id: crypto.randomUUID(), medicineId: newMed.id, medicineName: newMed.name, time: times.morning, active: true, dosage: newMed.dosage, instructions: result.simpleInstructions });
    if (result.timing.afternoon) reminders.push({ id: crypto.randomUUID(), medicineId: newMed.id, medicineName: newMed.name, time: times.afternoon, active: true, dosage: newMed.dosage, instructions: result.simpleInstructions });
    if (result.timing.night) reminders.push({ id: crypto.randomUUID(), medicineId: newMed.id, medicineName: newMed.name, time: times.night, active: true, dosage: newMed.dosage, instructions: result.simpleInstructions });
    
    localStorage.setItem("reminders", JSON.stringify(reminders));
    toast.success("Medicine added successfully!");
    onResult();
  };

  if (step === "camera") {
    return (
      <div className="flex-1 bg-black flex flex-col relative overflow-hidden">
        <video ref={videoRef} autoPlay playsInline muted className="flex-1 object-cover" />
        
        {cameraLoading && (
          <div className="absolute inset-0 bg-black flex flex-col items-center justify-center text-white p-6 text-center">
            <Loader2 className="w-12 h-12 animate-spin text-brand-primary mb-6" />
            <p className="text-2xl font-semibold mb-2">Starting Live Scanner...</p>
            <p className="text-gray-400 mb-10">This might take a moment depending on your device permission.</p>
            
            <Button 
              variant="outline" 
              className="text-white border-white/20 hover:bg-white/10 rounded-2xl h-14"
              onClick={() => {
                setCameraLoading(false);
                stopCamera();
                cameraInputRef.current?.click();
              }}
            >
              Camera taking too long? Switch to System Camera
            </Button>
          </div>
        )}

        <div className="absolute top-6 right-6 z-20">
          <Button variant="ghost" onClick={stopCamera} className="bg-black/50 text-white rounded-full p-2 h-12 w-12 hover:bg-black/70">
            <X size={28} />
          </Button>
        </div>

        {!cameraLoading && (
          <div className="absolute bottom-10 left-0 w-full flex flex-col items-center gap-6 p-6">
            <div className="w-64 h-40 border-2 border-white/50 rounded-2xl pointer-events-none mb-4" />
            <button 
              onClick={capturePhoto}
              className="w-20 h-20 rounded-full border-4 border-white flex items-center justify-center active:scale-95 transition-transform"
            >
              <div className="w-16 h-16 rounded-full bg-white shadow-lg" />
            </button>
            <p className="text-white/70 text-sm">Position prescription inside the box</p>
          </div>
        )}
      </div>
    );
  }

  if (step === "loading") {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8 text-center bg-white">
        <Loader2 className="w-16 h-16 text-brand-primary animate-spin mb-6" />
        <h2 className="text-3xl font-serif text-brand-primary mb-4">{loadingMsg}</h2>
        <p className="text-xl text-gray-500">Please wait while our AI understands your prescription.</p>
      </div>
    );
  }

  if (step === "result" && result) {
    return (
      <div className="flex-1 overflow-y-auto p-6 bg-[#F9FBFA]">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-3xl font-serif text-brand-primary">AI Result</h2>
          <Button variant="ghost" onClick={() => setStep("choose")} className="rounded-full"><X /></Button>
        </div>

        <Card className="p-6 mb-6 rounded-3xl shadow-lg border-2 border-brand-primary/20">
          <div className="space-y-6">
            <div>
              <label className="text-sm font-bold text-gray-400 uppercase tracking-widest">Medicine Name</label>
              <h3 className="text-3xl font-bold text-brand-primary">{result.name}</h3>
            </div>
            
            <div className="flex gap-4">
              <div className="flex-1">
                <label className="text-sm font-bold text-gray-400 uppercase tracking-widest">Dosage</label>
                <div className="text-2xl font-semibold bg-brand-secondary p-3 rounded-2xl text-center border border-brand-primary/10">
                  {result.dosage}
                </div>
              </div>
              <div className="flex-1">
                <label className="text-sm font-bold text-gray-400 uppercase tracking-widest">Relation to Food</label>
                <div className="text-xl font-semibold p-3 rounded-2xl text-center border border-gray-200">
                  {result.foodRelation}
                </div>
              </div>
            </div>

            <div>
              <label className="text-sm font-bold text-gray-400 uppercase tracking-widest">Simple Instructions</label>
              <p className="text-2xl leading-relaxed text-gray-800 bg-yellow-50 p-4 rounded-2xl border border-yellow-200">
                "{result.simpleInstructions}"
              </p>
            </div>

            <div>
              <label className="text-sm font-bold text-gray-400 uppercase tracking-widest">Important Safety Warnings</label>
              <div className="space-y-3 mt-2">
                <p className="flex items-start gap-3 text-lg font-medium text-amber-800 bg-amber-50 p-3 rounded-xl border border-amber-100">
                  <AlertCircle className="w-6 h-6 flex-shrink-0" />
                  {result.safetyWarnings.ageRelated}
                </p>
                <p className="flex items-start gap-3 text-lg font-medium text-red-800 bg-red-50 p-3 rounded-xl border border-red-100">
                  <AlertCircle className="w-6 h-6 flex-shrink-0" />
                  {result.safetyWarnings.genderSpecific}
                </p>
              </div>
            </div>
          </div>
        </Card>

        <div className="space-y-4 mb-8">
          <Button onClick={saveMedicine} className="w-full h-16 rounded-2xl text-2xl font-bold bg-brand-primary hover:bg-brand-primary/90">
            <CheckCircle2 className="mr-3 w-8 h-8" /> Save & Set Reminders
          </Button>
          <Button variant="outline" onClick={() => setStep("choose")} className="w-full h-16 rounded-2xl text-xl font-semibold">
            Scan Again
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 p-6 flex flex-col justify-center gap-6">
      <div className="text-center mb-8">
        <h2 className="text-4xl font-serif text-brand-primary mb-2">Add Medicine</h2>
        <p className="text-xl text-gray-500">Pick any method to scan your medicine</p>
      </div>

      <div className="grid grid-cols-1 gap-4">
        <button 
          onClick={startLiveCamera}
          className="h-40 bg-white rounded-3xl shadow-md border-2 border-brand-primary/10 flex flex-col items-center justify-center gap-4 hover:border-brand-primary active:scale-95 transition-all text-brand-primary"
        >
          <div className="p-4 bg-brand-secondary rounded-full">
            <Camera size={40} />
          </div>
          <span className="text-2xl font-bold">Use Camera</span>
        </button>

        <button 
          onClick={() => galleryInputRef.current?.click()}
          className="h-40 bg-white rounded-3xl shadow-md border-2 border-brand-primary/10 flex flex-col items-center justify-center gap-4 hover:border-brand-primary active:scale-95 transition-all text-brand-primary"
        >
          <div className="p-4 bg-gray-100 rounded-full">
            <ImageIcon size={40} className="text-gray-600" />
          </div>
          <span className="text-2xl font-bold">Upload Gallery</span>
        </button>

        <button 
          onClick={() => setStep("input")}
          className="h-40 bg-white rounded-3xl shadow-md border-2 border-brand-primary/10 flex flex-col items-center justify-center gap-4 hover:border-brand-primary active:scale-95 transition-all text-brand-primary"
        >
          <div className="p-4 bg-orange-50 rounded-full">
            <FileText size={40} className="text-orange-600" />
          </div>
          <span className="text-2xl font-bold">Type Manual</span>
        </button>
      </div>

      <input 
        type="file" 
        ref={cameraInputRef} 
        className="hidden" 
        accept="image/*" 
        capture="environment"
        onChange={handleCapture}
      />

      <input 
        type="file" 
        ref={galleryInputRef} 
        className="hidden" 
        accept="image/*" 
        onChange={handleCapture}
      />

      {step === "input" && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-end sm:items-center justify-center p-4">
          <Card className="w-full max-w-lg rounded-t-[40px] sm:rounded-[40px] p-8 space-y-6 animate-in slide-in-from-bottom-20 duration-300">
            <h3 className="text-3xl font-serif text-brand-primary">Type Instructions</h3>
            <p className="text-lg text-gray-500">Example: "Tab Paracetamol 500mg BD after meals"</p>
            <textarea 
              className="w-full h-40 p-4 rounded-2xl border-2 border-gray-100 text-xl focus:border-brand-primary focus:outline-none"
              placeholder="Paste or type medicine name and usage here..."
              value={manualText}
              onChange={(e) => setManualText(e.target.value)}
            />
            <div className="flex gap-4">
              <Button variant="outline" onClick={() => setStep("choose")} className="flex-1 h-16 rounded-2xl text-xl">Cancel</Button>
              <Button onClick={handleManualSubmit} className="flex-1 h-16 rounded-2xl bg-brand-primary text-xl">Simplify with AI</Button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
