import { useState, FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Eye, EyeOff, Loader2 } from "lucide-react";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      await login(email, password);
      navigate("/");
    } catch (error) {
      // Error already handled in AuthContext
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row">
      {/* Left Side - Login Form */}
      <div className="w-full bg-white flex items-center justify-center p-6 sm:p-8 lg:w-[30%]">
        <div className="w-full max-w-md">
          <div className="flex items-center justify-center mb-8 p-6 border-2 border-border rounded-2xl">
            <img src="/logo.png" alt="Logo" className="h-16 w-auto invert" />
          </div>

          <Card className="border-2 shadow-lg">
            <CardHeader className="space-y-1">
              <CardTitle className="text-2xl font-bold">Welcome back</CardTitle>
              <CardDescription>Enter your credentials to access your account</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder=""
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    disabled={isSubmitting}
                    className="text-[15px]"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="password">Password</Label>
                  <div className="relative">
                    <Input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      placeholder=""
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      disabled={isSubmitting}
                      className="text-[15px] pr-10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      aria-pressed={showPassword}
                      disabled={isSubmitting}
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>
                <Button type="submit" className="w-full" disabled={isSubmitting}>
                  {isSubmitting ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Signing in...
                    </>
                  ) : (
                    "Sign in"
                  )}
                </Button>
              </form>

              <div className="mt-6 space-y-3 pt-6 border-t">
                <p className="text-sm text-muted-foreground text-center">Agent User Accounts:</p>
                <div className="space-y-2 text-xs">
                  <div className="flex justify-between items-center bg-secondary/50 px-3 py-2 rounded">
                    <span className="font-medium">Agent:</span>
                    <code className="text-muted-foreground">kingiqc0@gmail.com</code>
                  </div>
                  
                  
                  <p className="text-center text-muted-foreground pt-2">Password: password123</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Right Side - Hero Image */}
      <div
        className="hidden lg:block lg:w-[70%] bg-cover bg-center bg-no-repeat relative"
        style={{ backgroundImage: "url('/insurance.jpg')" }}
      >
        <div className="absolute inset-0 bg-[#7F7F7F]/40 flex pt-10 px-12 flex flex-col">
          <h1 className="text-[22px] font-[500] text-white tracking-tight">
            Secure Your Life
          </h1>
           <p className="text-[16px] font-[500] text-white tracking-tight">
            Insure Your Future with Confidence
          </p>
        </div>
      </div>
    </div>
  );
}
