import { useState, useEffect } from "react";
import { AppLayout } from "@/components/AppLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/EmptyState";
import { CalendarDays, Clock, User, CalendarX, Plus, Phone } from "lucide-react";
import { Calendar } from "@/components/ui/calendar";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { apiUrl } from "@/lib/api";

interface Appointment {
  _id: string;
  clientName: string;
  type: string;
  date: string;
  time: string;
  notes?: string;
  status?: string;
}

const SchedulePage = () => {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [todayCount, setTodayCount] = useState(0);
  const [newAppointment, setNewAppointment] = useState({
    clientName: "",
    type: "consultation",
    date: "",
    time: "",
    notes: "",
  });
  const { toast } = useToast();
  const { user } = useAuth();

  // Create a set of dates with appointments for quick lookup
  const datesWithAppointments = new Set(
    appointments.map((appt) => new Date(appt.date).toDateString())
  );

  useEffect(() => {
    fetchAppointments();
  }, []);

  useEffect(() => {
    const today = new Date();
    const todayAppts = appointments.filter((appt) => {
      const apptDate = new Date(appt.date);
      return apptDate.toDateString() === today.toDateString();
    });
    setTodayCount(todayAppts.length);
  }, [appointments]);

  // Mark calendar dates with appointments
  useEffect(() => {
    const markAppointmentDates = () => {
      const calendarButtons = document.querySelectorAll('.calendar-wrapper [role="gridcell"] button');
      calendarButtons.forEach((btn) => {
        const dayText = btn.textContent?.trim();
        if (dayText && /^\d+$/.test(dayText)) {
          const day = parseInt(dayText);
          const currentDate = selectedDate;
          const testDate = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
          
          if (datesWithAppointments.has(testDate.toDateString())) {
            btn.setAttribute('data-has-appointment', 'true');
          } else {
            btn.removeAttribute('data-has-appointment');
          }
        }
      });
    };

    // Small delay to ensure calendar is rendered
    const timer = setTimeout(markAppointmentDates, 100);
    return () => clearTimeout(timer);
  }, [selectedDate, datesWithAppointments]);

  const fetchAppointments = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(apiUrl("/api/appointments"), {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.ok) {
        const data = await response.json();
        setAppointments(data);
      }
    } catch (error) {
      console.error("Failed to fetch appointments:", error);
    }
  };

  const handleAddAppointment = async () => {
    if (!newAppointment.clientName.trim() || !newAppointment.date || !newAppointment.time) {
      toast({ title: "Error", description: "Client name, date, and time are required", variant: "destructive" });
      return;
    }

    try {
      const token = localStorage.getItem("token");
      const response = await fetch(apiUrl("/api/appointments"), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(newAppointment),
      });

      if (!response.ok) {
        const error = await response.json();
        toast({ title: "Error", description: error.message || "Failed to add appointment", variant: "destructive" });
        return;
      }

      setNewAppointment({ clientName: "", type: "consultation", date: "", time: "", notes: "" });
      setShowAddDialog(false);
      fetchAppointments();
    } catch (error) {
      toast({ title: "Error", description: "Failed to add appointment", variant: "destructive" });
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const formatTime = (timeString: string) => {
    if (!timeString) return "";
    const [hours, minutes] = timeString.split(":");
    const hour = parseInt(hours);
    const min = minutes;
    const ampm = hour >= 12 ? "PM" : "AM";
    const displayHour = hour % 12 || 12;
    return `${displayHour}:${min} ${ampm}`;
  };

  const todayAppointments = appointments.filter((appt) => {
    const apptDate = new Date(appt.date);
    const today = new Date();
    return apptDate.toDateString() === today.toDateString();
  });

  const selectedDateAppointments = appointments.filter((appt) => {
    const apptDate = new Date(appt.date);
    return apptDate.toDateString() === selectedDate.toDateString();
  });

  const totalScheduled = appointments.length;

  return (
    <AppLayout>
      <style>{`
        .calendar-wrapper [role="gridcell"] button {
          position: relative;
        }
        .calendar-wrapper [role="gridcell"] button[data-has-appointment]::after {
          content: '';
          position: absolute;
          bottom: 4px;
          left: 50%;
          transform: translateX(-50%);
          width: 4px;
          height: 4px;
          background-color: currentColor;
          border-radius: 50%;
        }
      `}</style>
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Left Calendar Sidebar */}
        <div>
          <Card className="border shadow-sm">
            <CardContent className="p-6 calendar-wrapper">
              <Calendar
                mode="single"
                selected={selectedDate}
                onSelect={(date) => setSelectedDate(date || new Date())}
                className="w-full"
                disabled={(date) => {
                  const dateStr = date.toDateString();
                  const hasAppointment = datesWithAppointments.has(dateStr);
                  // Mark the date element with an attribute
                  if (hasAppointment) {
                    requestAnimationFrame(() => {
                      const buttons = document.querySelectorAll('.calendar-wrapper [role="gridcell"] button');
                      buttons.forEach((btn) => {
                        const btnDate = btn.getAttribute('aria-label');
                        if (btnDate && new Date(btnDate).toDateString() === dateStr) {
                          btn.setAttribute('data-has-appointment', 'true');
                        }
                      });
                    });
                  }
                  return false;
                }}
              />
              <div className="mt-6 space-y-4 border-t pt-6">
                <div>
                  <p className="text-[13px] text-muted-foreground">Today's appointments</p>
                  <p className="text-[22px] font-semibold text-foreground">{todayCount}</p>
                </div>
                <div>
                  <p className="text-[13px] text-muted-foreground">Selected date</p>
                  <p className="text-[22px] font-semibold text-foreground">{selectedDateAppointments.length}</p>
                </div>
                <div>
                  <p className="text-[13px] text-muted-foreground">Total scheduled</p>
                  <p className="text-[22px] font-semibold text-foreground">{totalScheduled}</p>
                </div>
              </div>
              <Button variant="outline" className="w-full gap-2 mt-6">
                <Phone className="w-4 h-4" />
                Connect Google Calendar
              </Button>
              <Button onClick={() => setShowAddDialog(true)} className="w-full gap-2 mt-3">
                <Plus className="w-4 h-4" />
                Schedule Appointment
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Right Schedule View */}
        <div className="lg:col-span-3">
          <div className="mb-6">
            <h1 className="text-[22px] font-semibold text-foreground">Today's Schedule</h1>
            <p className="text-muted-foreground text-[15px]">{formatDate(new Date().toISOString())}</p>
          </div>

          {todayAppointments.length === 0 ? (
            <EmptyState
              icon={CalendarX}
              title="No appointments today"
              description="Your schedule is clear. Check other dates or schedule new appointments."
            />
          ) : (
            <div className="space-y-3">
              {todayAppointments.map((appt) => (
                <Card
                  key={appt._id}
                  className="border shadow-sm hover:shadow-md transition-shadow"
                >
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <p className="text-[14px] font-semibold text-foreground">
                            {formatTime(appt.time)}
                          </p>
                          <Badge
                            variant="secondary"
                            className="text-[11px] capitalize"
                          >
                            {appt.type}
                          </Badge>
                        </div>
                        <p className="text-[15px] font-semibold text-foreground">
                          {appt.clientName}
                        </p>
                        {appt.notes && (
                          <p className="text-[13px] text-muted-foreground mt-1">
                            {appt.notes}
                          </p>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <Clock className="w-4 h-4 text-muted-foreground" />
                        <span className="text-[13px] text-muted-foreground">
                          60 minutes
                        </span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>

      <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
        <DialogContent className="sm:max-w-[480px]">
          <DialogHeader>
            <DialogTitle className="text-[18px]">New Appointment</DialogTitle>
            <DialogDescription>Schedule a meeting with a client.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label className="text-[15px]">Client Name *</Label>
              <Input
                placeholder=""
                value={newAppointment.clientName}
                onChange={(e) => setNewAppointment({ ...newAppointment, clientName: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label className="text-[15px]">Appointment Type *</Label>
              <Select value={newAppointment.type} onValueChange={(v) => setNewAppointment({ ...newAppointment, type: v })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="consultation">Consultation</SelectItem>
                  <SelectItem value="review">Review</SelectItem>
                  <SelectItem value="follow-up">Follow-up</SelectItem>
                  <SelectItem value="claim">Claim</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-[15px]">Date *</Label>
                <Input
                  type="date"
                  value={newAppointment.date}
                  onChange={(e) => setNewAppointment({ ...newAppointment, date: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label className="text-[15px]">Time *</Label>
                <Input
                  type="time"
                  value={newAppointment.time}
                  onChange={(e) => setNewAppointment({ ...newAppointment, time: e.target.value })}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label className="text-[15px]">Notes</Label>
              <Textarea
                placeholder="Add any notes or details about this appointment..."
                value={newAppointment.notes}
                onChange={(e) => setNewAppointment({ ...newAppointment, notes: e.target.value })}
                rows={3}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAddDialog(false)}>Cancel</Button>
            <Button onClick={handleAddAppointment}>Schedule Appointment</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AppLayout>
  );
};

export default SchedulePage;
