import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { Train, ArrowLeft } from "lucide-react";
import { login, sendOTP, verifyOTP } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import Footer from "@/components/Footer";

const Login = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const role = (searchParams.get("role") || "manager") as "manager" | "admin";
  const { toast } = useToast();

  const [step, setStep] = useState<"credentials" | "otp">("credentials");
  const [employeeCode, setEmployeeCode] = useState("");
  const [password, setPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const result = await login({ employeeCode, password, role });
      if (result.success) {
        await sendOTP(employeeCode);
        setStep("otp");
        toast({
          title: "OTP Sent",
          description: "Check console for demo OTP (in real app: check SMS/Email)",
        });
      } else {
        toast({
          title: "Login Failed",
          description: result.message || "Invalid credentials",
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "An error occurred during login",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const result = await verifyOTP({ employeeCode, otp, role });
      if (result.success && result.user) {
        localStorage.setItem("ratham_user", JSON.stringify(result.user));
        toast({
          title: "Login Successful",
          description: `Welcome, ${result.user.name}!`,
        });
        navigate(role === "manager" ? "/manager" : "/admin");
      } else {
        toast({
          title: "Verification Failed",
          description: "Invalid OTP",
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "An error occurred during verification",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <main className="flex flex-1 items-center justify-center p-4">
        <div className="w-full max-w-md">
          <Button
            variant="ghost"
            className="mb-6"
            onClick={() => navigate("/")}
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Home
          </Button>

          <Card className="overflow-hidden border-2">
            <div className="h-2 bg-gradient-to-r from-primary to-accent" />
            <div className="p-8">
              <div className="mb-6 flex justify-center">
                <div className="flex h-16 w-16 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-accent">
                  <Train className="h-10 w-10 text-primary-foreground" />
                </div>
              </div>

              <h2 className="mb-2 text-center text-2xl font-bold text-foreground capitalize">
                {role} Login
              </h2>
              <p className="mb-6 text-center text-sm text-muted-foreground">
                {step === "credentials"
                  ? "Enter your credentials to continue"
                  : "Enter the OTP sent to you"}
              </p>

              {step === "credentials" ? (
                <form onSubmit={handleLogin} className="space-y-4">
                  <div>
                    <Label htmlFor="employeeCode">Employee Code</Label>
                    <Input
                      id="employeeCode"
                      type="text"
                      placeholder="Enter employee code"
                      value={employeeCode}
                      onChange={(e) => setEmployeeCode(e.target.value)}
                      required
                    />
                    <p className="mt-1 text-xs text-muted-foreground">
                      Demo: {role === "manager" ? "MGR001" : "ADM001"}
                    </p>
                  </div>
                  <div>
                    <Label htmlFor="password">Password</Label>
                    <Input
                      id="password"
                      type="password"
                      placeholder="Enter password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                    />
                    <p className="mt-1 text-xs text-muted-foreground">
                      Demo: {role === "manager" ? "manager123" : "admin123"}
                    </p>
                  </div>
                  <Button type="submit" className="w-full" disabled={loading}>
                    {loading ? "Signing in..." : "Send OTP"}
                  </Button>
                </form>
              ) : (
                <form onSubmit={handleVerifyOTP} className="space-y-4">
                  <div>
                    <Label htmlFor="otp">One-Time Password</Label>
                    <Input
                      id="otp"
                      type="text"
                      placeholder="Enter 6-digit OTP"
                      value={otp}
                      onChange={(e) => setOtp(e.target.value)}
                      maxLength={6}
                      required
                    />
                    <p className="mt-1 text-xs text-muted-foreground">
                      Demo: Any 6-digit code (e.g., 123456)
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setStep("credentials")}
                      className="w-full"
                    >
                      Back
                    </Button>
                    <Button type="submit" className="w-full" disabled={loading}>
                      {loading ? "Verifying..." : "Verify OTP"}
                    </Button>
                  </div>
                </form>
              )}
            </div>
          </Card>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Login;
