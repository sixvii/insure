import { useState, useEffect, useCallback } from "react";
import { AppLayout } from "@/components/AppLayout";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/EmptyState";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/contexts/AuthContext";
import { Building2, Pencil, Trash2, Plus } from "lucide-react";

interface Carrier {
  _id: string;
  name: string;
  productsAvailable: number;
  commissionsRate?: number;
  contact?: string;
  phone?: string;
  email?: string;
  website?: string;
  notes?: string;
  status: "active" | "inactive";
}

const CarriersPage = () => {
  const { token } = useAuth();
  const [carriers, setCarriers] = useState<Carrier[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editingCarrier, setEditingCarrier] = useState<Carrier | null>(null);
  const [newCarrier, setNewCarrier] = useState({
    name: "",
    productsAvailable: 0,
    commissionsRate: 0,
    contact: "",
    phone: "",
    email: "",
    website: "",
    notes: "",
    status: "active" as const,
  });

  const fetchCarriers = useCallback(async () => {
    try {
      setLoading(true);
      const headers = { Authorization: `Bearer ${token}` };
      const response = await fetch("http://localhost:4000/api/carriers", { headers });
      if (response.ok) {
        setCarriers(await response.json());
      }
    } catch (error) {
      console.error("Error fetching carriers:", error);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    if (token) {
      fetchCarriers();
    }
  }, [token, fetchCarriers]);

  const handleAddCarrier = async () => {
    try {
      const headers = {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      };
      const response = await fetch("http://localhost:4000/api/carriers", {
        method: "POST",
        headers,
        body: JSON.stringify(newCarrier),
      });

      if (response.ok) {
        setIsAddDialogOpen(false);
        setNewCarrier({
          name: "",
          productsAvailable: 0,
          commissionsRate: 0,
          contact: "",
          phone: "",
          email: "",
          website: "",
          notes: "",
          status: "active",
        });
        await fetchCarriers();
      }
    } catch (error) {
      console.error("Error adding carrier:", error);
    }
  };

  const handleEditCarrier = async () => {
    if (!editingCarrier) return;
    try {
      const headers = {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      };
      const response = await fetch(`http://localhost:4000/api/carriers/${editingCarrier._id}`, {
        method: "PUT",
        headers,
        body: JSON.stringify(editingCarrier),
      });

      if (response.ok) {
        setIsEditDialogOpen(false);
        setEditingCarrier(null);
        await fetchCarriers();
      }
    } catch (error) {
      console.error("Error updating carrier:", error);
    }
  };

  const handleDeleteCarrier = async (id: string) => {
    if (!confirm("Are you sure you want to delete this carrier?")) return;
    try {
      const headers = { Authorization: `Bearer ${token}` };
      const response = await fetch(`http://localhost:4000/api/carriers/${id}`, {
        method: "DELETE",
        headers,
      });

      if (response.ok) {
        await fetchCarriers();
      }
    } catch (error) {
      console.error("Error deleting carrier:", error);
    }
  };

  if (loading) {
    return (
      <AppLayout>
        <div className="p-6 text-center">Loading carriers...</div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-[22px] font-semibold text-foreground">Carrier Access</h1>
          <p className="text-muted-foreground text-[15px]">Manage your carrier partnerships.</p>
        </div>
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="w-4 h-4" />
              Add Carrier
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add New Carrier</DialogTitle>
              <DialogDescription>Add a new insurance carrier to your network.</DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="name">Carrier Name *</Label>
                <Input
                  id="name"
                  value={newCarrier.name}
                  onChange={(e) => setNewCarrier({ ...newCarrier, name: e.target.value })}
                  placeholder="e.g., MetLife"
                />
              </div>
              <div>
                <Label htmlFor="products">Products Available</Label>
                <Input
                  id="products"
                  type="number"
                  value={newCarrier.productsAvailable}
                  onChange={(e) => setNewCarrier({ ...newCarrier, productsAvailable: parseInt(e.target.value) || 0 })}
                />
              </div>
              <div>
                <Label htmlFor="commission">Commission Rate (%)</Label>
                <Input
                  id="commission"
                  type="number"
                  value={newCarrier.commissionsRate}
                  onChange={(e) => setNewCarrier({ ...newCarrier, commissionsRate: parseFloat(e.target.value) || 0 })}
                  step="0.1"
                />
              </div>
              <div>
                <Label htmlFor="contact">Contact Person</Label>
                <Input
                  id="contact"
                  value={newCarrier.contact}
                  onChange={(e) => setNewCarrier({ ...newCarrier, contact: e.target.value })}
                />
              </div>
              <div>
                <Label htmlFor="phone">Phone</Label>
                <Input
                  id="phone"
                  value={newCarrier.phone}
                  onChange={(e) => setNewCarrier({ ...newCarrier, phone: e.target.value })}
                />
              </div>
              <div>
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={newCarrier.email}
                  onChange={(e) => setNewCarrier({ ...newCarrier, email: e.target.value })}
                />
              </div>
              <div>
                <Label htmlFor="website">Website</Label>
                <Input
                  id="website"
                  value={newCarrier.website}
                  onChange={(e) => setNewCarrier({ ...newCarrier, website: e.target.value })}
                />
              </div>
              <div>
                <Label htmlFor="notes">Notes</Label>
                <Textarea
                  id="notes"
                  value={newCarrier.notes}
                  onChange={(e) => setNewCarrier({ ...newCarrier, notes: e.target.value })}
                />
              </div>
              <div>
                <Label htmlFor="status">Status</Label>
                <Select value={newCarrier.status} onValueChange={(value) => setNewCarrier({ ...newCarrier, status: value as "active" | "inactive" })}>
                  <SelectTrigger id="status">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="inactive">Inactive</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button onClick={handleAddCarrier} className="w-full">
                Add Carrier
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {carriers.length === 0 ? (
        <EmptyState
          icon={Building2}
          title="No carriers connected"
          description="Connect with insurance carriers to access their products and start selling policies."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {carriers.map((carrier) => (
            <Card
              key={carrier._id}
              className="border shadow-sm hover:shadow-md transition-shadow cursor-pointer group"
              onClick={() => {
                setEditingCarrier(carrier);
                setIsEditDialogOpen(true);
              }}
            >
              <CardContent className="p-5">
                <div className="flex items-start justify-between mb-3">
                  <div className="w-11 h-11 rounded-lg bg-primary/10 flex items-center justify-center">
                    <Building2 className="w-5 h-5 text-primary" />
                  </div>
                  <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setEditingCarrier(carrier);
                        setIsEditDialogOpen(true);
                      }}
                      className="p-1.5 hover:bg-gray-100 rounded"
                    >
                      <Pencil className="w-4 h-4 text-blue-500" />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteCarrier(carrier._id);
                      }}
                      className="p-1.5 hover:bg-gray-100 rounded"
                    >
                      <Trash2 className="w-4 h-4 text-red-500" />
                    </button>
                  </div>
                </div>
                <p className="text-[15px] font-semibold text-foreground">{carrier.name}</p>
                <p className="text-[13px] text-muted-foreground">{carrier.productsAvailable} products available</p>
                {carrier.commissionsRate && <p className="text-[12px] text-muted-foreground">{carrier.commissionsRate}% commission</p>}
                <div className="mt-2 inline-block px-2.5 py-1 rounded text-[12px] font-medium bg-green-100 text-green-800">
                  {carrier.status === "active" ? "Active" : "Inactive"}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Edit Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Carrier</DialogTitle>
            <DialogDescription>Update carrier information and partnership details.</DialogDescription>
          </DialogHeader>
          {editingCarrier && (
            <div className="space-y-4">
              <div>
                <Label htmlFor="edit-name">Carrier Name *</Label>
                <Input
                  id="edit-name"
                  value={editingCarrier.name}
                  onChange={(e) => setEditingCarrier({ ...editingCarrier, name: e.target.value })}
                />
              </div>
              <div>
                <Label htmlFor="edit-products">Products Available</Label>
                <Input
                  id="edit-products"
                  type="number"
                  value={editingCarrier.productsAvailable}
                  onChange={(e) => setEditingCarrier({ ...editingCarrier, productsAvailable: parseInt(e.target.value) || 0 })}
                />
              </div>
              <div>
                <Label htmlFor="edit-commission">Commission Rate (%)</Label>
                <Input
                  id="edit-commission"
                  type="number"
                  value={editingCarrier.commissionsRate || 0}
                  onChange={(e) => setEditingCarrier({ ...editingCarrier, commissionsRate: parseFloat(e.target.value) || 0 })}
                  step="0.1"
                />
              </div>
              <div>
                <Label htmlFor="edit-contact">Contact Person</Label>
                <Input
                  id="edit-contact"
                  value={editingCarrier.contact || ""}
                  onChange={(e) => setEditingCarrier({ ...editingCarrier, contact: e.target.value })}
                />
              </div>
              <div>
                <Label htmlFor="edit-phone">Phone</Label>
                <Input
                  id="edit-phone"
                  value={editingCarrier.phone || ""}
                  onChange={(e) => setEditingCarrier({ ...editingCarrier, phone: e.target.value })}
                />
              </div>
              <div>
                <Label htmlFor="edit-email">Email</Label>
                <Input
                  id="edit-email"
                  type="email"
                  value={editingCarrier.email || ""}
                  onChange={(e) => setEditingCarrier({ ...editingCarrier, email: e.target.value })}
                />
              </div>
              <div>
                <Label htmlFor="edit-website">Website</Label>
                <Input
                  id="edit-website"
                  value={editingCarrier.website || ""}
                  onChange={(e) => setEditingCarrier({ ...editingCarrier, website: e.target.value })}
                />
              </div>
              <div>
                <Label htmlFor="edit-notes">Notes</Label>
                <Textarea
                  id="edit-notes"
                  value={editingCarrier.notes || ""}
                  onChange={(e) => setEditingCarrier({ ...editingCarrier, notes: e.target.value })}
                />
              </div>
              <div>
                <Label htmlFor="edit-status">Status</Label>
                <Select value={editingCarrier.status} onValueChange={(value) => setEditingCarrier({ ...editingCarrier, status: value as "active" | "inactive" })}>
                  <SelectTrigger id="edit-status">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="inactive">Inactive</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button onClick={handleEditCarrier} className="w-full">
                Save Changes
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </AppLayout>
  );
};

export default CarriersPage;
