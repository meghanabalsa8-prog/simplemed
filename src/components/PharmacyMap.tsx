import { useState, useEffect } from "react";
import { MapPin, Navigation, Search, Loader2, ExternalLink, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

export default function PharmacyMap() {
  const [loading, setLoading] = useState(false);
  const [location, setLocation] = useState<GeolocationPosition | null>(null);
  const [error, setError] = useState<string | null>(null);

  const findNearby = () => {
    setLoading(true);
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLocation(position);
          setLoading(false);
        },
        (err) => {
          setError("Location permission denied. Please allow location to find nearby pharmacies.");
          setLoading(false);
        }
      );
    } else {
      setError("Geolocation is not supported by your browser.");
      setLoading(false);
    }
  };

  const openInGoogleMaps = () => {
    let url = "https://www.google.com/maps/search/pharmacys+near+me";
    if (location) {
      url = `https://www.google.com/maps/search/pharmacys/@${location.coords.latitude},${location.coords.longitude},15z`;
    }
    window.open(url, "_blank");
  };

  return (
    <div className="h-full flex flex-col p-6 overflow-y-auto bg-brand-background relative">
      <div className="absolute top-0 right-0 w-64 h-64 bg-brand-primary/5 blur-[100px] pointer-events-none"></div>
      
      <div className="mb-10 relative z-10">
        <h2 className="text-4xl font-bold text-white tracking-tight leading-none mb-2">Find Pharmacy</h2>
        <p className="text-xs text-brand-primary/60 font-mono uppercase tracking-[0.2em]">Geospatial Diagnostic Search</p>
      </div>

      <div className="glass-card flex-1 min-h-[350px] relative overflow-hidden flex flex-col items-center justify-center p-8 text-center mb-10 group">
        <div className="absolute inset-0 ecg-pattern opacity-10"></div>
        
        <div className="w-24 h-24 rounded-full bg-brand-primary/10 flex items-center justify-center mb-8 border border-brand-primary/20 neon-glow transition-all group-hover:scale-110">
          <MapPin size={48} className="text-brand-primary" />
        </div>
        
        {loading ? (
          <div className="space-y-6 relative z-10">
            <Loader2 className="w-14 h-14 text-brand-primary animate-spin mx-auto neon-glow" />
            <p className="text-2xl font-bold text-white tracking-tight">Syncing Satellites...</p>
            <p className="text-sm text-gray-500 font-medium">Triangulating your position for precision data.</p>
          </div>
        ) : error ? (
          <div className="space-y-6 relative z-10">
            <p className="text-xl text-red-400 font-bold bg-red-500/10 p-5 rounded-2xl border border-red-500/20">{error}</p>
            <Button onClick={findNearby} className="h-14 rounded-2xl px-10 bg-brand-primary text-brand-background text-lg font-bold">Try Again</Button>
          </div>
        ) : location ? (
          <div className="space-y-8 relative z-10 w-full max-w-sm">
            <div>
              <h3 className="text-3xl font-bold text-white tracking-tight mb-2">Telemetry Locked</h3>
              <p className="text-sm text-gray-500 font-mono">
                LAT: {location.coords.latitude.toFixed(6)} <br/>
                LON: {location.coords.longitude.toFixed(6)}
              </p>
            </div>
            <Button onClick={openInGoogleMaps} size="lg" className="h-20 rounded-3xl w-full text-xl font-bold bg-gradient-to-r from-brand-primary to-brand-accent text-brand-background shadow-[0_10px_30px_rgba(45,212,191,0.3)] flex gap-3 border-none hover:scale-105 active:scale-95 transition-all">
              <Navigation className="w-6 h-6" /> Open Map Interface
            </Button>
          </div>
        ) : (
          <div className="space-y-8 w-full max-w-sm relative z-10">
            <Button onClick={findNearby} size="lg" className="h-20 rounded-3xl w-full text-2xl font-bold bg-brand-primary text-brand-background shadow-[0_10px_30px_rgba(45,212,191,0.2)] border-none hover:scale-105 active:scale-95 transition-all">
              Scan Nearby Stores
            </Button>
            <p className="text-gray-500 text-sm font-medium">Encrypted location access required for diagnostic search.</p>
          </div>
        )}
      </div>

      <div className="mt-4 space-y-6 pb-12">
        <div className="flex items-center gap-3 px-1">
          <div className="w-1.5 h-6 bg-brand-primary rounded-full"></div>
          <h3 className="text-xl font-bold text-white tracking-tight">Protocol Priority Nearby</h3>
        </div>
        < PharmacyItem name="Apollo Specialist" distance="0.8 KM" status="Online NOW" />
        < PharmacyItem name="Wellness Digital" distance="1.2 KM" status="24/7 ACTIVE" />
      </div>
    </div>
  );
}

function PharmacyItem({ name, distance, status }: any) {
  return (
    <div className="glass-card p-5 flex items-center justify-between hover:bg-white/5 transition-all border border-white/5 group">
      <div className="flex items-center gap-5">
        <div className="w-14 h-14 rounded-2xl bg-brand-accent/10 flex items-center justify-center text-brand-accent border border-brand-accent/20 group-hover:neon-glow transition-all">
          <Search size={28} />
        </div>
        <div>
          <h4 className="font-bold text-xl text-white tracking-tight">{name}</h4>
          <div className="flex gap-3 text-xs font-mono mt-1">
            <span className="text-gray-500 uppercase tracking-widest">{distance}</span>
            <span className="text-brand-primary opacity-50">•</span>
            <span className="text-brand-primary font-black uppercase tracking-widest">{status}</span>
          </div>
        </div>
      </div>
      <div className="flex gap-2">
         <Button variant="ghost" size="icon" className="h-12 w-12 rounded-xl bg-white/5 text-brand-primary hover:bg-white/10"><Phone size={22}/></Button>
         <Button variant="ghost" size="icon" className="h-12 w-12 rounded-xl bg-white/5 text-brand-primary hover:bg-white/10"><Navigation size={22}/></Button>
      </div>
    </div>
  );
}
