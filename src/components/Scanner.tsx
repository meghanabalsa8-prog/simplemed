import { useState, useRef, useEffect } from "react";
import { Camera, Image as ImageIcon, FileText, Loader2, CheckCircle2, AlertCircle, X, CameraOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { simplifyPrescription, StructuredMedicine, AppLanguage } from "@/lib/gemini";
import { Globe } from "lucide-react";

export default function Scanner({ onResult }: { onResult: () => void }) {
  const [step, setStep] = useState<"choose" | "input" | "loading" | "result" | "camera">("choose");
  const [selectedLanguage, setSelectedLanguage] = useState<AppLanguage>(() => {
    const saved = localStorage.getItem("selectedLanguage");
    return (saved as AppLanguage) || "English";
  });

  const handleLanguageChange = (lang: AppLanguage) => {
    setSelectedLanguage(lang);
    localStorage.setItem("selectedLanguage", lang);
  };
  const [loadingMsg, setLoadingMsg] = useState("Analyzing prescription...");
  const [manualText, setManualText] = useState("");
  const [result, setResult] = useState<StructuredMedicine | null>(null);
  const [customTimes, setCustomTimes] = useState({ morning: "08:00", afternoon: "13:00", night: "21:00" });

  const languages: { label: string; value: AppLanguage }[] = [
    { label: "English", value: "English" },
    { label: "ಕನ್ನಡ (Kannada)", value: "Kannada" },
    { label: "தமிழ் (Tamil)", value: "Tamil" },
    { label: "हिन्दी (Hindi)", value: "Hindi" },
    { label: "తెలుగు (Telugu)", value: "Telugu" },
    { label: "മലയാളം (Malayalam)", value: "Malayalam" },
  ];
  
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
    setLoadingMsg(`Analyzing in ${selectedLanguage}...`);
    try {
      const data = await simplifyPrescription({ mimeType, data: base64Data }, selectedLanguage);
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
    setLoadingMsg(`Simplifying in ${selectedLanguage}...`);
    const data = await simplifyPrescription(manualText, selectedLanguage);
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
    
    if (result.timing.morning) {
      reminders.push({ 
        id: crypto.randomUUID(), 
        medicineId: newMed.id, 
        medicineName: newMed.name, 
        time: customTimes.morning, 
        active: true, 
        dosage: newMed.dosage, 
        instructions: result.simpleInstructions 
      });
    }
    if (result.timing.afternoon) {
      reminders.push({ 
        id: crypto.randomUUID(), 
        medicineId: newMed.id, 
        medicineName: newMed.name, 
        time: customTimes.afternoon, 
        active: true, 
        dosage: newMed.dosage, 
        instructions: result.simpleInstructions 
      });
    }
    if (result.timing.night) {
      reminders.push({ 
        id: crypto.randomUUID(), 
        medicineId: newMed.id, 
        medicineName: newMed.name, 
        time: customTimes.night, 
        active: true, 
        dosage: newMed.dosage, 
        instructions: result.simpleInstructions 
      });
    }
    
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
            <Button variant="ghost" onClick={stopCamera} className="bg-white/10 backdrop-blur-md text-white rounded-xl p-2 h-12 w-12 hover:bg-white/20 border border-white/10">
              <X size={24} />
            </Button>
          </div>

          {!cameraLoading && (
            <div className="absolute bottom-10 left-0 w-full flex flex-col items-center gap-6 p-6">
              <div className="w-72 h-44 border-2 border-brand-primary/40 rounded-3xl pointer-events-none mb-4 relative overflow-hidden">
                <div className="absolute inset-0 bg-brand-primary/5"></div>
                <div className="absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 border-brand-primary rounded-tl-xl"></div>
                <div className="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-brand-primary rounded-tr-xl"></div>
                <div className="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-brand-primary rounded-bl-xl"></div>
                <div className="absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 border-brand-primary rounded-br-xl"></div>
                <div className="absolute top-1/2 left-0 w-full h-[2px] bg-brand-primary/30 animate-pulse"></div>
              </div>
              <button 
                onClick={capturePhoto}
                className="w-20 h-20 rounded-full border-4 border-white/20 flex items-center justify-center active:scale-95 transition-all group"
              >
                <div className="w-16 h-16 rounded-full bg-white shadow-[0_0_20px_white] group-hover:scale-105 transition-all" />
              </button>
              <p className="text-brand-primary font-mono text-[10px] uppercase tracking-[0.3em] font-black neon-glow">Scanning Prescription...</p>
            </div>
          )}
      </div>
    );
  }

  if (step === "loading") {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8 text-center bg-brand-background relative overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-brand-primary/10 blur-[100px] rounded-full"></div>
        <div className="relative z-10">
          <Loader2 className="w-16 h-16 text-brand-primary animate-spin mb-6 mx-auto neon-glow" />
          <h2 className="text-3xl font-bold text-white mb-4 tracking-tight">{loadingMsg}</h2>
          <p className="text-lg text-gray-500 font-medium">Please wait while our AI understands your prescription.</p>
        </div>
      </div>
    );
  }

  if (step === "result" && result) {
    return (
      <div className="flex-1 overflow-y-auto p-6 bg-brand-background ecg-pattern">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h2 className="text-3xl font-bold text-white leading-none">AI Result</h2>
            <p className="text-xs text-brand-primary/60 font-mono mt-1 uppercase tracking-widest">Medical Analysis Complete</p>
          </div>
          <Button variant="ghost" onClick={() => setStep("choose")} className="rounded-xl bg-white/5 h-12 w-12"><X /></Button>
        </div>

        <div className="glass-card p-6 mb-8 relative group">
          <div className="absolute top-0 right-0 w-32 h-32 bg-brand-primary/5 blur-3xl pointer-events-none"></div>
          
          <div className="space-y-8 relative z-10">
            <div>
              <label className="text-[10px] font-black text-brand-primary/60 uppercase tracking-[0.2em] block mb-2">Name of Medicine</label>
              <h3 className="text-4xl font-bold text-white tracking-tight leading-none group-hover:text-brand-primary transition-colors">{result.name}</h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-brand-accent/5 p-5 rounded-2xl border border-brand-accent/20 h-full">
                <label className="text-[9px] font-black text-brand-accent uppercase tracking-widest block mb-1.5 opacity-60">Indication</label>
                <p className="text-lg font-bold text-brand-highlight">{result.purpose}</p>
              </div>
              <div className="bg-brand-primary/5 p-5 rounded-2xl border border-brand-primary/20 h-full">
                <label className="text-[9px] font-black text-brand-primary uppercase tracking-widest block mb-1.5 opacity-60">Target Group</label>
                <p className="text-lg font-bold text-brand-primary">{result.preferredAgeGroup}</p>
              </div>
            </div>

            <div className="bg-white/5 p-6 rounded-3xl border border-white/10 backdrop-blur-md">
              <label className="text-[9px] font-black text-gray-500 uppercase tracking-widest block mb-2">Scientific Information</label>
              <p className="text-sm font-medium text-gray-300 whitespace-pre-line leading-relaxed">{result.basicInformation}</p>
            </div>
            
            <div className="flex gap-4">
              <div className="flex-1">
                <label className="text-[9px] font-black text-gray-500 uppercase tracking-widest block mb-2">Dosage</label>
                <div className="text-2xl font-black bg-brand-primary/10 p-5 rounded-2xl text-brand-primary text-center border border-brand-primary/20 neon-glow">
                  {result.dosage}
                </div>
              </div>
              <div className="flex-1">
                <label className="text-[9px] font-black text-gray-500 uppercase tracking-widest block mb-2">Food Relation</label>
                <div className="text-lg font-black p-5 bg-white/5 rounded-2xl text-center border border-white/10 text-white">
                  {result.foodRelation}
                </div>
              </div>
            </div>

            <div>
              <label className="text-[10px] font-black text-brand-primary/60 uppercase tracking-[0.2em] border-l-2 border-brand-primary pl-3 mb-3 block">Patient Instructions</label>
              <p className="text-xl leading-relaxed font-bold text-white bg-brand-primary/5 p-6 rounded-3xl border border-brand-primary/10 italic">
                "{result.simpleInstructions}"
              </p>
            </div>

            <div className="space-y-4">
              <label className="text-[10px] font-black text-red-400 uppercase tracking-[0.2em] border-l-2 border-red-500 pl-3 block">Safety Protocols</label>
              <div className="grid grid-cols-1 gap-3">
                <div className="flex items-start gap-4 text-sm font-bold text-amber-200 bg-amber-500/10 p-5 rounded-2xl border border-amber-500/20">
                  <AlertCircle className="w-5 h-5 text-amber-400 flex-shrink-0" />
                  <span><span className="text-amber-500/60 uppercase text-[9px] block">Age Warning</span> {result.safetyWarnings.ageRelated}</span>
                </div>
                <div className="flex items-start gap-4 text-sm font-bold text-red-200 bg-red-500/10 p-5 rounded-2xl border border-red-500/20">
                  <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0" />
                  <span><span className="text-red-400/60 uppercase text-[9px] block">General Warning</span> {result.safetyWarnings.genderSpecific}</span>
                </div>
              </div>
            </div>

            <div className="pt-6 border-t border-white/10">
              <label className="text-[10px] font-black text-brand-primary/60 uppercase tracking-[0.2em] block mb-5 text-center">Protocol Timings (Adjust if needed)</label>
              <div className="grid grid-cols-3 gap-4">
                {result.timing.morning && (
                  <div className="flex flex-col gap-2">
                    <span className="text-[9px] font-black text-center text-gray-500 uppercase tracking-widest">Morning</span>
                    <input 
                      type="time" 
                      value={customTimes.morning}
                      onChange={(e) => setCustomTimes({...customTimes, morning: e.target.value})}
                      className="p-3 rounded-xl bg-white/5 border border-white/10 text-brand-primary font-bold text-center focus:border-brand-primary outline-none transition-all"
                    />
                  </div>
                )}
                {result.timing.afternoon && (
                  <div className="flex flex-col gap-2">
                    <span className="text-[9px] font-black text-center text-gray-500 uppercase tracking-widest">Afternoon</span>
                    <input 
                      type="time" 
                      value={customTimes.afternoon}
                      onChange={(e) => setCustomTimes({...customTimes, afternoon: e.target.value})}
                      className="p-3 rounded-xl bg-white/5 border border-white/10 text-brand-primary font-bold text-center focus:border-brand-primary outline-none transition-all"
                    />
                  </div>
                )}
                {result.timing.night && (
                  <div className="flex flex-col gap-2">
                    <span className="text-[9px] font-black text-center text-gray-500 uppercase tracking-widest">Night</span>
                    <input 
                      type="time" 
                      value={customTimes.night}
                      onChange={(e) => setCustomTimes({...customTimes, night: e.target.value})}
                      className="p-3 rounded-xl bg-white/5 border border-white/10 text-brand-primary font-bold text-center focus:border-brand-primary outline-none transition-all"
                    />
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-4 mb-12">
          <Button onClick={saveMedicine} className="w-full h-20 rounded-3xl text-xl font-bold bg-gradient-to-r from-brand-primary to-brand-accent text-brand-background shadow-[0_10px_30px_rgba(45,212,191,0.3)] border-none hover:scale-[1.02] active:scale-[0.98] transition-all">
            <CheckCircle2 className="mr-3 w-7 h-7" /> Finalize & Commit
          </Button>
          <Button variant="ghost" onClick={() => setStep("choose")} className="w-full h-14 rounded-2xl text-gray-400 font-bold hover:bg-white/5">
            Retake Scan
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 p-6 flex flex-col justify-center gap-8 relative overflow-hidden bg-brand-background">
      <div className="absolute top-1/4 left-0 w-full h-1/2 bg-brand-primary/5 blur-[120px] pointer-events-none"></div>
      
      <div className="text-center relative z-10">
        <h2 className="text-4xl font-bold text-white mb-2 tracking-tight">Add Medicine</h2>
        <p className="text-lg text-gray-500 font-medium tracking-tight">AI-Enhanced Diagnostic Scanner</p>
      </div>

      <div className="glass-card p-5 relative z-10">
        <div className="flex items-center gap-3 text-brand-primary mb-4 px-1">
          <Globe size={20} className="neon-glow" />
          <span className="font-bold text-sm uppercase tracking-widest">Output Language</span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {languages.map((lang) => (
            <button
              key={lang.value}
              onClick={() => handleLanguageChange(lang.value)}
              className={`p-3 rounded-xl text-xs font-bold transition-all duration-300 ${
                selectedLanguage === lang.value 
                  ? "bg-brand-primary text-brand-background shadow-[0_0_15px_rgba(45,212,191,0.4)] scale-105" 
                  : "bg-white/5 text-gray-500 hover:bg-white/10 hover:text-gray-300"
              }`}
            >
              {lang.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 relative z-10">
        <button 
          onClick={startLiveCamera}
          className="h-36 glass-card flex flex-col items-center justify-center gap-4 hover:border-brand-primary/50 hover:bg-white/10 active:scale-[0.98] transition-all group"
        >
          <div className="p-4 bg-brand-primary/10 rounded-2xl border border-brand-primary/20 group-hover:neon-glow transition-all">
            <Camera size={36} className="text-brand-primary" />
          </div>
          <span className="text-xl font-bold text-white">Live AI Scan</span>
        </button>

        <div className="grid grid-cols-2 gap-5">
          <button 
            onClick={() => galleryInputRef.current?.click()}
            className="h-36 glass-card flex flex-col items-center justify-center gap-4 hover:border-brand-accent/50 hover:bg-white/10 active:scale-[0.98] transition-all group"
          >
            <div className="p-4 bg-brand-accent/10 rounded-2xl border border-brand-accent/20 group-hover:shadow-[0_0_15px_rgba(59,130,246,0.3)] transition-all">
              <ImageIcon size={32} className="text-brand-accent" />
            </div>
            <span className="text-lg font-bold text-white">Gallery</span>
          </button>

          <button 
            onClick={() => setStep("input")}
            className="h-36 glass-card flex flex-col items-center justify-center gap-4 hover:border-white/30 hover:bg-white/10 active:scale-[0.98] transition-all group"
          >
            <div className="p-4 bg-white/5 rounded-2xl border border-white/10 block transition-all">
              <FileText size={32} className="text-gray-300" />
            </div>
            <span className="text-lg font-bold text-white">Manual</span>
          </button>
        </div>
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
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-end sm:items-center justify-center p-4">
          <div className="w-full max-w-lg glass-card p-8 space-y-6 animate-in slide-in-from-bottom-20 duration-300 border-white/20">
            <h3 className="text-3xl font-bold text-white tracking-tight">Manual Input</h3>
            <p className="text-lg text-gray-500 font-medium">Input your prescription instructions for AI analysis.</p>
            <textarea 
              className="w-full h-40 p-5 rounded-2xl bg-white/5 border border-white/10 text-white text-xl focus:border-brand-primary focus:outline-none transition-all"
              placeholder="e.g. Paracetamol 500mg, twice a day..."
              value={manualText}
              onChange={(e) => setManualText(e.target.value)}
            />
            <div className="flex gap-4">
              <Button variant="ghost" onClick={() => setStep("choose")} className="flex-1 h-16 rounded-2xl text-xl text-gray-500 font-bold border border-white/5">Cancel</Button>
              <Button onClick={handleManualSubmit} className="flex-1 h-16 rounded-2xl bg-brand-primary text-brand-background text-xl font-bold shadow-lg shadow-brand-primary/20">Analyze</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
