import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Train, UserCog, Shield } from "lucide-react";
import Footer from "@/components/Footer";

const Index = () => {
  const navigate = useNavigate();

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <main className="flex-1">
        <div className="container mx-auto px-4 py-16">
          {/* Hero Section */}
          <div className="mb-16 text-center">
            <div className="mb-6 flex justify-center">
              <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-accent shadow-lg">
                <Train className="h-12 w-12 text-primary-foreground" />
              </div>
            </div>
            <h1 className="mb-4 text-5xl font-bold tracking-tight text-foreground">
              RATHAM
            </h1>
            <p className="mb-2 text-xl text-foreground/80">
              Reinforced Adaptive THinking Algorithm for Metro
            </p>
            <p className="text-muted-foreground">
              AI-Driven Train Induction Planning & Scheduling for Kochi Metro Rail Limited (KMRL)
            </p>
          </div>

          {/* Login Options */}
          <div className="mx-auto max-w-4xl">
            <h2 className="mb-8 text-center text-2xl font-semibold text-foreground">
              Select Your Role
            </h2>
            <div className="grid gap-6 md:grid-cols-2">
              {/* Manager Card */}
              <Card className="overflow-hidden border-2 transition-all hover:shadow-lg">
                <div className="h-2 bg-gradient-to-r from-primary to-accent" />
                <div className="p-8">
                  <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-xl bg-primary/10">
                    <UserCog className="h-8 w-8 text-primary" />
                  </div>
                  <h3 className="mb-2 text-2xl font-bold text-foreground">Manager</h3>
                  <p className="mb-6 text-muted-foreground">
                    Manage staff attendance and update next day availability for optimal scheduling.
                  </p>
                  <Button
                    size="lg"
                    variant="outline"
                    className="w-full border-primary text-primary hover:bg-primary hover:text-primary-foreground"
                    onClick={() => navigate("/login?role=manager")}
                  >
                    Sign in as Manager
                  </Button>
                </div>
              </Card>

              {/* Admin Card */}
              <Card className="overflow-hidden border-2 transition-all hover:shadow-lg">
                <div className="h-2 bg-gradient-to-r to-primary from-accent" />
                <div className="p-8">
                  <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-xl bg-accent/10">
                    <Shield className="h-8 w-8 text-accent" />
                  </div>
                  <h3 className="mb-2 text-2xl font-bold text-foreground">Admin</h3>
                  <p className="mb-6 text-muted-foreground">
                    Monitor train fleet status, review RL recommendations, and make final decisions.
                  </p>
                  <Button
                    size="lg"
                    variant="outline"
                    className="w-full border-accent text-accent hover:bg-accent hover:text-accent-foreground"
                    onClick={() => navigate("/login?role=admin")}
                  >
                    Sign in as Admin
                  </Button>
                </div>
              </Card>
            </div>
          </div>

          {/* Features Section */}
          <div className="mt-16">
            <div className="mx-auto max-w-5xl">
              <h2 className="mb-8 text-center text-2xl font-semibold text-foreground">
                System Features
              </h2>
              <div className="grid gap-6 md:grid-cols-3">
                <Card className="p-6">
                  <div className="mb-3 text-primary">
                    <UserCog className="h-10 w-10" />
                  </div>
                  <h3 className="mb-2 font-semibold text-foreground">Staff Management</h3>
                  <p className="text-sm text-muted-foreground">
                    Track attendance history and manage availability for optimal workforce planning.
                  </p>
                </Card>
                <Card className="p-6">
                  <div className="mb-3 text-accent">
                    <Train className="h-10 w-10" />
                  </div>
                  <h3 className="mb-2 font-semibold text-foreground">Fleet Monitoring</h3>
                  <p className="text-sm text-muted-foreground">
                    Real-time tracking of train metrics, maintenance status, and operational readiness.
                  </p>
                </Card>
                <Card className="p-6">
                  <div className="mb-3 text-primary">
                    <Shield className="h-10 w-10" />
                  </div>
                  <h3 className="mb-2 font-semibold text-foreground">AI Recommendations</h3>
                  <p className="text-sm text-muted-foreground">
                    Advanced RL algorithms provide intelligent maintenance and scheduling decisions.
                  </p>
                </Card>
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Index;
