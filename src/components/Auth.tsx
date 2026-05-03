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
    <Card className="w-full max-w-sm border-none shadow-xl rounded-3xl overflow-hidden p-2">
      <CardHeader className="text-center pt-8">
        <div className="mx-auto w-16 h-16 rounded-2xl bg-brand-primary flex items-center justify-center mb-4">
          <Activity className="w-10 h-10 text-white" />
        </div>
        <CardTitle className="text-4xl font-serif text-brand-primary">Simple Med</CardTitle>
        <CardDescription className="text-lg">
          {isLogin ? "Welcome back!" : "Join us to simplify your health"}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form id="auth-form" onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="email" className="text-lg font-medium">Email Address</Label>
            <Input 
              id="email" 
              type="email" 
              placeholder="name@example.com" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="h-14 rounded-xl border-gray-200 text-lg"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password" id="password-label" className="text-lg font-medium">Password</Label>
            <Input 
              id="password" 
              type="password" 
              placeholder="••••••••" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
              className="h-14 rounded-xl border-gray-200 text-lg"
            />
          </div>
          <Button 
            id="submit-auth"
            type="submit" 
            className="w-full h-14 rounded-xl text-xl font-bold bg-brand-primary hover:bg-brand-primary/90"
          >
            {isLogin ? "Log In" : "Sign Up"}
          </Button>
        </form>
      </CardContent>
      <CardFooter className="flex flex-col gap-4 pb-8">
        <div className="text-gray-500 text-lg">
          {isLogin ? "Don't have an account?" : "Already have an account?"}{" "}
          <button 
            id="toggle-auth"
            onClick={() => setIsLogin(!isLogin)} 
            className="text-brand-primary font-bold underline"
          >
            {isLogin ? "Sign Up" : "Log In"}
          </button>
        </div>
        <p className="text-sm text-gray-400 flex items-center gap-1">
          <Heart className="w-3 h-3 text-red-400" /> Secure and Private
        </p>
      </CardFooter>
    </Card>
  );
}
