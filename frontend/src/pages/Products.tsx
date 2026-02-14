import { useState, useEffect, useCallback } from "react";
import { AppLayout } from "@/components/AppLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/EmptyState";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/contexts/AuthContext";
import { Package, Pencil, Trash2, Plus, Shield, Briefcase, TrendingUp, Calculator } from "lucide-react";

type ProductType = "Life" | "Auto" | "Health" | "Business" | "Workers Comp";

interface Product {
  _id: string;
  name: string;
  carrierId?: string;
  carrierName: string;
  type: ProductType;
  description?: string;
  monthlyPremium?: number;
  annualPremium?: number;
  commissionRate?: number;
  coverageDetails?: string;
  status: "active" | "inactive";
}

const typeColors: Record<ProductType, string> = {
  Life: "bg-blue-100 text-blue-800",
  Auto: "bg-green-100 text-green-800",
  Health: "bg-red-100 text-red-800",
  Business: "bg-purple-100 text-purple-800",
  "Workers Comp": "bg-yellow-100 text-yellow-800",
};

const ProductsPage = () => {
  const { token } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [filterType, setFilterType] = useState<ProductType | "all">("all");
  const [newProduct, setNewProduct] = useState({
    name: "",
    carrierId: "",
    carrierName: "",
    type: "Life" as ProductType,
    description: "",
    monthlyPremium: 0,
    annualPremium: 0,
    commissionRate: 0,
    coverageDetails: "",
    status: "active" as "active" | "inactive",
  });

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 0,
    }).format(value);
  };

  const productTypeSummary = [
    { types: ["Life"], label: "Life Insurance", icon: Shield },
    { types: ["Health"], label: "Wealth Management", icon: TrendingUp },
    { types: ["Business", "Workers Comp"], label: "Business Solutions", icon: Briefcase },
    { types: ["Auto"], label: "Investment", icon: Calculator },
  ];

  const fetchProducts = useCallback(async () => {
    try {
      setLoading(true);
      const headers = { Authorization: `Bearer ${token}` };
      const response = await fetch("http://localhost:4000/api/products", { headers });
      if (response.ok) {
        setProducts(await response.json());
      }
    } catch (error) {
      console.error("Error fetching products:", error);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    if (token) {
      fetchProducts();
    }
  }, [token, fetchProducts]);

  const handleAddProduct = async () => {
    try {
      const headers = {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      };
      const response = await fetch("http://localhost:4000/api/products", {
        method: "POST",
        headers,
        body: JSON.stringify(newProduct),
      });

      if (response.ok) {
        setIsAddDialogOpen(false);
        setNewProduct({
          name: "",
          carrierId: "",
          carrierName: "",
          type: "Life",
          description: "",
          monthlyPremium: 0,
          annualPremium: 0,
          commissionRate: 0,
          coverageDetails: "",
          status: "active",
        });
        await fetchProducts();
      }
    } catch (error) {
      console.error("Error adding product:", error);
    }
  };

  const handleEditProduct = async () => {
    if (!editingProduct) return;
    try {
      const headers = {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      };
      const response = await fetch(`http://localhost:4000/api/products/${editingProduct._id}`, {
        method: "PUT",
        headers,
        body: JSON.stringify(editingProduct),
      });

      if (response.ok) {
        setIsEditDialogOpen(false);
        setEditingProduct(null);
        await fetchProducts();
      }
    } catch (error) {
      console.error("Error updating product:", error);
    }
  };

  const handleDeleteProduct = async (id: string) => {
    if (!confirm("Are you sure you want to delete this product?")) return;
    try {
      const headers = { Authorization: `Bearer ${token}` };
      const response = await fetch(`http://localhost:4000/api/products/${id}`, {
        method: "DELETE",
        headers,
      });

      if (response.ok) {
        await fetchProducts();
      }
    } catch (error) {
      console.error("Error deleting product:", error);
    }
  };

  if (loading) {
    return (
      <AppLayout>
        <div className="p-6 text-center">Loading products...</div>
      </AppLayout>
    );
  }

  const filteredProducts = filterType === "all" ? products : products.filter((p) => p.type === filterType);

  return (
    <AppLayout>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-[22px] font-semibold text-foreground">Products</h1>
          <p className="text-muted-foreground text-[15.5px]">Available insurance products from carriers.</p>
        </div>
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="w-4 h-4" />
              Add Product
            </Button>
          </DialogTrigger>
          <DialogContent className="max-h-screen overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Add New Product</DialogTitle>
              <DialogDescription>Create a new insurance product offering.</DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="name">Product Name *</Label>
                <Input
                  id="name"
                  value={newProduct.name}
                  onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
                  placeholder="e.g., Term Life 20"
                />
              </div>
              <div>
                <Label htmlFor="carrier">Carrier Name *</Label>
                <Input
                  id="carrier"
                  value={newProduct.carrierName}
                  onChange={(e) => setNewProduct({ ...newProduct, carrierName: e.target.value })}
                  placeholder="e.g., MetLife"
                />
              </div>
              <div>
                <Label htmlFor="type">Product Type *</Label>
                <Select value={newProduct.type} onValueChange={(value) => setNewProduct({ ...newProduct, type: value as ProductType })}>
                  <SelectTrigger id="type">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Life">Life</SelectItem>
                    <SelectItem value="Auto">Auto</SelectItem>
                    <SelectItem value="Health">Health</SelectItem>
                    <SelectItem value="Business">Business</SelectItem>
                    <SelectItem value="Workers Comp">Workers Comp</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={newProduct.description}
                  onChange={(e) => setNewProduct({ ...newProduct, description: e.target.value })}
                  placeholder="Product description and details"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="monthly">Monthly Premium</Label>
                  <Input
                    id="monthly"
                    type="number"
                    value={newProduct.monthlyPremium}
                    onChange={(e) => setNewProduct({ ...newProduct, monthlyPremium: parseFloat(e.target.value) || 0 })}
                    step="0.01"
                  />
                </div>
                <div>
                  <Label htmlFor="annual">Annual Premium</Label>
                  <Input
                    id="annual"
                    type="number"
                    value={newProduct.annualPremium}
                    onChange={(e) => setNewProduct({ ...newProduct, annualPremium: parseFloat(e.target.value) || 0 })}
                    step="0.01"
                  />
                </div>
              </div>
              <div>
                <Label htmlFor="commission">Commission Rate (%)</Label>
                <Input
                  id="commission"
                  type="number"
                  value={newProduct.commissionRate}
                  onChange={(e) => setNewProduct({ ...newProduct, commissionRate: parseFloat(e.target.value) || 0 })}
                  step="0.1"
                />
              </div>
              <div>
                <Label htmlFor="coverage">Coverage Details</Label>
                <Textarea
                  id="coverage"
                  value={newProduct.coverageDetails}
                  onChange={(e) => setNewProduct({ ...newProduct, coverageDetails: e.target.value })}
                  placeholder="Coverage details and exclusions"
                />
              </div>
              <div>
                <Label htmlFor="status">Status</Label>
                <Select value={newProduct.status} onValueChange={(value) => setNewProduct({ ...newProduct, status: value as "active" | "inactive" })}>
                  <SelectTrigger id="status">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="inactive">Inactive</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button onClick={handleAddProduct} className="w-full">
                Add Product
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {productTypeSummary.map((summary) => {
          const count = products.filter((p) => summary.types.includes(p.type)).length;
          return (
            <Card key={summary.label} className="border shadow-sm">
              <CardContent className="p-4 flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <summary.icon className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <p className="text-[18px] font-semibold text-foreground">{count}</p>
                  <p className="text-[12.5px] text-muted-foreground">{summary.label}</p>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Filter */}
      <div className="mb-4 flex gap-2 overflow-x-auto pb-2">
        <Button
          variant={filterType === "all" ? "default" : "outline"}
          size="sm"
          onClick={() => setFilterType("all")}
        >
          All
        </Button>
        {(["Life", "Auto", "Health", "Business", "Workers Comp"] as const).map((type) => (
          <Button
            key={type}
            variant={filterType === type ? "default" : "outline"}
            size="sm"
            onClick={() => setFilterType(type)}
          >
            {type}
          </Button>
        ))}
      </div>

      {filteredProducts.length === 0 ? (
        <EmptyState
          icon={Package}
          title="No products available"
          description="Connect with carriers to access their insurance products and start building quotes for clients."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredProducts.map((product) => (
            <Card
              key={product._id}
              className="border shadow-sm hover:shadow-md transition-shadow cursor-pointer group"
              onClick={() => {
                setEditingProduct(product);
                setIsEditDialogOpen(true);
              }}
            >
              <CardContent className="p-6 space-y-4">
                <div className="flex items-start justify-between">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                    <Package className="w-4 h-4 text-primary" />
                  </div>
                  <Badge className={`text-[11px] ${typeColors[product.type]}`}>{product.type}</Badge>
                </div>
                <div>
                  <p className="text-[16px] font-semibold text-foreground">{product.name}</p>
                  <p className="text-[13.5px] text-muted-foreground">{product.description || product.carrierName}</p>
                </div>
                <div className="border-t border-border pt-4 flex items-center justify-between text-[13px]">
                  <div>
                    <p className="text-muted-foreground">Price</p>
                    <p className="text-[15px] font-semibold text-foreground">
                      {formatCurrency(Number(product.monthlyPremium || product.annualPremium || 0))}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-muted-foreground">Commission</p>
                    <p className="text-[15px] font-semibold text-foreground">{product.commissionRate || 0}%</p>
                  </div>
                </div>
                <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setEditingProduct(product);
                      setIsEditDialogOpen(true);
                    }}
                    className="p-1.5 hover:bg-gray-100 rounded"
                  >
                    <Pencil className="w-4 h-4 text-blue-500" />
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteProduct(product._id);
                    }}
                    className="p-1.5 hover:bg-gray-100 rounded"
                  >
                    <Trash2 className="w-4 h-4 text-red-500" />
                  </button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Edit Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-h-screen overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Product</DialogTitle>
            <DialogDescription>Update product information and pricing.</DialogDescription>
          </DialogHeader>
          {editingProduct && (
            <div className="space-y-4">
              <div>
                <Label htmlFor="edit-name">Product Name *</Label>
                <Input
                  id="edit-name"
                  value={editingProduct.name}
                  onChange={(e) => setEditingProduct({ ...editingProduct, name: e.target.value })}
                />
              </div>
              <div>
                <Label htmlFor="edit-carrier">Carrier Name *</Label>
                <Input
                  id="edit-carrier"
                  value={editingProduct.carrierName}
                  onChange={(e) => setEditingProduct({ ...editingProduct, carrierName: e.target.value })}
                />
              </div>
              <div>
                <Label htmlFor="edit-type">Product Type *</Label>
                <Select
                  value={editingProduct.type}
                  onValueChange={(value) => setEditingProduct({ ...editingProduct, type: value as ProductType })}
                >
                  <SelectTrigger id="edit-type">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Life">Life</SelectItem>
                    <SelectItem value="Auto">Auto</SelectItem>
                    <SelectItem value="Health">Health</SelectItem>
                    <SelectItem value="Business">Business</SelectItem>
                    <SelectItem value="Workers Comp">Workers Comp</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="edit-description">Description</Label>
                <Textarea
                  id="edit-description"
                  value={editingProduct.description || ""}
                  onChange={(e) => setEditingProduct({ ...editingProduct, description: e.target.value })}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="edit-monthly">Monthly Premium</Label>
                  <Input
                    id="edit-monthly"
                    type="number"
                    value={editingProduct.monthlyPremium || 0}
                    onChange={(e) => setEditingProduct({ ...editingProduct, monthlyPremium: parseFloat(e.target.value) || 0 })}
                    step="0.01"
                  />
                </div>
                <div>
                  <Label htmlFor="edit-annual">Annual Premium</Label>
                  <Input
                    id="edit-annual"
                    type="number"
                    value={editingProduct.annualPremium || 0}
                    onChange={(e) => setEditingProduct({ ...editingProduct, annualPremium: parseFloat(e.target.value) || 0 })}
                    step="0.01"
                  />
                </div>
              </div>
              <div>
                <Label htmlFor="edit-commission">Commission Rate (%)</Label>
                <Input
                  id="edit-commission"
                  type="number"
                  value={editingProduct.commissionRate || 0}
                  onChange={(e) => setEditingProduct({ ...editingProduct, commissionRate: parseFloat(e.target.value) || 0 })}
                  step="0.1"
                />
              </div>
              <div>
                <Label htmlFor="edit-coverage">Coverage Details</Label>
                <Textarea
                  id="edit-coverage"
                  value={editingProduct.coverageDetails || ""}
                  onChange={(e) => setEditingProduct({ ...editingProduct, coverageDetails: e.target.value })}
                />
              </div>
              <div>
                <Label htmlFor="edit-status">Status</Label>
                <Select
                  value={editingProduct.status}
                  onValueChange={(value) => setEditingProduct({ ...editingProduct, status: value as "active" | "inactive" })}
                >
                  <SelectTrigger id="edit-status">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="inactive">Inactive</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button onClick={handleEditProduct} className="w-full">
                Save Changes
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </AppLayout>
  );
};

export default ProductsPage;
