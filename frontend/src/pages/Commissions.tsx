import { useState, useEffect } from "react";
import { AppLayout } from "@/components/AppLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/EmptyState";
import { DollarSign, Coins, Plus, TrendingUp, CalendarDays, Sparkles } from "lucide-react";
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

const CommissionsPage = () => {
  const [commissions, setCommissions] = useState<any[]>([]);
  const [stats, setStats] = useState({ pending: 0, paid: 0, ytd: 0 });
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [activeTab, setActiveTab] = useState("breakdown");
  const [newCommission, setNewCommission] = useState({
    clientName: "",
    policyNumber: "",
    policyType: "",
    premium: "",
    rate: "10",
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

  const formatDate = (value?: string) => {
    if (!value) return "";
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return value;
    return new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric" }).format(date);
  };

  useEffect(() => {
    fetchCommissions();
    fetchStats();
  }, []);

  const fetchCommissions = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch("http://localhost:4000/api/commissions", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.ok) {
        const data = await response.json();
        setCommissions(data);
      }
    } catch (error) {
      console.error("Failed to fetch commissions:", error);
    }
  };

  const fetchStats = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch("http://localhost:4000/api/commissions/stats", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.ok) {
        const data = await response.json();
        setStats(data);
      }
    } catch (error) {
      console.error("Failed to fetch commission stats:", error);
    }
  };

  const handleAddCommission = async () => {
    if (!newCommission.clientName.trim() || !newCommission.policyNumber.trim() || !newCommission.policyType.trim() || !newCommission.premium || !newCommission.rate) {
      toast({ title: "Error", description: "All fields except notes are required", variant: "destructive" });
      return;
    }

    try {
      const token = localStorage.getItem("token");
      const response = await fetch("http://localhost:4000/api/commissions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(newCommission),
      });

      if (!response.ok) {
        const error = await response.json();
        toast({ title: "Error", description: error.message || "Failed to add commission", variant: "destructive" });
        return;
      }

      setNewCommission({ clientName: "", policyNumber: "", policyType: "", premium: "", rate: "10", notes: "" });
      setShowAddDialog(false);
      fetchCommissions();
      fetchStats();
    } catch (error) {
      toast({ title: "Error", description: "Failed to add commission", variant: "destructive" });
    }
  };

  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 1);
  const paidThisMonth = commissions
    .filter((c) => c.status === "paid")
    .filter((c) => {
      const date = new Date(c.paidDate || c.createdAt);
      return date >= monthStart && date < monthEnd;
    })
    .reduce((sum, c) => sum + Number(c.amount || 0), 0);
  const pendingTotal = Number(stats.pending || 0);
  const pendingCount = commissions.filter((c) => c.status === "pending").length;
  const paidCount = commissions.filter((c) => c.status === "paid").length;
  const closeRate = paidCount + pendingCount > 0 ? paidCount / (paidCount + pendingCount) : 0;
  const projectedEom = Math.round(paidThisMonth + pendingTotal * closeRate);
  const daysLeft = Math.max(0, Math.ceil((monthEnd.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)));
  const goalAmount = 10000;
  const currentTotal = paidThisMonth + pendingTotal;
  const progressPercent = Math.min(100, Math.round((currentTotal / goalAmount) * 100));
  const overGoal = Math.max(0, currentTotal - goalAmount);

  const productBreakdown = commissions.reduce((acc: Record<string, { total: number; count: number }>, c) => {
    const key = c.policyType || "Other";
    if (!acc[key]) acc[key] = { total: 0, count: 0 };
    acc[key].total += Number(c.amount || 0);
    acc[key].count += 1;
    return acc;
  }, {});

  const breakdownRows = Object.entries(productBreakdown)
    .map(([name, data]) => ({
      name,
      total: data.total,
      count: data.count,
      avg: data.count > 0 ? Math.round(data.total / data.count) : 0,
    }))
    .sort((a, b) => b.total - a.total);

  const donutTotal = breakdownRows.reduce((sum, row) => sum + row.total, 0);
  const donutColors = ["#1f3b73", "#3c6ea6", "#6b9ac4", "#a8c5dd", "#f0c674", "#e89a3d"];
  const donutSegments = breakdownRows.map((row, index) => ({
    name: row.name,
    value: row.total,
    color: donutColors[index % donutColors.length],
  }));

  return (
    <AppLayout>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-[22px] font-semibold text-foreground">Commissions</h1>
          <p className="text-muted-foreground text-[15px]">Track your commission earnings.</p>
        </div>
        <Button onClick={() => setShowAddDialog(true)}>
          <Plus className="w-4 h-4 mr-2" />
          New Commission
        </Button>
      </div>

      {commissions.length === 0 ? (
        <EmptyState
          icon={Coins}
          title="No commissions yet"
          description="Start closing deals and managing active policies to earn commissions. Your earnings will appear here."
        />
      ) : (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
            <Card className="border shadow-sm">
              <CardContent className="p-5 space-y-2">
                <p className="text-[13px] text-muted-foreground">Paid This Month</p>
                <p className="text-[24px] font-bold text-emerald-600">{formatCurrency(paidThisMonth)}</p>
                <div className="inline-flex items-center gap-2 text-[12px] text-muted-foreground">
                  <Badge className="bg-emerald-100 text-emerald-700 text-[11px]">{paidCount} policies</Badge>
                  closed this month
                </div>
              </CardContent>
            </Card>
            <Card className="border shadow-sm">
              <CardContent className="p-5 space-y-2">
                <p className="text-[13px] text-muted-foreground">Pending Commissions</p>
                <p className="text-[24px] font-bold text-amber-600">{formatCurrency(pendingTotal)}</p>
                <div className="inline-flex items-center gap-2 text-[12px] text-muted-foreground">
                  <Badge className="bg-amber-100 text-amber-700 text-[11px]">Processing</Badge>
                  awaiting payment
                </div>
              </CardContent>
            </Card>
            <Card className="border shadow-sm bg-slate-50">
              <CardContent className="p-5 space-y-2">
                <p className="text-[13px] text-muted-foreground">Projected End-of-Month</p>
                <p className="text-[24px] font-bold text-foreground">{formatCurrency(projectedEom)}</p>
                <div className="inline-flex items-center gap-2 text-[12px] text-muted-foreground">
                  <Badge className="bg-blue-100 text-blue-700 text-[11px]">{Math.round(closeRate * 100)}% close rate</Badge>
                  <CalendarDays className="w-3.5 h-3.5" /> {daysLeft} days left
                </div>
                <p className="text-[12px] text-muted-foreground italic">Estimate based on current velocity</p>
              </CardContent>
            </Card>
          </div>

          <Card className="border shadow-sm mb-6">
            <CardContent className="p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-amber-500" />
                  <div>
                    <p className="text-[16px] font-semibold text-foreground">Monthly Goal Progress</p>
                    <p className="text-[12.5px] text-muted-foreground">Track your progress toward your monthly commission goal</p>
                  </div>
                  {currentTotal >= goalAmount && (
                    <Badge className="bg-amber-100 text-amber-700 text-[11px]">Goal Achieved!</Badge>
                  )}
                </div>
                <Badge variant="outline" className="text-[12px]">Goal: {formatCurrency(goalAmount)}</Badge>
              </div>
              <div className="flex items-center justify-between text-[13px] text-muted-foreground">
                <span>Current: {formatCurrency(currentTotal)}</span>
                <span>{progressPercent}%</span>
              </div>
              <div className="h-3 rounded-full bg-secondary overflow-hidden">
                <div className="h-full bg-amber-400" style={{ width: `${progressPercent}%` }} />
              </div>
              <div className="flex flex-wrap items-center justify-between text-[12.5px] text-muted-foreground">
                <span>{formatCurrency(paidThisMonth)} paid</span>
                <span>{formatCurrency(pendingTotal)} pending</span>
                <span>{overGoal > 0 ? `${formatCurrency(overGoal)} over goal!` : `${formatCurrency(goalAmount - currentTotal)} to goal`}</span>
              </div>
            </CardContent>
          </Card>

          <div className="flex flex-wrap gap-2 mb-4">
            <Button
              variant={activeTab === "breakdown" ? "default" : "outline"}
              size="sm"
              onClick={() => setActiveTab("breakdown")}
            >
              Product Breakdown
            </Button>
            <Button
              variant={activeTab === "upcoming" ? "default" : "outline"}
              size="sm"
              onClick={() => setActiveTab("upcoming")}
            >
              Upcoming Payments
            </Button>
            <Button
              variant={activeTab === "history" ? "default" : "outline"}
              size="sm"
              onClick={() => setActiveTab("history")}
            >
              Commission History
            </Button>
          </div>

          {activeTab === "breakdown" && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <Card className="border shadow-sm">
                <CardContent className="p-5 space-y-2">
                  <p className="text-[16px] font-semibold text-foreground">Top Products by Commission</p>
                  <p className="text-[12.5px] text-muted-foreground">Commission distribution across product lines</p>
                  <div className="h-[200px] flex items-center justify-center">
                    {donutTotal === 0 ? (
                      <p className="text-[13px] text-muted-foreground">No data available</p>
                    ) : (
                      <svg width="180" height="180" viewBox="0 0 180 180">
                        <g transform="rotate(-90 90 90)">
                          {(() => {
                            const radius = 70;
                            const circumference = 2 * Math.PI * radius;
                            let offset = 0;
                            return donutSegments.map((segment, index) => {
                              const fraction = segment.value / donutTotal;
                              const segmentLength = Math.max(0, fraction * circumference);
                              const dashArray = `${segmentLength} ${circumference - segmentLength}`;
                              const element = (
                                <circle
                                  key={`${segment.name}-${index}`}
                                  cx="90"
                                  cy="90"
                                  r={radius}
                                  fill="transparent"
                                  stroke={segment.color}
                                  strokeWidth="18"
                                  strokeDasharray={dashArray}
                                  strokeDashoffset={-offset}
                                  strokeLinecap="round"
                                />
                              );
                              offset += segmentLength;
                              return element;
                            });
                          })()}
                        </g>
                        <circle cx="90" cy="90" r="52" fill="white" />
                        <text x="90" y="86" textAnchor="middle" className="text-[14px] font-semibold fill-foreground">
                          {formatCurrency(donutTotal)}
                        </text>
                        <text x="90" y="104" textAnchor="middle" className="text-[11px] fill-muted-foreground">
                          total
                        </text>
                      </svg>
                    )}
                  </div>
                  {donutTotal > 0 && (
                    <div className="flex flex-wrap gap-2 text-[12px] text-muted-foreground">
                      {donutSegments.map((segment) => (
                        <span key={segment.name} className="inline-flex items-center gap-2">
                          <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: segment.color }} />
                          {segment.name}
                        </span>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
              <Card className="border shadow-sm">
                <CardContent className="p-5 space-y-4">
                  <p className="text-[16px] font-semibold text-foreground">Product Rankings</p>
                  <p className="text-[12.5px] text-muted-foreground">This month vs last month comparison</p>
                  <div className="space-y-4">
                    {breakdownRows.length === 0 && (
                      <p className="text-[13px] text-muted-foreground">No commissions yet.</p>
                    )}
                    {breakdownRows.map((row, index) => (
                      <div key={row.name} className="space-y-2">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className="w-7 h-7 rounded-full bg-secondary flex items-center justify-center text-[12px]">
                              {index + 1}
                            </div>
                            <div>
                              <p className="text-[14px] font-semibold text-foreground">{row.name}</p>
                              <p className="text-[12px] text-muted-foreground">Avg: {formatCurrency(row.avg)} / policy · {row.count} policies</p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="text-[14px] font-semibold text-foreground">{formatCurrency(row.total)}</p>
                          </div>
                        </div>
                        <div className="h-2 rounded-full bg-secondary overflow-hidden">
                          <div className="h-full bg-primary" style={{ width: `${(row.total / (breakdownRows[0]?.total || 1)) * 100}%` }} />
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {activeTab === "upcoming" && (
            <div className="space-y-3">
              {commissions.filter((c) => c.status === "pending").map((c) => (
                <Card key={c.id} className="border shadow-sm">
                  <CardContent className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <p className="text-[15px] font-semibold text-foreground">{c.clientName}</p>
                      <p className="text-[13px] text-muted-foreground">{c.policyNumber} · {c.policyType}</p>
                    </div>
                    <div className="flex items-center gap-4 flex-wrap">
                      <span className="text-[13px] text-muted-foreground">Premium: {formatCurrency(c.premium)}</span>
                      <Badge variant="outline" className="text-[12px]">Rate: {c.rate}%</Badge>
                      <Badge variant="secondary" className="text-[11px]">pending</Badge>
                      <span className="text-[16px] font-bold text-foreground">{formatCurrency(c.amount)}</span>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}

          {activeTab === "history" && (
            <div className="space-y-3">
              {commissions.map((c) => (
                <Card key={c.id} className="border shadow-sm">
                  <CardContent className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <p className="text-[15px] font-semibold text-foreground">{c.clientName}</p>
                      <p className="text-[13px] text-muted-foreground">{c.policyNumber} · {c.policyType}</p>
                      <p className="text-[12px] text-muted-foreground">{c.status === "paid" ? `Paid ${formatDate(c.paidDate || c.createdAt)}` : `Created ${formatDate(c.createdAt)}`}</p>
                    </div>
                    <div className="flex items-center gap-4 flex-wrap">
                      <span className="text-[13px] text-muted-foreground">Premium: {formatCurrency(c.premium)}</span>
                      <Badge variant="outline" className="text-[12px]">Rate: {c.rate}%</Badge>
                      <Badge variant={c.status === "paid" ? "default" : c.status === "pending" ? "secondary" : "destructive"} className="text-[11px] capitalize">
                        {c.status}
                      </Badge>
                      <span className="text-[16px] font-bold text-foreground">{formatCurrency(c.amount)}</span>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </>
      )}

      <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>New Commission</DialogTitle>
            <DialogDescription>Add a new commission record for a closed policy</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="clientName">Client Name</Label>
              <Input
                id="clientName"
                value={newCommission.clientName}
                onChange={(e) => setNewCommission({ ...newCommission, clientName: e.target.value })}
                placeholder="Enter client name"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="policyNumber">Policy Number</Label>
              <Input
                id="policyNumber"
                value={newCommission.policyNumber}
                onChange={(e) => setNewCommission({ ...newCommission, policyNumber: e.target.value })}
                placeholder="Enter policy number"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="policyType">Policy Type</Label>
              <Input
                id="policyType"
                value={newCommission.policyType}
                onChange={(e) => setNewCommission({ ...newCommission, policyType: e.target.value })}
                placeholder="Auto, Home, Life"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="premium">Premium ($)</Label>
                <Input
                  id="premium"
                  type="number"
                  value={newCommission.premium}
                  onChange={(e) => setNewCommission({ ...newCommission, premium: e.target.value })}
                  placeholder=""
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="rate">Commission Rate (%)</Label>
                <Input
                  id="rate"
                  type="number"
                  value={newCommission.rate}
                  onChange={(e) => setNewCommission({ ...newCommission, rate: e.target.value })}
                  placeholder=""
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="notes">Notes (optional)</Label>
              <Textarea
                id="notes"
                value={newCommission.notes}
                onChange={(e) => setNewCommission({ ...newCommission, notes: e.target.value })}
                placeholder="Additional details..."
                rows={3}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAddDialog(false)}>Cancel</Button>
            <Button onClick={handleAddCommission}>Add Commission</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AppLayout>
  );
};

export default CommissionsPage;
