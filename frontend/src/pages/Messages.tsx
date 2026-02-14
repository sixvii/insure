import { useState, useEffect } from "react";
import { AppLayout } from "@/components/AppLayout";
import { EmptyState } from "@/components/EmptyState";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MessageSquare, Send, Mail, Smartphone } from "lucide-react";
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

const MessagesPage = () => {
  const [messages, setMessages] = useState<any[]>([]);
  const [stats, setStats] = useState({ total: 0, sent: 0, read: 0, unread: 0 });
  const [showComposeDialog, setShowComposeDialog] = useState(false);
  const [newMessage, setNewMessage] = useState({
    recipientType: "client",
    recipientEmail: "",
    subject: "",
    content: "",
    type: "email",
  });
  const { toast } = useToast();
  const { user } = useAuth();

  const fetchMessages = async () => {
    try {
      const response = await fetch("http://localhost:4000/api/messages", {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      });
      if (response.ok) {
        const data = await response.json();
        setMessages(data);
      }
    } catch (error) {
      console.error("Error fetching messages:", error);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await fetch("http://localhost:4000/api/messages/stats", {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      });
      if (response.ok) {
        const data = await response.json();
        setStats(data);
      }
    } catch (error) {
      console.error("Error fetching stats:", error);
    }
  };

  useEffect(() => {
    fetchMessages();
    fetchStats();
  }, []);

  const handleSendMessage = async () => {
    if (!newMessage.subject || !newMessage.content) {
      toast({ variant: "destructive", title: "Subject and message content are required" });
      return;
    }

    try {
      const response = await fetch("http://localhost:4000/api/messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify(newMessage),
      });

      if (response.ok) {
        setShowComposeDialog(false);
        setNewMessage({
          recipientType: "client",
          recipientEmail: "",
          subject: "",
          content: "",
          type: "email",
        });
        fetchMessages();
        fetchStats();
      } else {
        const error = await response.json();
        toast({ variant: "destructive", title: error.message || "Failed to send message" });
      }
    } catch (error) {
      toast({ variant: "destructive", title: "Failed to send message" });
    }
  };

  const formatDate = (date: string) => {
    const d = new Date(date);
    const now = new Date();
    const diffMs = now.getTime() - d.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return "Just now";
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return d.toLocaleDateString();
  };

  return (
    <AppLayout>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-[22px] font-semibold text-foreground">Messages</h1>
          <p className="text-muted-foreground text-[15px]">Client messages and communications.</p>
        </div>
        <Button onClick={() => setShowComposeDialog(true)}>
          <Send className="w-4 h-4 mr-2" />
          Compose
        </Button>
      </div>

      {messages.length === 0 ? (
        <EmptyState
          icon={MessageSquare}
          title="No messages yet"
          description="Start communicating with your clients. Click Compose to send your first message."
        />
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 mb-6">
            <Card className="border shadow-sm">
              <CardContent className="p-5 flex items-center gap-4">
                <div className="w-11 h-11 rounded-lg bg-primary/10 flex items-center justify-center">
                  <MessageSquare className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <p className="text-[13px] text-muted-foreground">Total</p>
                  <p className="text-[24px] font-bold text-foreground">{stats.total}</p>
                </div>
              </CardContent>
            </Card>
            <Card className="border shadow-sm">
              <CardContent className="p-5 flex items-center gap-4">
                <div className="w-11 h-11 rounded-lg bg-blue-500/10 flex items-center justify-center">
                  <Send className="w-5 h-5 text-blue-500" />
                </div>
                <div>
                  <p className="text-[13px] text-muted-foreground">Sent</p>
                  <p className="text-[24px] font-bold text-foreground">{stats.sent}</p>
                </div>
              </CardContent>
            </Card>
            <Card className="border shadow-sm">
              <CardContent className="p-5 flex items-center gap-4">
                <div className="w-11 h-11 rounded-lg bg-success/10 flex items-center justify-center">
                  <Mail className="w-5 h-5 text-success" />
                </div>
                <div>
                  <p className="text-[13px] text-muted-foreground">Read</p>
                  <p className="text-[24px] font-bold text-foreground">{stats.read}</p>
                </div>
              </CardContent>
            </Card>
            <Card className="border shadow-sm">
              <CardContent className="p-5 flex items-center gap-4">
                <div className="w-11 h-11 rounded-lg bg-warning/10 flex items-center justify-center">
                  <MessageSquare className="w-5 h-5 text-warning" />
                </div>
                <div>
                  <p className="text-[13px] text-muted-foreground">Unread</p>
                  <p className="text-[24px] font-bold text-foreground">{stats.unread}</p>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-3">
            {messages.map((msg) => {
              const isSent = msg.senderId._id === user?.id;
              return (
                <Card key={msg._id} className="border shadow-sm">
                  <CardContent className="p-5">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-3">
                        {msg.type === "email" && <Mail className="w-4 h-4 text-muted-foreground" />}
                        {msg.type === "sms" && <Smartphone className="w-4 h-4 text-muted-foreground" />}
                        {msg.type === "internal" && <MessageSquare className="w-4 h-4 text-muted-foreground" />}
                        <div>
                          <p className="text-[15px] font-semibold text-foreground">{msg.subject}</p>
                          <p className="text-[13px] text-muted-foreground">
                            {isSent ? "To: " : "From: "}
                            {isSent
                              ? msg.recipientEmail || msg.recipientId?.name || "Unknown"
                              : msg.senderId.name}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge
                          variant={msg.status === "read" ? "default" : msg.status === "sent" ? "secondary" : "outline"}
                          className="text-[11px] capitalize"
                        >
                          {msg.status}
                        </Badge>
                        <span className="text-[12px] text-muted-foreground">{formatDate(msg.createdAt)}</span>
                      </div>
                    </div>
                    <p className="text-[14px] text-foreground/80 line-clamp-2">{msg.content}</p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </>
      )}

      <Dialog open={showComposeDialog} onOpenChange={setShowComposeDialog}>
        <DialogContent className="sm:max-w-[550px]">
          <DialogHeader>
            <DialogTitle>Compose Message</DialogTitle>
            <DialogDescription>Send a message to a client or team member</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="type">Message Type</Label>
                <Select
                  value={newMessage.type}
                  onValueChange={(value) => setNewMessage({ ...newMessage, type: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="email">Email</SelectItem>
                    <SelectItem value="sms">SMS</SelectItem>
                    <SelectItem value="internal">Internal</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="recipientType">Recipient Type</Label>
                <Select
                  value={newMessage.recipientType}
                  onValueChange={(value) => setNewMessage({ ...newMessage, recipientType: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="client">Client</SelectItem>
                    <SelectItem value="user">Team Member</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="recipientEmail">Recipient Email</Label>
              <Input
                id="recipientEmail"
                value={newMessage.recipientEmail}
                onChange={(e) => setNewMessage({ ...newMessage, recipientEmail: e.target.value })}
                placeholder="Enter recipient email address"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="subject">Subject</Label>
              <Input
                id="subject"
                value={newMessage.subject}
                onChange={(e) => setNewMessage({ ...newMessage, subject: e.target.value })}
                placeholder="Enter message subject"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="content">Message</Label>
              <Textarea
                id="content"
                value={newMessage.content}
                onChange={(e) => setNewMessage({ ...newMessage, content: e.target.value })}
                placeholder="Type your message here..."
                rows={6}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowComposeDialog(false)}>
              Cancel
            </Button>
            <Button onClick={handleSendMessage}>
              <Send className="w-4 h-4 mr-2" />
              Send Message
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AppLayout>
  );
};

export default MessagesPage;
