import { useState, useEffect } from "react";
import { AppLayout } from "@/components/AppLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { pipelineStages } from "@/data/mockData";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { Plus } from "lucide-react";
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

const PipelinePage = () => {
  const [deals, setDeals] = useState<any[]>([]);
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [newDeal, setNewDeal] = useState({
    clientName: "",
    policyType: "",
    value: "",
    priority: "warm",
    notes: "",
  });
  const { toast } = useToast();
  const { user } = useAuth();
  const openStageIds = new Set(["lead", "appointment", "consultation", "proposal"]);
  const openStages = pipelineStages.filter((stage) => openStageIds.has(stage.id));
  const openDeals = deals.filter((deal) => openStageIds.has(deal.stage));
  const pipelineValue = openDeals.reduce((sum, deal) => sum + Number(deal.value || 0), 0);
  const avgDealSize = openDeals.length > 0 ? pipelineValue / openDeals.length : 0;
  const closedDeals = deals.filter((deal) => deal.stage === "closed").length;
  const winRate = deals.length > 0 ? Math.round((closedDeals / deals.length) * 100) : 0;

  useEffect(() => {
    fetchDeals();
  }, []);

  const fetchDeals = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch("http://localhost:4000/api/deals", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.ok) {
        const data = await response.json();
        setDeals(data);
      }
    } catch (error) {
      console.error("Failed to fetch deals:", error);
    }
  };

  const handleAddDeal = async () => {
    if (!newDeal.clientName.trim() || !newDeal.policyType.trim() || !newDeal.value) {
      toast({ title: "Error", description: "Client name, policy type, and value are required", variant: "destructive" });
      return;
    }

    try {
      const token = localStorage.getItem("token");
      const response = await fetch("http://localhost:4000/api/deals", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(newDeal),
      });

      if (!response.ok) {
        const error = await response.json();
        toast({ title: "Error", description: error.message || "Failed to add deal", variant: "destructive" });
        return;
      }

      setNewDeal({ clientName: "", policyType: "", value: "", priority: "warm", notes: "" });
      setShowAddDialog(false);
      fetchDeals();
    } catch (error) {
      toast({ title: "Error", description: "Failed to add deal", variant: "destructive" });
    }
  };

  const handleMoveStage = async (dealId: string, newStage: string) => {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(`http://localhost:4000/api/deals/${dealId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ stage: newStage }),
      });

      if (response.ok) {
        setDeals((prev) => prev.map((d) => (d.id === dealId ? { ...d, stage: newStage } : d)));
      }
    } catch (error) {
      toast({ title: "Error", description: "Failed to update deal", variant: "destructive" });
    }
  };

  return (
    <AppLayout>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-[22px] font-semibold text-foreground">Deals Pipeline</h1>
          <p className="text-muted-foreground text-[15px]">Track and manage your sales pipeline.</p>
        </div>
        <Button onClick={() => setShowAddDialog(true)}>
          <Plus className="w-4 h-4 mr-2" />
          New Deal
        </Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <Card className="border shadow-sm">
          <CardContent className="p-5">
            <p className="text-[13px] text-muted-foreground">Total Deals</p>
            <p className="text-[22px] font-bold text-foreground">{deals.length}</p>
          </CardContent>
        </Card>
        <Card className="border shadow-sm">
          <CardContent className="p-5">
            <p className="text-[13px] text-muted-foreground">Pipeline Value</p>
            <p className="text-[22px] font-bold text-foreground">${pipelineValue.toLocaleString()}</p>
          </CardContent>
        </Card>
        <Card className="border shadow-sm">
          <CardContent className="p-5">
            <p className="text-[13px] text-muted-foreground">Avg Deal Size</p>
            <p className="text-[22px] font-bold text-foreground">${Math.round(avgDealSize).toLocaleString()}</p>
          </CardContent>
        </Card>
        <Card className="border shadow-sm">
          <CardContent className="p-5">
            <p className="text-[13px] text-muted-foreground">Win Rate</p>
            <p className="text-[22px] font-bold text-success">{winRate}%</p>
          </CardContent>
        </Card>
      </div>

      <div className="overflow-x-auto">
        <div className="flex gap-4 min-w-max pb-4">
          {openStages.map((stage) => {
            const stageDeals = deals.filter((d) => d.stage === stage.id);
            const stageTotal = stageDeals.reduce((sum, deal) => sum + Number(deal.value || 0), 0);
            return (
              <div key={stage.id} className="w-[290px] shrink-0">
                <div className="flex items-center gap-2 mb-3 px-1">
                  <div className="w-2.5 h-2.5 rounded-full" style={{ background: stage.color }} />
                  <span className="text-[14px] font-semibold text-foreground">{stage.name}</span>
                  <Badge variant="secondary" className="ml-auto text-[12px]">{stageDeals.length}</Badge>
                </div>
                <p className="text-[15px] font-semibold text-foreground mb-2 px-1">${stageTotal.toLocaleString()}</p>
                <div className="space-y-3 min-h-[100px]">
                  {stageDeals.length === 0 && (
                    <div className="rounded-lg border border-dashed border-border p-6 text-center text-muted-foreground text-[13px]">No deals</div>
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
                        <Select value={deal.stage} onValueChange={(v) => handleMoveStage(deal.id, v)}>
                          <SelectTrigger className="h-8 text-[13px]"><SelectValue /></SelectTrigger>
                          <SelectContent>
                            {openStages.map((s) => (<SelectItem key={s.id} value={s.id} className="text-[13px]">{s.name}</SelectItem>))}
                            <SelectItem value="closed" className="text-[13px]">Closed</SelectItem>
                          </SelectContent>
                        </Select>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
        <DialogContent className="sm:max-w-[480px]">
          <DialogHeader>
            <DialogTitle className="text-[18px]">New Deal</DialogTitle>
            <DialogDescription>Add a new deal to your pipeline.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label className="text-[15px]">Client Name *</Label>
              <Input
                placeholder=""
                value={newDeal.clientName}
                onChange={(e) => setNewDeal({ ...newDeal, clientName: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label className="text-[15px]">Policy Type *</Label>
              <Input
                placeholder="auto, home, life, etc."
                value={newDeal.policyType}
                onChange={(e) => setNewDeal({ ...newDeal, policyType: e.target.value })}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-[15px]">Deal Value *</Label>
                <Input
                  type="number"
                  placeholder="0"
                  value={newDeal.value}
                  onChange={(e) => setNewDeal({ ...newDeal, value: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label className="text-[15px]">Priority</Label>
                <Select value={newDeal.priority} onValueChange={(v) => setNewDeal({ ...newDeal, priority: v })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="hot">Hot</SelectItem>
                    <SelectItem value="warm">Warm</SelectItem>
                    <SelectItem value="cold">Cold</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label className="text-[15px]">Notes</Label>
              <Textarea
                placeholder="Add any notes about this deal..."
                value={newDeal.notes}
                onChange={(e) => setNewDeal({ ...newDeal, notes: e.target.value })}
                rows={3}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAddDialog(false)}>Cancel</Button>
            <Button onClick={handleAddDeal}>Add Deal</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AppLayout>
  );
};

export default PipelinePage;
