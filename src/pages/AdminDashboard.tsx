import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RefreshCw, Wrench, Clock, CheckCircle, AlertCircle, GripVertical } from "lucide-react";
import { getTrainData, getRLRanking, submitAdminDecision } from "@/lib/api";
import { Train, RLRanking } from "@/lib/mockData";
import { useToast } from "@/hooks/use-toast";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const jobCardStatusLabels = ["No Work", "Low", "Medium", "Critical"];
const jobCardStatusColors = ["success", "warning", "warning", "destructive"] as const;

const AdminDashboard = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [user, setUser] = useState<any>(null);
  const [trainData, setTrainData] = useState<Train[]>([]);
  const [rlRanking, setRlRanking] = useState<RLRanking | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitted, setSubmitted] = useState(false);
  const [daysGiven, setdaysGiven] = useState(false);
  const [overrideMode, setOverrideMode] = useState(false);
  const [finalDecision, setFinalDecision] = useState<RLRanking | null>(null);
  const [trainsNeeded, setTrainsNeeded] = useState<number>(20);
  const [trainsHistory, setTrainsHistory] = useState<Array<{ date: string; count: number }>>([
    { date: "2025-01-09", count: 22 },
    { date: "2025-01-10", count: 21 },
    { date: "2025-01-11", count: 20 },
  ]);
  const [draggedItem, setDraggedItem] = useState<{ trainId: string; reason: string; fromCategory: string } | null>(null);

  useEffect(() => {
    const storedUser = localStorage.getItem("ratham_user");
    if (!storedUser) {
      navigate("/login?role=admin");
      return;
    }
    const userData = JSON.parse(storedUser);
    if (userData.role !== "admin") {
      navigate("/");
      return;
    }
    setUser(userData);
    loadData();
  }, [navigate]);

  const loadData = async () => {
    try {
      const [trains, ranking] = await Promise.all([getTrainData(), getRLRanking()]);
      setTrainData(trains);
      setRlRanking(ranking);
      setFinalDecision(JSON.parse(JSON.stringify(ranking)));
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to load data",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateTrainsNeeded = () => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const dateStr = tomorrow.toISOString().split("T")[0];
    
    setTrainsHistory([...trainsHistory, { date: dateStr, count: trainsNeeded }]);
    
    toast({
      title: "Updated",
      description: `Trains needed for tomorrow set to ${trainsNeeded}`,
    });
    setdaysGiven(true);
    
    // This would be sent to the RL model backend
    console.log("Sending trains needed to RL model:", { date: dateStr, count: trainsNeeded });
  };

  const handleDragStart = (item: { trainId: string; reason: string }, category: string) => {
    setDraggedItem({ ...item, fromCategory: category });
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (idx: number, targetCategory: "maintenance" | "standby" | "service") => {
    if (!draggedItem || !finalDecision) return;

    const newDecision = { ...finalDecision };
    const fromCat = draggedItem.fromCategory as "maintenance" | "standby" | "service";
    
    // Remove from source
    newDecision[fromCat] = newDecision[fromCat].filter(
      (item) => item.trainId !== draggedItem.trainId
    );
    
    // Add to target
    newDecision[targetCategory].splice(idx,0,{ trainId: draggedItem.trainId, reason: draggedItem.reason })

    setFinalDecision(newDecision);
    setDraggedItem(null);
  };

  const handleSubmitDecision = async () => {
    if (!rlRanking || !finalDecision) return;

    try {
      await submitAdminDecision({
        rlRanking,
        finalDecision,
        timestamp: new Date().toISOString(),
      });
      toast({
        title: "Success",
        description: "Final decision submitted successfully",
      });
      setSubmitted(true);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to submit decision",
        variant: "destructive",
      });
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <RefreshCw className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Navbar user={user} />
      <main className="flex-1 p-6">
        <div className="container mx-auto">
          <div className="mb-6">
            <h1 className="text-3xl font-bold text-foreground">Admin Dashboard</h1>
            <p className="text-muted-foreground">Train Fleet Status & Recommendations</p>
          </div>

          {/* Train Fleet Table */}
          <Card className="mb-6 overflow-hidden">
            <div className="border-b bg-muted/50 px-4 py-3">
              <h2 className="text-lg font-semibold text-foreground">All Trains Status</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-muted/30">
                  <tr>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-foreground">
                      Train ID
                    </th>
                    <th className="px-4 py-3 text-right text-sm font-semibold text-foreground">
                      Distance Run (km)
                    </th>
                    <th className="px-4 py-3 text-right text-sm font-semibold text-foreground">
                      Branding Exposure (hrs)
                    </th>
                    <th className="px-4 py-3 text-right text-sm font-semibold text-foreground">
                      Hours Left
                    </th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-foreground">
                      Job Card Status
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {trainData.map((train) => (
                    <tr key={train.id} className="hover:bg-muted/30">
                      <td className="px-4 py-3 text-sm font-medium text-foreground">
                        {train.id}
                      </td>
                      <td className="px-4 py-3 text-right text-sm text-foreground">
                        {train.distanceRun.toLocaleString()}
                      </td>
                      <td className="px-4 py-3 text-right text-sm text-foreground">
                        {train.brandingExposure.toLocaleString()}
                      </td>
                      <td className="px-4 py-3 text-right text-sm text-foreground">
                        {train.hoursLeft}
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant={jobCardStatusColors[train.jobCardStatus]}>
                          {jobCardStatusLabels[train.jobCardStatus]}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          {/* Trains Needed Section */}
          <Card className="mb-6 p-6">
            <h2 className="mb-4 text-xl font-semibold text-foreground">Trains Required for Service</h2>
            <div className="grid gap-6 md:grid-cols-2">
              <div>
                <Label htmlFor="trainsNeeded" className="mb-2 block">
                  Number of Trains Needed for Tomorrow
                </Label>
                <div className="flex gap-2">
                  <Input
                    id="trainsNeeded"
                    type="number"
                    min="1"
                    max="25"
                    value={trainsNeeded}
                    onChange={(e) => setTrainsNeeded(parseInt(e.target.value) || 0)}
                    className="w-32"
                  />
                  <Button onClick={handleUpdateTrainsNeeded} disabled={daysGiven}>Update</Button>
                </div>
              </div>
              <div>
                <h3 className="mb-2 text-sm font-medium text-foreground">Previous Days</h3>
                <div className="space-y-2">
                  {trainsHistory.map((record, idx) => (
                    <div
                      key={idx}
                      className="flex justify-between rounded border bg-muted/30 px-3 py-2 text-sm"
                    >
                      <span className="text-muted-foreground">{record.date}</span>
                      <span className="font-medium text-foreground">{record.count} trains</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </Card>

          {/* RL Ranking Section */}
          {daysGiven && rlRanking && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold text-foreground">
                {submitted? "Final Decision:" : overrideMode ? " Manual Override " : "RL Model Recommendations"}
              </h2>
              {!overrideMode && !submitted && (<div className="grid gap-6 md:grid-cols-3">
                {/* Service */}
                <Card className="overflow-hidden">
                  <div className="border-b border-green-500/20 bg-green-500/5 px-4 py-3">
                    <div className="flex items-center gap-2">
                      <CheckCircle className="h-5 w-5 text-green-500" />
                      <h3 className="font-semibold text-green-500">Morning Service</h3>
                    </div>
                  </div>
                  <div className="max-h-[400px] overflow-y-auto p-4">
                    <div className="space-y-3">
                      {rlRanking.service.map((item, idx) => (
                        <div key={idx} className="rounded-lg border bg-card p-3">
                          <div className="mb-1 flex items-center gap-2">
                            <Badge variant="outline" className="border-green-500 text-green-500">
                              {item.trainId}
                            </Badge>
                          </div>
                          <p className="text-xs text-muted-foreground">{item.reason}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </Card>
                {/* Standby */}
                <Card className="overflow-hidden">
                  <div className="border-b border-yellow-500/20 bg-yellow-500/5 px-4 py-3">
                    <div className="flex items-center gap-2">
                      <Clock className="h-5 w-5 text-yellow-500" />
                      <h3 className="font-semibold text-yellow-500">Standby</h3>
                    </div>
                  </div>
                  <div className="p-4">
                    <div className="space-y-3">
                      {rlRanking.standby.map((item, idx) => (
                        <div key={idx} className="rounded-lg border bg-card p-3">
                          <div className="mb-1 flex items-center gap-2">
                            <Badge variant="outline" className="border-yellow-500 text-yellow-500">
                              {item.trainId}
                            </Badge>
                          </div>
                          <p className="text-xs text-muted-foreground">{item.reason}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </Card>

                {/* Maintenance */}
                <Card className="overflow-hidden">
                  <div className="border-b border-destructive/20 bg-destructive/5 px-4 py-3">
                    <div className="flex items-center gap-2">
                      <Wrench className="h-5 w-5 text-destructive" />
                      <h3 className="font-semibold text-destructive">Maintenance Tonight</h3>
                    </div>
                  </div>
                  <div className="p-4">
                    <div className="space-y-3">
                      {rlRanking.maintenance.map((item, idx) => (
                        <div key={idx} className="rounded-lg border bg-card p-3">
                          <div className="mb-1 flex items-center gap-2">
                            <Badge variant="destructive">{item.trainId}</Badge>
                          </div>
                          <p className="text-xs text-muted-foreground">{item.reason}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </Card>
              </div>)}
              
              {!overrideMode && submitted && (<div className="grid gap-6 md:grid-cols-3">
                {/* Service */}
                <Card className="overflow-hidden">
                  <div className="border-b border-green-500/20 bg-green-500/5 px-4 py-3">
                    <div className="flex items-center gap-2">
                      <CheckCircle className="h-5 w-5 text-green-500" />
                      <h3 className="font-semibold text-green-500">Morning Service</h3>
                    </div>
                  </div>
                  <div className="max-h-[400px] overflow-y-auto p-4">
                    <div className="space-y-3">
                      {finalDecision.service.map((item, idx) => (
                        <div key={idx} className="rounded-lg border bg-card p-3">
                          <div className="mb-1 flex items-center gap-2">
                            <Badge variant="outline" className="border-green-500 text-green-500">
                              {item.trainId}
                            </Badge>
                          </div>
                          <p className="text-xs text-muted-foreground">{item.reason}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </Card>
                {/* Standby */}
                <Card className="overflow-hidden">
                  <div className="border-b border-yellow-500/20 bg-yellow-500/5 px-4 py-3">
                    <div className="flex items-center gap-2">
                      <Clock className="h-5 w-5 text-yellow-500" />
                      <h3 className="font-semibold text-yellow-500">Standby</h3>
                    </div>
                  </div>
                  <div className="p-4">
                    <div className="space-y-3">
                      {finalDecision.standby.map((item, idx) => (
                        <div key={idx} className="rounded-lg border bg-card p-3">
                          <div className="mb-1 flex items-center gap-2">
                            <Badge variant="outline" className="border-yellow-500 text-yellow-500">
                              {item.trainId}
                            </Badge>
                          </div>
                          <p className="text-xs text-muted-foreground">{item.reason}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </Card>

                {/* Maintenance */}
                <Card className="overflow-hidden">
                  <div className="border-b border-destructive/20 bg-destructive/5 px-4 py-3">
                    <div className="flex items-center gap-2">
                      <Wrench className="h-5 w-5 text-destructive" />
                      <h3 className="font-semibold text-destructive">Maintenance Tonight</h3>
                    </div>
                  </div>
                  <div className="p-4">
                    <div className="space-y-3">
                      {finalDecision.maintenance.map((item, idx) => (
                        <div key={idx} className="rounded-lg border bg-card p-3">
                          <div className="mb-1 flex items-center gap-2">
                            <Badge variant="destructive">{item.trainId}</Badge>
                          </div>
                          <p className="text-xs text-muted-foreground">{item.reason}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </Card>
              </div>)}
              

              {/* Override Panel - Side by Side Comparison */}
              {overrideMode && finalDecision && (
                <Card className="p-6">
                  <h3 className="mb-4 text-xl font-semibold text-foreground">
                    {!submitted && "Manual Override - Drag & Drop to Adjust"}
                  </h3>
                  <div className="grid gap-6 lg:grid-cols-2">
                    {/* Original RL Output */}
                    <div className="rounded-lg border-2 border-muted p-4">
                      <h4 className="mb-4 text-center text-lg font-medium text-muted-foreground">
                        Original RL Output
                      </h4>
                      <div className="space-y-4">

                        {/* Original Service */}
                        <div className="rounded-lg border border-green-500/20 bg-green-500/5 p-3">
                          <div className="mb-2 flex items-center gap-2">
                            <CheckCircle className="h-4 w-4 text-green-500" />
                            <h5 className="font-semibold text-green-500">Morning Service</h5>
                          </div>
                          <div className="max-h-[300px] space-y-2 overflow-y-auto">
                            {rlRanking.service.map((item, idx) => (
                              <div
                                key={idx}
                                className="rounded border bg-card p-2"
                              >
                                <Badge variant="outline" className="mb-1 border-green-500 text-green-500">
                                  {item.trainId}
                                </Badge>
                                <p className="text-xs text-muted-foreground">{item.reason}</p>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Original Standby */}
                        <div className="rounded-lg border border-yellow-500/20 bg-yellow-500/5 p-3">
                          <div className="mb-2 flex items-center gap-2">
                            <Clock className="h-4 w-4 text-yellow-500" />
                            <h5 className="font-semibold text-yellow-500">Standby</h5>
                          </div>
                          <div className="space-y-2">
                            {rlRanking.standby.map((item, idx) => (
                              <div
                                key={idx}
                                className="rounded border bg-card p-2"
                              >
                                <Badge variant="outline" className="mb-1 border-yellow-500 text-yellow-500">
                                  {item.trainId}
                                </Badge>
                                <p className="text-xs text-muted-foreground">{item.reason}</p>
                              </div>
                            ))}
                          </div>
                        </div>

                        
                        {/* Original Maintenance */}
                        <div className="rounded-lg border border-destructive/20 bg-destructive/5 p-3">
                          <div className="mb-2 flex items-center gap-2">
                            <Wrench className="h-4 w-4 text-destructive" />
                            <h5 className="font-semibold text-destructive">Maintenance</h5>
                          </div>
                          <div className="space-y-2">
                            {rlRanking.maintenance.map((item, idx) => (
                              <div
                                key={idx}
                                className="rounded border bg-card p-2"
                              >
                                <Badge variant="destructive" className="mb-1">
                                  {item.trainId}
                                </Badge>
                                <p className="text-xs text-muted-foreground">{item.reason}</p>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Editable Final Decision */}
                    <div className="rounded-lg border-2 border-primary p-4">
                      <h4 className="mb-4 text-center text-lg font-medium text-foreground">
                        Your Override Decision
                      </h4>
                      <div className="space-y-4">
                        
                        {/* Editable Service */}
                        <div
                          className="rounded-lg border border-green-500/20 bg-green-500/5 p-3"
                          onDragOver={handleDragOver}
                        >
                          <div className="mb-2 flex items-center gap-2">
                            <CheckCircle className="h-4 w-4 text-green-500" />
                            <h5 className="font-semibold text-green-500">Morning Service</h5>
                          </div>
                          <div className="max-h-[300px] space-y-2 overflow-y-auto">
                            {finalDecision.service.map((item, idx) => (
                              <div
                                key={idx}
                                draggable={!submitted}
                                onDragStart={() => handleDragStart(item, "service")}
                                onDrop={() => handleDrop(idx.valueOf(),"service")}
                                className="flex cursor-move items-start gap-2 rounded border bg-card p-2 hover:shadow-md"
                              >
                                <GripVertical className="h-4 w-4 text-muted-foreground" />
                                <div className="flex-1">
                                  <Badge variant="outline" className="mb-1 border-green-500 text-green-500">
                                    {item.trainId}
                                  </Badge>
                                  <p className="text-xs text-muted-foreground">{item.reason}</p>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Editable Standby */}
                        <div
                          className="rounded-lg border border-yellow-500/20 bg-yellow-500/5 p-3"
                          onDragOver={handleDragOver}
                        >
                          <div className="mb-2 flex items-center gap-2">
                            <Clock className="h-4 w-4 text-yellow-500" />
                            <h5 className="font-semibold text-yellow-500">Standby</h5>
                          </div>
                          <div className="space-y-2">
                            {finalDecision.standby.map((item, idx) => (
                              <div
                                key={idx}
                                draggable={!submitted}
                                onDragStart={() => handleDragStart(item, "standby")}
                                onDrop={() => handleDrop(idx.valueOf(),"standby")}
                                className="flex cursor-move items-start gap-2 rounded border bg-card p-2 hover:shadow-md"
                              >
                                <GripVertical className="h-4 w-4 text-muted-foreground" />
                                <div className="flex-1">
                                  <Badge variant="outline" className="mb-1 border-yellow-500 text-yellow-500">
                                    {item.trainId}
                                  </Badge>
                                  <p className="text-xs text-muted-foreground">{item.reason}</p>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Editable Maintenance */}
                        <div
                          className="rounded-lg border border-destructive/20 bg-destructive/5 p-3"
                          onDragOver={handleDragOver}
                        >
                          <div className="mb-2 flex items-center gap-2">
                            <Wrench className="h-4 w-4 text-destructive" />
                            <h5 className="font-semibold text-destructive">Maintenance</h5>
                          </div>
                          <div className="space-y-2">
                            {finalDecision.maintenance.map((item, idx) => (
                              <div
                                key={idx}
                                draggable={!submitted}
                                onDragStart={() => handleDragStart(item, "maintenance")}
                                onDrop={() => handleDrop(idx.valueOf(),"maintenance")}
                                className="flex cursor-move items-start gap-2 rounded border bg-card p-2 hover:shadow-md"
                              >
                                <GripVertical className="h-4 w-4 text-muted-foreground" />
                                <div className="flex-1">
                                  <Badge variant="destructive" className="mb-1">
                                    {item.trainId}
                                  </Badge>
                                  <p className="text-xs text-muted-foreground">{item.reason}</p>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </Card>
              )}
              {/* Admin Actions */}
              <Card className="p-6">
                <div className="mb-4 flex items-center gap-2">
                  <AlertCircle className="h-5 w-5 text-primary" />
                  <h3 className="text-lg font-semibold text-foreground">Admin Actions</h3>
                </div>
                <p className="mb-4 text-sm text-muted-foreground">
                  {overrideMode
                    ? "Drag and drop trains between categories to make changes."
                    : "Review the RL recommendations and submit the final decision."}
                </p>
                <div className="flex gap-3">
                  <Button
                    variant={overrideMode ? "secondary" : "outline"}
                    onClick={() => {
                      if (!overrideMode) {
                        setFinalDecision(JSON.parse(JSON.stringify(rlRanking)));
                      }
                      setOverrideMode(!overrideMode);
                    }}
                    disabled = {submitted}
                  >
                    {overrideMode ? "Cancel Override" : "Manual Override"}
                  </Button>
                  <Button onClick={handleSubmitDecision} className="gap-2" disabled = {submitted}>
                    <CheckCircle className="h-4 w-4" />
                    Submit Final Decision
                  </Button>
                </div>
              </Card>
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default AdminDashboard;
