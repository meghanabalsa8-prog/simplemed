import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Activity, Heart } from "lucide-react";

export default function Auth({ onLogin }: { onLogin: (user: { email: string }) => void }) {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (email && password.length >= 6) {
      onLogin({ email });
    }
  };

  return (
    <div className="glass-card w-full max-w-sm overflow-hidden p-2 border-white/5 relative group">
      <div className="absolute top-0 right-0 w-32 h-32 bg-brand-primary/10 blur-[60px] pointer-events-none group-hover:bg-brand-primary/20 transition-all"></div>
      <CardHeader className="text-center pt-10 pb-6 relative z-10">
        <div className="mx-auto w-20 h-20 rounded-3xl bg-brand-primary/10 flex items-center justify-center mb-6 border border-brand-primary/20 neon-glow transition-all">
          <Activity className="w-12 h-12 text-brand-primary" />
        </div>
        <CardTitle className="text-4xl font-bold text-white tracking-tight leading-none mb-2">Diagnostic Auth</CardTitle>
        <CardDescription className="text-xs text-brand-primary/60 font-mono uppercase tracking-[0.2em]">
          {isLogin ? "Neural Link Establishment" : "Protocol Registration"}
        </CardDescription>
      </CardHeader>
      <CardContent className="relative z-10">
        <form id="auth-form" onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="email" className="text-xs font-black text-gray-500 uppercase tracking-widest pl-1">Quantum Address</Label>
            <Input 
              id="email" 
              type="email" 
              placeholder="user@neural.ink" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="h-14 rounded-2xl bg-white/5 border-white/10 text-white text-lg focus-visible:ring-brand-primary/50 transition-all"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password" id="password-label" className="text-xs font-black text-gray-500 uppercase tracking-widest pl-1">Passkey Protocol</Label>
            <Input 
              id="password" 
              type="password" 
              placeholder="••••••••" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
              className="h-14 rounded-2xl bg-white/5 border-white/10 text-white text-lg focus-visible:ring-brand-primary/50 transition-all"
            />
          </div>
          <Button 
            id="submit-auth"
            type="submit" 
            className="w-full h-16 rounded-2xl text-xl font-bold bg-brand-primary text-brand-background shadow-[0_10px_30px_rgba(45,212,191,0.2)] border-none hover:scale-[1.02] active:scale-[0.98] transition-all"
          >
            {isLogin ? "Terminate Wait" : "Initialize Link"}
          </Button>
        </form>
      </CardContent>
      <CardFooter className="flex flex-col gap-6 pb-10 relative z-10">
        <div className="text-gray-500 text-sm font-medium">
          {isLogin ? "New user recognized?" : "Already within grid?"}{" "}
          <button 
            id="toggle-auth"
            onClick={() => setIsLogin(!isLogin)} 
            className="text-brand-primary font-bold hover:underline transition-all"
          >
            {isLogin ? "REGISTER" : "LOGIN"}
          </button>
        </div>
        <div className="flex items-center gap-3 bg-brand-primary/10 px-4 py-2 rounded-full border border-brand-primary/20">
          <Heart className="w-3.5 h-3.5 text-brand-primary neon-glow" /> 
          <span className="text-[10px] font-black text-brand-primary/60 uppercase tracking-[0.2em] font-mono">End-to-End Encryption Mode</span>
        </div>
      </CardFooter>
    </div>

  );
}
