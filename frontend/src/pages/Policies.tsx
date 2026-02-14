import { useState, useEffect } from "react";
import { AppLayout } from "@/components/AppLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { EmptyState } from "@/components/EmptyState";
import { Search, CalendarDays, FileX, Plus, Bell, Send, Trash2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";

const PoliciesPage = () => {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [policies, setPolicies] = useState<any[]>([]);
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [newPolicy, setNewPolicy] = useState({
    clientName: "",
    policyNumber: "",
    type: "",
    carrier: "",
    coverageAmount: "",
    premium: "",
    renewalDate: "",
    status: "active",
    notes: "",
  });
  const { toast } = useToast();
  const { user } = useAuth();

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 0,
    }).format(value);
  };

  const formatDate = (value: string) => {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return value;
    return new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric" }).format(date);
  };

  useEffect(() => {
    fetchPolicies();
  }, []);

  const fetchPolicies = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch("http://localhost:4000/api/policies", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.ok) {
        const data = await response.json();
        setPolicies(data);
      }
    } catch (error) {
      console.error("Failed to fetch policies:", error);
    }
  };

  const handleAddPolicy = async () => {
    if (!newPolicy.clientName.trim() || !newPolicy.policyNumber.trim() || !newPolicy.type.trim() || !newPolicy.carrier.trim() || !newPolicy.coverageAmount || !newPolicy.premium || !newPolicy.renewalDate) {
      toast({ title: "Error", description: "All fields except notes are required", variant: "destructive" });
      return;
    }

    try {
      const token = localStorage.getItem("token");
      const response = await fetch("http://localhost:4000/api/policies", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(newPolicy),
      });

      if (!response.ok) {
        const error = await response.json();
        toast({ title: "Error", description: error.message || "Failed to add policy", variant: "destructive" });
        return;
      }

      setNewPolicy({ clientName: "", policyNumber: "", type: "", carrier: "", coverageAmount: "", premium: "", renewalDate: "", status: "active", notes: "" });
      setShowAddDialog(false);
      fetchPolicies();
    } catch (error) {
      toast({ title: "Error", description: "Failed to add policy", variant: "destructive" });
    }
  };

  const handleSendReminder = async (policyId: string) => {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(`http://localhost:4000/api/policies/${policyId}/remind`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!response.ok) {
        const error = await response.json().catch(() => ({}));
        toast({ title: "Error", description: error.message || "Failed to send reminder", variant: "destructive" });
        return;
      }

      toast({ title: "Reminder sent", description: "The policy reminder was sent successfully." });
    } catch (error) {
      toast({ title: "Error", description: "Failed to send reminder", variant: "destructive" });
    }
  };

  const handleDeletePolicy = async (policyId: string) => {
    if (!confirm("Are you sure you want to delete this policy?")) return;
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(`http://localhost:4000/api/policies/${policyId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!response.ok) {
        const error = await response.json().catch(() => ({}));
        toast({ title: "Error", description: error.message || "Failed to delete policy", variant: "destructive" });
        return;
      }

      toast({ title: "Policy deleted" });
      fetchPolicies();
    } catch (error) {
      toast({ title: "Error", description: "Failed to delete policy", variant: "destructive" });
    }
  };

  const filtered = policies.filter((p) => {
    const matchSearch = p.clientName.toLowerCase().includes(search.toLowerCase()) || p.policyNumber.toLowerCase().includes(search.toLowerCase());
    const matchFilter = filter === "all" || p.status === filter;
    return matchSearch && matchFilter;
  });

  return (
    <AppLayout>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-[22px] font-semibold text-foreground">Policies & Renewals</h1>
          <p className="text-muted-foreground text-[15px]">Track all client policies and upcoming renewals.</p>
        </div>
        <Button onClick={() => setShowAddDialog(true)}>
          <Plus className="w-4 h-4 mr-2" />
          New Policy
        </Button>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input placeholder="Search by client or policy number..." className="pl-10 bg-secondary border-0 text-[15px]" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <Select value={filter} onValueChange={setFilter}>
          <SelectTrigger className="w-[180px] text-[15px]">
            <SelectValue placeholder="Filter" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Policies</SelectItem>
            <SelectItem value="active">Active</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="expired">Expired</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={FileX}
          title="No policies found"
          description="No policies match your search criteria. Try adjusting your filters or add a new policy."
        />
      ) : (
        <div className="space-y-4">
          {filtered.map((policy) => {
            const statusStyles: Record<string, string> = {
              active: "bg-emerald-100 text-emerald-700",
              pending: "bg-amber-100 text-amber-700",
              expired: "bg-red-100 text-red-700",
              cancelled: "bg-slate-200 text-slate-600",
            };
            const premiumValue = Number(policy.premium || 0);
            const coverageValue = Number(policy.coverageAmount || 0);
            return (
              <Card key={policy.id} className="border shadow-sm">
                <CardContent className="p-5 space-y-4">
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-[16px] font-semibold text-foreground">{policy.clientName}</p>
                        <Badge className={`text-[11px] capitalize ${statusStyles[policy.status] || "bg-slate-200 text-slate-700"}`}>
                          {policy.status}
                        </Badge>
                        <Badge variant="outline" className="text-[11px] gap-1">
                          <Bell className="w-3 h-3" /> Auto-Reminder
                        </Badge>
                      </div>
                      <p className="text-[13px] text-muted-foreground">{policy.type} • {policy.carrier} • {policy.policyNumber}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button size="sm" className="gap-2" onClick={() => handleSendReminder(policy.id)}>
                        <Send className="w-4 h-4" />
                        Send Reminder Now
                      </Button>
                      <Button size="icon" variant="destructive" onClick={() => handleDeletePolicy(policy.id)}>
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-[13px]">
                    <div>
                      <p className="text-muted-foreground">Policy Amount</p>
                      <p className="text-[15px] font-semibold text-foreground">{formatCurrency(coverageValue)}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Monthly Premium</p>
                      <p className="text-[15px] font-semibold text-foreground">{formatCurrency(premiumValue / 12)}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Next Due Date</p>
                      <div className="flex items-center gap-1.5 text-[15px] font-semibold text-foreground">
                        <CalendarDays className="w-4 h-4 text-muted-foreground" />
                        {formatDate(policy.renewalDate)}
                      </div>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Reminder</p>
                      <p className="text-[15px] font-semibold text-foreground">7 days before</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
        <DialogContent className="sm:max-w-[550px]">
          <DialogHeader>
            <DialogTitle className="text-[18px]">New Policy</DialogTitle>
            <DialogDescription>Add a new insurance policy to the system.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-[15px]">Client Name *</Label>
                <Input
                  placeholder=""
                  value={newPolicy.clientName}
                  onChange={(e) => setNewPolicy({ ...newPolicy, clientName: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label className="text-[15px]">Policy Number *</Label>
                <Input
                  placeholder="POL-2026-001"
                  value={newPolicy.policyNumber}
                  onChange={(e) => setNewPolicy({ ...newPolicy, policyNumber: e.target.value })}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-[15px]">Policy Type *</Label>
                <Input
                  placeholder="e.g. Life Insurance"
                  value={newPolicy.type}
                  onChange={(e) => setNewPolicy({ ...newPolicy, type: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label className="text-[15px]">Carrier *</Label>
                <Input
                  placeholder="e.g. State Farm"
                  value={newPolicy.carrier}
                  onChange={(e) => setNewPolicy({ ...newPolicy, carrier: e.target.value })}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-[15px]">Policy Amount *</Label>
                <Input
                  type="number"
                  placeholder="0"
                  value={newPolicy.coverageAmount}
                  onChange={(e) => setNewPolicy({ ...newPolicy, coverageAmount: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label className="text-[15px]">Annual Premium *</Label>
                <Input
                  type="number"
                  placeholder="0"
                  value={newPolicy.premium}
                  onChange={(e) => setNewPolicy({ ...newPolicy, premium: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label className="text-[15px]">Renewal Date *</Label>
                <Input
                  type="date"
                  value={newPolicy.renewalDate}
                  onChange={(e) => setNewPolicy({ ...newPolicy, renewalDate: e.target.value })}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label className="text-[15px]">Status</Label>
              <Select value={newPolicy.status} onValueChange={(v) => setNewPolicy({ ...newPolicy, status: v })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="expired">Expired</SelectItem>
                  <SelectItem value="cancelled">Cancelled</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label className="text-[15px]">Notes</Label>
              <Textarea
                placeholder="Add any notes about this policy..."
                value={newPolicy.notes}
                onChange={(e) => setNewPolicy({ ...newPolicy, notes: e.target.value })}
                rows={3}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAddDialog(false)}>Cancel</Button>
            <Button onClick={handleAddPolicy}>Add Policy</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AppLayout>
  );
};

export default PoliciesPage;
