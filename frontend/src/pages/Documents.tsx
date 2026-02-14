import { useState, useEffect } from "react";
import { AppLayout } from "@/components/AppLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/EmptyState";
import { FileText, Upload, Download, Trash2, Plus } from "lucide-react";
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

const DocumentsPage = () => {
  const [documents, setDocuments] = useState<any[]>([]);
  const [showUploadDialog, setShowUploadDialog] = useState(false);
  const [uploadMode, setUploadMode] = useState<"file" | "url">("file"); // "file" or "url"
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [newDocument, setNewDocument] = useState({
    clientName: "",
    documentType: "",
    fileName: "",
    fileUrl: "",
    fileSize: 0,
    category: "other",
    description: "",
  });
  const { toast } = useToast();
  const { user } = useAuth();

  const fetchDocuments = async () => {
    try {
      const response = await fetch("http://localhost:4000/api/documents", {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      });
      if (response.ok) {
        const data = await response.json();
        setDocuments(data);
      }
    } catch (error) {
      console.error("Error fetching documents:", error);
    }
  };

  useEffect(() => {
    fetchDocuments();
  }, []);

  const handleFileUploadToServer = async (file: File) => {
    const formData = new FormData();
    formData.append("file", file);

    const response = await fetch("http://localhost:4000/api/documents/upload", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
      body: formData,
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || "Failed to upload file");
    }

    const data = await response.json();
    return data;
  };

  const handleAddDocument = async () => {
    if (!newDocument.clientName || !newDocument.documentType) {
      toast({ variant: "destructive", title: "Client name and document type are required" });
      return;
    }

    try {
      setIsUploading(true);
      let fileUrl = newDocument.fileUrl;
      let fileName = newDocument.fileName;
      let fileSize = newDocument.fileSize;

      // If uploading from device, upload file first
      if (uploadMode === "file" && selectedFile) {
        const uploadedFile = await handleFileUploadToServer(selectedFile);
        fileUrl = uploadedFile.fileUrl;
        fileName = uploadedFile.fileName;
        fileSize = uploadedFile.fileSize;
      }

      if (!fileUrl) {
        toast({ variant: "destructive", title: "File URL is required" });
        setIsUploading(false);
        return;
      }

      const response = await fetch("http://localhost:4000/api/documents", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify({
          ...newDocument,
          fileUrl,
          fileName,
          fileSize,
        }),
      });

      if (response.ok) {
        setShowUploadDialog(false);
        setSelectedFile(null);
        setUploadMode("file");
        setNewDocument({
          clientName: "",
          documentType: "",
          fileName: "",
          fileUrl: "",
          fileSize: 0,
          category: "other",
          description: "",
        });
        fetchDocuments();
      } else {
        const error = await response.json();
        toast({ variant: "destructive", title: error.message || "Failed to save document" });
      }
    } catch (error) {
      toast({ variant: "destructive", title: error instanceof Error ? error.message : "Failed to upload document" });
    } finally {
      setIsUploading(false);
    }
  };

  const handleDeleteDocument = async (docId: string) => {
    try {
      const response = await fetch(`http://localhost:4000/api/documents/${docId}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      });

      if (response.ok) {
        fetchDocuments();
      } else {
        toast({ variant: "destructive", title: "Failed to delete document" });
      }
    } catch (error) {
      toast({ variant: "destructive", title: "Failed to delete document" });
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + " " + sizes[i];
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString();
  };

  return (
    <AppLayout>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-[22px] font-semibold text-foreground">Documents</h1>
          <p className="text-muted-foreground text-[15px]">Manage client and policy documents.</p>
        </div>
        <Button onClick={() => setShowUploadDialog(true)}>
          <Plus className="w-4 h-4 mr-2" />
          Upload Document
        </Button>
      </div>

      {documents.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="No documents uploaded"
          description="Start uploading client documents, policies, and important paperwork. All documents will be organized and easily accessible."
        />
      ) : (
        <div className="space-y-3">
          {documents.map((doc) => (
            <Card key={doc.id} className="border shadow-sm">
              <CardContent className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-start gap-3 flex-1">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                    <FileText className="w-5 h-5 text-primary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[15px] font-semibold text-foreground truncate">{doc.fileName}</p>
                    <p className="text-[13px] text-muted-foreground">{doc.clientName}</p>
                    <div className="flex items-center gap-2 mt-2">
                      <Badge variant="outline" className="text-[11px]">
                        {doc.documentType}
                      </Badge>
                      <Badge variant="secondary" className="text-[11px] capitalize">
                        {doc.category}
                      </Badge>
                      {doc.status === "expired" && (
                        <Badge variant="destructive" className="text-[11px]">
                          Expired
                        </Badge>
                      )}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-[13px] text-muted-foreground">{formatFileSize(doc.fileSize)}</span>
                  <span className="text-[13px] text-muted-foreground">{formatDate(doc.uploadedAt)}</span>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => window.open(doc.fileUrl, "_blank")}
                    title="Download"
                  >
                    <Download className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleDeleteDocument(doc.id)}
                    title="Delete"
                  >
                    <Trash2 className="w-4 h-4 text-destructive" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={showUploadDialog} onOpenChange={setShowUploadDialog}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Upload Document</DialogTitle>
            <DialogDescription>Add a new document to your library</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="clientName">Client Name *</Label>
              <Input
                id="clientName"
                value={newDocument.clientName}
                onChange={(e) => setNewDocument({ ...newDocument, clientName: e.target.value })}
                placeholder="Enter client name"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="documentType">Document Type *</Label>
              <Input
                id="documentType"
                value={newDocument.documentType}
                onChange={(e) => setNewDocument({ ...newDocument, documentType: e.target.value })}
                placeholder="e.g., Policy, Claim Form, Invoice"
              />
            </div>
            <div className="space-y-2">
              <Label>Upload Method</Label>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant={uploadMode === "file" ? "default" : "outline"}
                  onClick={() => setUploadMode("file")}
                  className="flex-1"
                >
                  Upload from Device
                </Button>
                <Button
                  size="sm"
                  variant={uploadMode === "url" ? "default" : "outline"}
                  onClick={() => setUploadMode("url")}
                  className="flex-1"
                >
                  Paste URL
                </Button>
              </div>
            </div>
            {uploadMode === "file" ? (
              <div className="space-y-2">
                <Label htmlFor="fileInput">Choose File *</Label>
                <input
                  id="fileInput"
                  type="file"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      setSelectedFile(file);
                      setNewDocument({ ...newDocument, fileName: file.name, fileSize: file.size });
                    }
                  }}
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                />
                {selectedFile && (
                  <p className="text-[12px] text-muted-foreground">
                    Selected: {selectedFile.name} ({(selectedFile.size / 1024).toFixed(2)} KB)
                  </p>
                )}
              </div>
            ) : (
              <div className="space-y-2">
                <Label htmlFor="fileUrl">File URL *</Label>
                <Input
                  id="fileUrl"
                  value={newDocument.fileUrl}
                  onChange={(e) => setNewDocument({ ...newDocument, fileUrl: e.target.value })}
                  placeholder="Enter document URL"
                />
              </div>
            )}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="category">Category</Label>
                <Select
                  value={newDocument.category}
                  onValueChange={(value) => setNewDocument({ ...newDocument, category: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="policy">Policy</SelectItem>
                    <SelectItem value="client">Client</SelectItem>
                    <SelectItem value="claim">Claim</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">Description (optional)</Label>
              <Textarea
                id="description"
                value={newDocument.description}
                onChange={(e) => setNewDocument({ ...newDocument, description: e.target.value })}
                placeholder="Add document notes..."
                rows={3}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowUploadDialog(false)} disabled={isUploading}>
              Cancel
            </Button>
            <Button onClick={handleAddDocument} disabled={isUploading}>
              <Upload className="w-4 h-4 mr-2" />
              {isUploading ? "Uploading..." : "Upload Document"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AppLayout>
  );
};

export default DocumentsPage;
