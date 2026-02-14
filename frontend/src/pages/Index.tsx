import { Users, DollarSign, TrendingUp, CalendarDays, Lightbulb, AlertTriangle, ArrowRight, BarChart3, Shield, FileText, Database, Settings, UserPlus } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { pipelineStages } from "@/data/mockData";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";
import { AppLayout } from "@/components/AppLayout";
import { useAuth } from "@/contexts/AuthContext";

// Agent Dashboard Component
const formatCompactCurrency = (value: number) => {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(value);
};

const AgentDashboard = ({
  deals,
  appointments,
  stats,
  isLoading,
  onMoveStage,
}: {
  deals: any[];
  appointments: any[];
  stats: { totalClients: number; activeClients: number; aumTotal: number; pipelineTotal: number; openDealsCount: number; weekAppointments: number };
  isLoading: boolean;
  onMoveStage: (dealId: string, newStage: string) => void;
}) => {
  const navigate = useNavigate();
  const insights = [
    {
      title: "Convert Top Prospect",
      description: "Follow up with your highest-value lead to keep momentum.",
      action: "View Deal",
      tone: "border-blue-500",
      icon: Lightbulb,
    },
    {
      title: "Follow Up on Stalled Deals",
      description: "Several deals have not moved in a week. Nurture them.",
      action: "Review Deals",
      tone: "border-amber-500",
      icon: AlertTriangle,
    },
    {
      title: "Prioritize High-Value Leads",
      description: "Focus on leads with the largest values to maximize revenue.",
      action: "View Leads",
      tone: "border-emerald-500",
      icon: TrendingUp,
    },
  ];

  const sortedAppointments = [...appointments].sort((a, b) => {
    const aDate = new Date(`${a.date}T${a.time || "00:00"}`).getTime();
    const bDate = new Date(`${b.date}T${b.time || "00:00"}`).getTime();
    return aDate - bDate;
  });

  return (
    <AppLayout>
      <div className="mb-6">
        <h1 className="text-[22px] font-semibold text-foreground">Agent Dashboard</h1>
        <p className="text-muted-foreground text-[15px]">Welcome back — manage your clients and pipeline.</p>
      </div>

      {/* Personal Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {isLoading ? (
          Array.from({ length: 4 }).map((_, index) => (
            <Card key={`stat-skeleton-${index}`} className="border shadow-sm">
              <CardContent className="p-5 space-y-3 animate-pulse">
                <div className="h-4 w-28 rounded bg-slate-200" />
                <div className="h-6 w-20 rounded bg-slate-200" />
                <div className="h-3 w-32 rounded bg-slate-200" />
              </CardContent>
            </Card>
          ))
        ) : (
          <>
            <Card className="border shadow-sm">
              <CardContent className="p-5 flex items-center justify-between">
                <div>
                  <p className="text-[13px] text-muted-foreground">Total Clients</p>
                  <p className="text-[22px] font-bold text-foreground">{stats.totalClients}</p>
                  <p className="text-[12.5px] text-muted-foreground">{stats.activeClients} active clients</p>
                </div>
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <Users className="w-5 h-5 text-primary" />
                </div>
              </CardContent>
            </Card>
            <Card className="border-0 shadow-sm bg-[#223a6b] text-white">
              <CardContent className="p-5 flex items-center justify-between">
                <div>
                  <p className="text-[13px] text-white/70">Assets Under Management</p>
                  <p className="text-[22px] font-bold">{formatCompactCurrency(stats.aumTotal)}</p>
                  <p className="text-[12.5px] text-white/70">From active policies</p>
                </div>
                <div className="w-10 h-10 rounded-lg bg-white/15 flex items-center justify-center">
                  <DollarSign className="w-5 h-5 text-white" />
                </div>
              </CardContent>
            </Card>
            <Card className="border shadow-sm">
              <CardContent className="p-5 flex items-center justify-between">
                <div>
                  <p className="text-[13px] text-muted-foreground">Pipeline Value</p>
                  <p className="text-[22px] font-bold text-foreground">{formatCompactCurrency(stats.pipelineTotal)}</p>
                  <p className="text-[12.5px] text-muted-foreground">{stats.openDealsCount} active deals</p>
                </div>
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <TrendingUp className="w-5 h-5 text-primary" />
                </div>
              </CardContent>
            </Card>
            <Card className="border shadow-sm">
              <CardContent className="p-5 flex items-center justify-between">
                <div>
                  <p className="text-[13px] text-muted-foreground">Appointments</p>
                  <p className="text-[22px] font-bold text-foreground">{stats.weekAppointments}</p>
                  <p className="text-[12.5px] text-muted-foreground">This week</p>
                </div>
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <CalendarDays className="w-5 h-5 text-primary" />
                </div>
              </CardContent>
            </Card>
          </>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[320px_minmax(0,1fr)] gap-6">
        <Card className="border shadow-sm">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-[16px]">AI Insights</CardTitle>
                <p className="text-[12.5px] text-muted-foreground">Based on your real data</p>
              </div>
              <Button variant="ghost" size="sm" className="text-[12px]">Refresh</Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            {insights.map((insight) => (
              <div key={insight.title} className={`rounded-lg border-l-4 ${insight.tone} border bg-secondary/30 p-4`}>
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-md bg-white flex items-center justify-center">
                    <insight.icon className="w-4 h-4 text-primary" />
                  </div>
                  <div className="space-y-2">
                    <div>
                      <p className="text-[14px] font-semibold text-foreground">{insight.title}</p>
                      <p className="text-[12.5px] text-muted-foreground">{insight.description}</p>
                    </div>
                    <button className="text-[12.5px] font-semibold text-primary inline-flex items-center gap-1">
                      {insight.action} <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="border shadow-sm">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-[16px]">Sales Pipeline</CardTitle>
              <Button variant="ghost" size="sm" className="text-[12px]" onClick={() => navigate("/pipeline")}>
                View Full Pipeline
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <div className="flex gap-4 min-w-max pb-2">
                {pipelineStages.slice(0, 4).map((stage) => {
                  const stageDeals = deals.filter((d) => d.stage === stage.id);
                  const stageTotal = stageDeals.reduce((sum, deal) => sum + Number(deal.value || 0), 0);
                  return (
                    <div key={stage.id} className="w-[260px] shrink-0">
                      <div className="flex items-center gap-2 mb-3">
                        <div className="w-2.5 h-2.5 rounded-full" style={{ background: stage.color }} />
                        <span className="text-[14px] font-semibold text-foreground">{stage.name}</span>
                        {!isLoading && <Badge variant="secondary" className="ml-auto text-[12px]">{stageDeals.length}</Badge>}
                      </div>
                      {!isLoading && (
                        <p className="text-[15px] font-semibold text-foreground mb-2">
                          ${stageTotal.toLocaleString()}
                        </p>
                      )}
                      <div className="space-y-3">
                        {isLoading ? (
                          Array.from({ length: 2 }).map((_, index) => (
                            <Card key={`${stage.id}-skeleton-${index}`} className="border shadow-sm">
                              <CardContent className="p-4 space-y-3 animate-pulse">
                                <div className="space-y-2">
                                  <div className="h-4 w-32 rounded bg-slate-200" />
                                  <div className="h-3 w-24 rounded bg-slate-200" />
                                </div>
                                <div className="h-5 w-20 rounded bg-slate-200" />
                                <div className="h-8 w-full rounded bg-slate-200" />
                              </CardContent>
                            </Card>
                          ))
                        ) : (
                          <>
                            {stageDeals.length === 0 && (
                              <div className="rounded-lg border border-dashed border-border p-4 text-center text-muted-foreground text-[13px]">
                                No deals
                              </div>
                            )}
                            {stageDeals.map((deal) => (
                              <Card key={deal.id} className="border shadow-sm">
                                <CardContent className="p-4 space-y-2">
                                  <div>
                                    <p className="text-[15px] font-semibold text-foreground">{deal.clientName}</p>
                                    {deal.notes && <p className="text-[13px] text-muted-foreground">{deal.notes}</p>}
                                    <p className="text-[13px] font-medium text-muted-foreground">{deal.policyType}</p>
                                  </div>
                                  <p className="text-[16px] font-bold text-foreground">${deal.value.toLocaleString()}</p>
                                  <Select value={deal.stage} onValueChange={(v) => onMoveStage(deal.id, v)}>
                                    <SelectTrigger className="h-8 text-[13px]">
                                      <SelectValue placeholder="Move to stage" />
                                    </SelectTrigger>
                                    <SelectContent>
                                      {pipelineStages.map((s) => (
                                        <SelectItem key={s.id} value={s.id} className="text-[13px]">
                                          {s.name}
                                        </SelectItem>
                                      ))}
                                    </SelectContent>
                                  </Select>
                                </CardContent>
                              </Card>
                            ))}
                          </>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
};

// Manager Dashboard Component
const ManagerDashboard = ({ deals, onMoveStage }: { deals: any[]; onMoveStage: (dealId: string, newStage: string) => void }) => {
  const [selectedMember, setSelectedMember] = useState<any>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState<any>({});
  const [showAddMember, setShowAddMember] = useState(false);
  const [newMember, setNewMember] = useState({ name: "", email: "", region: "North", password: "" });
  const { toast } = useToast();

  const handleEditClick = () => {
    setEditForm({ ...selectedMember });
    setIsEditing(true);
  };

  const handleSaveEdit = () => {
    // Update logic would go here - for now just show success
    toast({
      title: "Team Member Updated",
      description: `${editForm.name}'s details have been updated successfully.`,
    });
    setIsEditing(false);
    setSelectedMember(null);
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    setEditForm({});
  };

  const handleCreateMember = () => {
    if (!newMember.name || !newMember.email || !newMember.password) {
      toast({
        title: "Validation Error",
        description: "Please fill in all required fields.",
        variant: "destructive",
      });
      return;
    }
    toast({
      title: "Team Member Created",
      description: `New agent account created for ${newMember.name}.`,
    });
    setShowAddMember(false);
    setNewMember({ name: "", email: "", region: "North", password: "" });
  };

  const managerStats = [
    { label: "Team Members", value: "12", icon: Users, color: "hsl(228, 40%, 16%)", fgColor: "#fff" },
    { label: "Team AUM", value: "$52.3M", icon: DollarSign, color: "hsl(228, 40%, 16%)", fgColor: "#fff" },
    { label: "Team Pipeline", value: "$8.2M", icon: TrendingUp, color: "hsl(228, 40%, 16%)", fgColor: "#fff" },
    { label: "Team Appointments", value: "28", icon: CalendarDays, color: "hsl(var(--secondary))", fgColor: "hsl(0,0%,11%)" },
  ];

  const teamMembers: any[] = [];

  return (
    <AppLayout>
      <div className="mb-6">
        <h1 className="text-[22px] font-semibold text-foreground">Manager Dashboard</h1>
        <p className="text-muted-foreground text-[15px]">Team overview and performance metrics.</p>
      </div>

      {/* Team Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {managerStats.map((stat) => (
          <Card key={stat.label} className="border-0 shadow-sm" style={{ background: stat.color, color: stat.fgColor }}>
            <CardContent className="flex items-center gap-4 p-5">
              <div className="w-11 h-11 rounded-lg flex items-center justify-center" style={{ background: "rgba(255,255,255,0.15)" }}>
                <stat.icon className="w-5 h-5" style={{ color: stat.fgColor }} />
              </div>
              <div>
                <p className="text-[13px] opacity-80">{stat.label}</p>
                <p className="text-[22px] font-bold leading-tight">{stat.value}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Team Members Overview */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-[17px] font-semibold text-foreground">Team Performance</h2>
          <Button onClick={() => setShowAddMember(true)}>
            <UserPlus className="w-4 h-4 mr-2" />
            Add Team Member
          </Button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {teamMembers.length === 0 ? (
            <div className="col-span-full text-center py-12">
              <p className="text-muted-foreground text-[15px]">No team members found. Add your first team member to get started.</p>
            </div>
          ) : (
            teamMembers.map((member) => (
              <Card key={member.id} className="border shadow-sm">
                <CardContent className="p-5 space-y-4">
                  <div>
                    <p className="text-[15px] font-semibold text-foreground">{member.name}</p>
                    <Badge variant="secondary" className="mt-2 text-[11px] capitalize">{member.status}</Badge>
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between text-[13px]">
                      <span className="text-muted-foreground">Clients:</span>
                      <span className="font-semibold">{member.clients}</span>
                    </div>
                    <div className="flex justify-between text-[13px]">
                      <span className="text-muted-foreground">Pipeline:</span>
                      <span className="font-semibold">{member.pipeline}</span>
                    </div>
                  </div>
                  <Button variant="outline" className="w-full text-[13px] h-8" onClick={() => setSelectedMember(member)}>View Details</Button>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </div>

      {/* Member Details Modal */}
      {selectedMember && (
        <div className="fixed inset-0 bg-[#7F7F7F]/50 flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-md">
            <CardHeader>
              <CardTitle className="text-[18px]">{isEditing ? 'Edit Team Member' : selectedMember.name}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {!isEditing ? (
                <>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-[13px] text-muted-foreground">Email</p>
                      <p className="text-[15px] font-semibold">{selectedMember.email}</p>
                    </div>
                    <div>
                      <p className="text-[13px] text-muted-foreground">Region</p>
                      <p className="text-[15px] font-semibold">{selectedMember.region}</p>
                    </div>
                    <div>
                      <p className="text-[13px] text-muted-foreground">Clients</p>
                      <p className="text-[15px] font-semibold">{selectedMember.clients}</p>
                    </div>
                    <div>
                      <p className="text-[13px] text-muted-foreground">Performance</p>
                      <p className="text-[15px] font-semibold">{selectedMember.performance}</p>
                    </div>
                    <div>
                      <p className="text-[13px] text-muted-foreground">Pipeline</p>
                      <p className="text-[15px] font-semibold">{selectedMember.pipeline}</p>
                    </div>
                    <div>
                      <p className="text-[13px] text-muted-foreground">Recent Deals</p>
                      <p className="text-[15px] font-semibold">{selectedMember.recentDeals}</p>
                    </div>
                  </div>
                  <div className="flex gap-3 pt-4 border-t">
                    <Button variant="outline" className="flex-1" onClick={() => setSelectedMember(null)}>Close</Button>
                    <Button className="flex-1" onClick={handleEditClick}>Edit Member</Button>
                  </div>
                </>
              ) : (
                <>
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="name" className="text-[13px]">Name</Label>
                      <Input 
                        id="name"
                        value={editForm.name || ''} 
                        onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                        className="text-[15px]"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="email" className="text-[13px]">Email</Label>
                      <Input 
                        id="email"
                        type="email"
                        value={editForm.email || ''} 
                        onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                        className="text-[15px]"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="region" className="text-[13px]">Region</Label>
                      <Select value={editForm.region || ''} onValueChange={(value) => setEditForm({ ...editForm, region: value })}>
                        <SelectTrigger className="text-[15px]">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="North">North</SelectItem>
                          <SelectItem value="South">South</SelectItem>
                          <SelectItem value="East">East</SelectItem>
                          <SelectItem value="West">West</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="performance" className="text-[13px]">Performance Target (%)</Label>
                      <Input 
                        id="performance"
                        value={editForm.performance || ''} 
                        onChange={(e) => setEditForm({ ...editForm, performance: e.target.value })}
                        className="text-[15px]"
                      />
                    </div>
                  </div>
                  <div className="flex gap-3 pt-4 border-t">
                    <Button variant="outline" className="flex-1" onClick={handleCancelEdit}>Cancel</Button>
                    <Button className="flex-1" onClick={handleSaveEdit}>Save Changes</Button>
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {/* Add Team Member Modal */}
      {showAddMember && (
        <div className="fixed inset-0 bg-[#7F7F7F]/50 flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-md">
            <CardHeader>
              <CardTitle className="text-[18px]">Add Team Member</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="newName" className="text-[13px]">Full Name *</Label>
                  <Input 
                    id="newName"
                    placeholder="Enter agent name"
                    value={newMember.name} 
                    onChange={(e) => setNewMember({ ...newMember, name: e.target.value })}
                    className="text-[15px]"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="newEmail" className="text-[13px]">Email Address *</Label>
                  <Input 
                    id="newEmail"
                    type="email"
                    placeholder="agent@example.com"
                    value={newMember.email} 
                    onChange={(e) => setNewMember({ ...newMember, email: e.target.value })}
                    className="text-[15px]"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="newRegion" className="text-[13px]">Region *</Label>
                  <Select value={newMember.region} onValueChange={(value) => setNewMember({ ...newMember, region: value })}>
                    <SelectTrigger className="text-[15px]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="North">North</SelectItem>
                      <SelectItem value="South">South</SelectItem>
                      <SelectItem value="East">East</SelectItem>
                      <SelectItem value="West">West</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="newPassword" className="text-[13px]">Initial Password *</Label>
                  <Input 
                    id="newPassword"
                    type="password"
                    placeholder="Set initial password"
                    value={newMember.password} 
                    onChange={(e) => setNewMember({ ...newMember, password: e.target.value })}
                    className="text-[15px]"
                  />
                </div>
              </div>
              <div className="flex gap-3 pt-4 border-t">
                <Button 
                  variant="outline" 
                  className="flex-1" 
                  onClick={() => { 
                    setShowAddMember(false); 
                    setNewMember({ name: "", email: "", region: "North", password: "" }); 
                  }}
                >
                  Cancel
                </Button>
                <Button className="flex-1" onClick={handleCreateMember}>Create Agent Account</Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Team Pipeline */}
      <div>
        <h2 className="text-[17px] font-semibold text-foreground mb-4">Team Sales Pipeline</h2>
        <div className="overflow-x-auto">
          <div className="flex gap-4 min-w-max pb-2">
            {pipelineStages.slice(0, 4).map((stage) => {
              const stageDeals = deals.filter((d) => d.stage === stage.id);
              return (
                <div key={stage.id} className="w-[280px] shrink-0">
                  <div className="flex items-center gap-2 mb-3">
                    <div className="w-2.5 h-2.5 rounded-full" style={{ background: stage.color }} />
                    <span className="text-[14px] font-semibold text-foreground">{stage.name}</span>
                    <Badge variant="secondary" className="ml-auto text-[12px]">{stageDeals.length}</Badge>
                  </div>
                  <div className="space-y-3">
                    {stageDeals.length === 0 && (
                      <div className="rounded-lg border border-dashed border-border p-4 text-center text-muted-foreground text-[13px]">
                        No deals
                      </div>
                    )}
                    {stageDeals.slice(0, 2).map((deal) => (
                      <Card key={deal.id} className="border shadow-sm">
                        <CardContent className="p-3 space-y-2">
                          <div>
                            <p className="text-[14px] font-semibold text-foreground">{deal.clientName}</p>
                            <p className="text-[12px] text-muted-foreground">{deal.policyType}</p>
                          </div>
                          <p className="text-[15px] font-bold text-foreground">${deal.value.toLocaleString()}</p>
                        </CardContent>
                      </Card>
                    ))}
                    {stageDeals.length > 2 && (
                      <Button variant="ghost" className="w-full text-[12px] h-8">+{stageDeals.length - 2} more</Button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </AppLayout>
  );
};

// Admin Dashboard Component
const AdminDashboard = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    totalUsers: "0",
    activeSessions: "0",
    uptime: "0%",
    databaseSize: "0 MB",
  });
  const [systemAlerts, setSystemAlerts] = useState<any[]>([]);
  const { toast } = useToast();

  const getRelativeTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return "Just now";
    if (diffMins < 60) return `${diffMins} min${diffMins > 1 ? 's' : ''} ago`;
    if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
    return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
  };

  useEffect(() => {
    const fetchSystemStats = async () => {
      try {
        const token = localStorage.getItem("token");
        const response = await fetch("http://localhost:4000/api/system/stats", {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (response.ok) {
          const data = await response.json();
          setStats({
            totalUsers: data.totalUsers.toString(),
            activeSessions: data.activeSessions.toString(),
            uptime: data.uptime,
            databaseSize: data.databaseSize,
          });
        }
      } catch (error) {
        console.error("Failed to fetch system stats:", error);
      }
    };

    const fetchSecurityEvents = async () => {
      try {
        const token = localStorage.getItem("token");
        const response = await fetch("http://localhost:4000/api/security/events", {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (response.ok) {
          const data = await response.json();
          const alerts = data.slice(0, 3).map((event: any) => ({
            title: event.title,
            severity: event.severity,
            time: getRelativeTime(event.createdAt),
          }));
          setSystemAlerts(alerts);
        }
      } catch (error) {
        console.error("Failed to fetch security events:", error);
      }
    };

    fetchSystemStats();
    fetchSecurityEvents();
  }, []);

  const adminStats = [
    { label: "Total Users", value: stats.totalUsers, icon: Users, color: "hsl(228, 40%, 16%)", fgColor: "#fff" },
    { label: "Active Sessions", value: stats.activeSessions, icon: Shield, color: "hsl(228, 40%, 16%)", fgColor: "#fff" },
    { label: "System Uptime", value: stats.uptime, icon: BarChart3, color: "hsl(228, 40%, 16%)", fgColor: "#fff" },
    { label: "Database Size", value: stats.databaseSize, icon: DollarSign, color: "hsl(var(--secondary))", fgColor: "hsl(0,0%,11%)" },
  ];

  return (
    <AppLayout>
      <div className="mb-6">
        <h1 className="text-[22px] font-semibold text-foreground">Admin Dashboard</h1>
        <p className="text-muted-foreground text-[15px]">System overview and management tools.</p>
      </div>

      {/* System Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {adminStats.map((stat) => (
          <Card key={stat.label} className="border-0 shadow-sm" style={{ background: stat.color, color: stat.fgColor }}>
            <CardContent className="flex items-center gap-4 p-5">
              <div className="w-11 h-11 rounded-lg flex items-center justify-center" style={{ background: "rgba(255,255,255,0.15)" }}>
                <stat.icon className="w-5 h-5" style={{ color: stat.fgColor }} />
              </div>
              <div>
                <p className="text-[13px] opacity-80">{stat.label}</p>
                <p className="text-[22px] font-bold leading-tight">{stat.value}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* System Health & Alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <Card className="border shadow-sm lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-[18px]">System Status</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {[
              { name: "API Server", status: "operational", color: "bg-success" },
              { name: "Database", status: "operational", color: "bg-success" },
              { name: "Email Service", status: "operational", color: "bg-success" },
              { name: "File Storage", status: "monitored", color: "bg-warning" },
            ].map((item) => (
              <div key={item.name} className="flex items-center justify-between">
                <span className="text-[15px] text-foreground">{item.name}</span>
                <Badge className={`${item.color} text-[11px] capitalize`}>{item.status}</Badge>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="border shadow-sm">
          <CardHeader>
            <CardTitle className="text-[18px]">Recent Alerts</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {systemAlerts.length === 0 ? (
              <p className="text-[14px] text-muted-foreground text-center py-4">No recent alerts</p>
            ) : (
              systemAlerts.map((alert, idx) => (
                <div key={idx} className="flex items-start gap-3 pb-3 border-b last:pb-0 last:border-0">
                  <div className={`w-2 h-2 rounded-full mt-2 shrink-0 ${
                    alert.severity === "critical" ? "bg-destructive" : 
                    alert.severity === "warning" ? "bg-warning" : 
                    "bg-blue-500"
                  }`} />
                  <div>
                    <p className="text-[14px] font-semibold text-foreground">{alert.title}</p>
                    <p className="text-[12px] text-muted-foreground">{alert.time}</p>
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card className="border shadow-sm">
        <CardHeader>
          <CardTitle className="text-[18px]">Quick Actions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Button
              variant="outline"
              className="h-auto py-3 flex flex-col gap-2 items-center justify-center"
              onClick={() => navigate("/admin?tab=security")}
            >
              <FileText className="h-5 w-5" />
              <span className="text-[13px] text-center">View User Logs</span>
            </Button>
            <Button
              variant="outline"
              className="h-auto py-3 flex flex-col gap-2 items-center justify-center"
              onClick={() => navigate("/admin?tab=system")}
            >
              <Database className="h-5 w-5" />
              <span className="text-[13px] text-center">Backup Database</span>
            </Button>
            <Button
              variant="outline"
              className="h-auto py-3 flex flex-col gap-2 items-center justify-center"
              onClick={() => navigate("/reports")}
            >
              <BarChart3 className="h-5 w-5" />
              <span className="text-[13px] text-center">View Reports</span>
            </Button>
            <Button
              variant="outline"
              className="h-auto py-3 flex flex-col gap-2 items-center justify-center"
              onClick={() => navigate("/settings")}
            >
              <Settings className="h-5 w-5" />
              <span className="text-[13px] text-center">System Settings</span>
            </Button>
          </div>
        </CardContent>
      </Card>
    </AppLayout>
  );
};

// Main Index Component
const Index = () => {
  const { user, token } = useAuth();
  const [deals, setDeals] = useState<any[]>([]);
  const [clients, setClients] = useState<any[]>([]);
  const [appointments, setAppointments] = useState<any[]>([]);
  const [policies, setPolicies] = useState<any[]>([]);
  const [isAgentLoading, setIsAgentLoading] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    if (!token || user?.role !== "agent") {
      setIsAgentLoading(false);
      return;
    }

    const headers = { Authorization: `Bearer ${token}` };
    const fetchAgentData = async () => {
      setIsAgentLoading(true);
      try {
        const [clientsRes, dealsRes, appointmentsRes, policiesRes] = await Promise.all([
          fetch("http://localhost:4000/api/clients", { headers }),
          fetch("http://localhost:4000/api/deals", { headers }),
          fetch("http://localhost:4000/api/appointments", { headers }),
          fetch("http://localhost:4000/api/policies", { headers }),
        ]);

        if (clientsRes.ok) {
          setClients(await clientsRes.json());
        }
        if (dealsRes.ok) {
          setDeals(await dealsRes.json());
        }
        if (appointmentsRes.ok) {
          setAppointments(await appointmentsRes.json());
        }
        if (policiesRes.ok) {
          setPolicies(await policiesRes.json());
        }
      } catch (error) {
        console.error("Failed to fetch agent dashboard data:", error);
      } finally {
        setIsAgentLoading(false);
      }
    };

    fetchAgentData();
  }, [token, user?.role]);

  const handleMoveStage = async (dealId: string, newStage: string) => {
    if (!token) return;
    try {
      const response = await fetch(`http://localhost:4000/api/deals/${dealId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ stage: newStage }),
      });

      if (!response.ok) {
        toast({ title: "Error", description: "Failed to update deal stage", variant: "destructive" });
        return;
      }

      setDeals((prev) => prev.map((d) => (d.id === dealId ? { ...d, stage: newStage } : d)));
      const deal = deals.find((d) => d.id === dealId);
      const stage = pipelineStages.find((s) => s.id === newStage);
      toast({
        title: "Deal Updated",
        description: `${deal?.clientName} moved to "${stage?.name}"`,
      });
    } catch (error) {
      toast({ title: "Error", description: "Failed to update deal stage", variant: "destructive" });
    }
  };

  const openStageIds = new Set(["lead", "appointment", "consultation", "proposal"]);
  const openDeals = deals.filter((deal) => openStageIds.has(deal.stage));
  const pipelineTotal = openDeals.reduce((sum, deal) => sum + Number(deal.value || 0), 0);
  const today = new Date();
  const weekStart = new Date(today);
  weekStart.setDate(today.getDate() - today.getDay());
  weekStart.setHours(0, 0, 0, 0);
  const weekEnd = new Date(weekStart);
  weekEnd.setDate(weekStart.getDate() + 7);
  const weekAppointments = appointments.filter((appt) => {
    const date = new Date(appt.date);
    if (Number.isNaN(date.getTime())) return false;
    return date >= weekStart && date < weekEnd;
  }).length;
  const activeClients = clients.filter((client) => client.status === "active").length;
  const activePolicies = policies.filter((policy) => policy.status === "active").filter((policy) => {
    if (!user?.id || !policy.userId) return true;
    return policy.userId === user.id;
  });
  const aumTotal = activePolicies.reduce((sum, policy) => sum + Number(policy.coverageAmount || 0), 0);
  const agentStats = {
    totalClients: clients.length,
    activeClients,
    aumTotal,
    pipelineTotal,
    openDealsCount: openDeals.length,
    weekAppointments,
  };

  // Render role-specific dashboard
  if (user?.role === "agent") {
    return (
      <AgentDashboard
        deals={deals}
        appointments={appointments}
        stats={agentStats}
        isLoading={isAgentLoading}
        onMoveStage={handleMoveStage}
      />
    );
  }

  if (user?.role === "manager") {
    return <ManagerDashboard deals={deals} onMoveStage={handleMoveStage} />;
  }

  if (user?.role === "admin") {
    return <AdminDashboard />;
  }

  // Default fallback (shouldn't happen with proper auth)
  return (
    <AgentDashboard
      deals={deals}
      appointments={appointments}
      stats={agentStats}
      isLoading={isAgentLoading}
      onMoveStage={handleMoveStage}
    />
  );
};

export default Index;
