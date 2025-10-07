import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Check, X, RefreshCw } from "lucide-react";
import { getStaffData, updateAvailability } from "@/lib/api";
import { StaffMember } from "@/lib/mockData";
import { useToast } from "@/hooks/use-toast";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const ManagerDashboard = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [user, setUser] = useState<any>(null);
  const [staffData, setStaffData] = useState<StaffMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const storedUser = localStorage.getItem("ratham_user");
    if (!storedUser) {
      navigate("/login?role=manager");
      return;
    }
    const userData = JSON.parse(storedUser);
    if (userData.role !== "manager") {
      navigate("/");
      return;
    }
    setUser(userData);
    loadStaffData();
  }, [navigate]);

  const loadStaffData = async () => {
    try {
      const data = await getStaffData();
      setStaffData(data);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to load staff data",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleAvailabilityChange = (staffId: string, availability: "Available" | "Not Available") => {
    setStaffData((prev) =>
      prev.map((staff) =>
        staff.id === staffId ? { ...staff, nextDayAvailability: availability } : staff
      )
    );
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      const updates = staffData.map((staff) => ({
        id: staff.id,
        availability: staff.nextDayAvailability,
      }));
      await updateAvailability(updates);
      toast({
        title: "Success",
        description: "Next day availability updated successfully",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update availability",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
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
            <h1 className="text-3xl font-bold text-foreground">Manager Dashboard</h1>
            <p className="text-muted-foreground">Staff Attendance & Availability</p>
          </div>

          <Card className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-muted/50">
                  <tr>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-foreground">
                      Staff ID
                    </th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-foreground">
                      Name
                    </th>
                    <th className="px-4 py-3 text-center text-sm font-semibold text-foreground">
                      Day -3
                    </th>
                    <th className="px-4 py-3 text-center text-sm font-semibold text-foreground">
                      Day -2
                    </th>
                    <th className="px-4 py-3 text-center text-sm font-semibold text-foreground">
                      Day -1
                    </th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-foreground">
                      Next Day Availability
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {staffData.map((staff) => (
                    <tr key={staff.id} className="hover:bg-muted/30">
                      <td className="px-4 py-3 text-sm font-medium text-foreground">
                        {staff.id}
                      </td>
                      <td className="px-4 py-3 text-sm text-foreground">{staff.name}</td>
                      <td className="px-4 py-3 text-center">
                        {staff.attendance.day1 ? (
                          <Check className="mx-auto h-5 w-5 text-success" />
                        ) : (
                          <X className="mx-auto h-5 w-5 text-destructive" />
                        )}
                      </td>
                      <td className="px-4 py-3 text-center">
                        {staff.attendance.day2 ? (
                          <Check className="mx-auto h-5 w-5 text-success" />
                        ) : (
                          <X className="mx-auto h-5 w-5 text-destructive" />
                        )}
                      </td>
                      <td className="px-4 py-3 text-center">
                        {staff.attendance.day3 ? (
                          <Check className="mx-auto h-5 w-5 text-success" />
                        ) : (
                          <X className="mx-auto h-5 w-5 text-destructive" />
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <Select
                          value={staff.nextDayAvailability}
                          onValueChange={(value: "Available" | "Not Available") =>
                            handleAvailabilityChange(staff.id, value)
                          }
                        >
                          <SelectTrigger className="w-[180px]">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Available">Available</SelectItem>
                            <SelectItem value="Not Available">Not Available</SelectItem>
                          </SelectContent>
                        </Select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          <div className="mt-6 flex justify-end">
            <Button
              size="lg"
              onClick={handleSubmit}
              disabled={submitting}
              className="gap-2"
            >
              {submitting ? (
                <>
                  <RefreshCw className="h-4 w-4 animate-spin" />
                  Submitting...
                </>
              ) : (
                "Submit Next Day Availability"
              )}
            </Button>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default ManagerDashboard;
