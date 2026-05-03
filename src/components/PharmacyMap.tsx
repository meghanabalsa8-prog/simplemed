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
    <div className="h-full flex flex-col p-6 overflow-y-auto">
      <div className="mb-8">
        <h2 className="text-4xl font-serif text-brand-primary mb-2">Find Pharmacy</h2>
        <p className="text-xl text-gray-500">Locate medical stores within 5 km of your location.</p>
      </div>

      <Card className="flex-1 min-h-[300px] rounded-[3rem] bg-brand-secondary/50 border-none relative overflow-hidden flex flex-col items-center justify-center p-8 text-center border-4 border-dashed border-brand-primary/10">
        <div className="w-24 h-24 rounded-full bg-brand-primary/10 flex items-center justify-center mb-6">
          <MapPin size={48} className="text-brand-primary" />
        </div>
        
        {loading ? (
          <div className="space-y-4">
            <Loader2 className="w-12 h-12 text-brand-primary animate-spin mx-auto" />
            <p className="text-xl font-bold text-brand-primary">Finding your location...</p>
          </div>
        ) : error ? (
          <div className="space-y-4">
            <p className="text-xl text-red-500 font-medium">{error}</p>
            <Button onClick={findNearby} className="rounded-full bg-brand-primary">Try Again</Button>
          </div>
        ) : location ? (
          <div className="space-y-6">
            <h3 className="text-2xl font-bold text-brand-primary">Location Found!</h3>
            <p className="text-lg text-gray-600">We found pharmacies around your coordinates: <br/> {location.coords.latitude.toFixed(4)}, {location.coords.longitude.toFixed(4)}</p>
            <Button onClick={openInGoogleMaps} size="lg" className="h-16 rounded-2xl w-full text-xl font-bold bg-brand-primary flex gap-2">
              <Navigation /> Show on Google Maps
            </Button>
          </div>
        ) : (
          <div className="space-y-6 w-full max-w-sm">
            <Button onClick={findNearby} size="lg" className="h-20 rounded-2xl w-full text-2xl font-bold bg-brand-primary shadow-lg shadow-brand-primary/20">
              Find Stores Near Me
            </Button>
            <p className="text-gray-400 text-sm">We will use your location to find the best results.</p>
          </div>
        )}
      </Card>

      <div className="mt-8 space-y-4">
        <h3 className="text-xl font-bold px-2">Popular Nearby</h3>
        < PharmacyItem name="Apollo Pharmacy" distance="0.8 km" status="Open Now" />
        < PharmacyItem name="Wellness Forever" distance="1.2 km" status="Open 24/7" />
      </div>
    </div>
  );
}

function PharmacyItem({ name, distance, status }: any) {
  return (
    <Card className="p-4 rounded-3xl border-none shadow-sm flex items-center justify-between">
      <div className="flex items-center gap-4">
        <div className="w-12 h-12 rounded-xl bg-orange-50 flex items-center justify-center text-orange-500">
          <Search size={24} />
        </div>
        <div>
          <h4 className="font-bold text-lg">{name}</h4>
          <div className="flex gap-2 text-sm text-gray-400">
            <span>{distance}</span>
            <span>•</span>
            <span className="text-green-500 font-bold">{status}</span>
          </div>
        </div>
      </div>
      <div className="flex gap-1">
         <Button variant="ghost" size="icon" className="rounded-full text-brand-primary"><Phone size={20}/></Button>
         <Button variant="ghost" size="icon" className="rounded-full text-brand-primary"><Navigation size={20}/></Button>
      </div>
    </Card>
  );
}
