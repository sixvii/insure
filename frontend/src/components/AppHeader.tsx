import { useState, useEffect } from "react";
import { Search, Plus, Bell, AlertCircle, Mail, Trash2, Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { UserMenu } from "@/components/UserMenu";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { useToast } from "@/hooks/use-toast";
import { apiUrl } from "@/lib/api";
import { MobileSidebarNav } from "@/components/AppSidebar";

interface Notification {
  id: string;
  type: "message" | "security";
  title: string;
  description?: string;
  timestamp: string;
  severity?: string;
  isRead?: boolean;
}

export function AppHeader() {
  const [searchQuery, setSearchQuery] = useState("");
  const [addClientOpen, setAddClientOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loadingNotifications, setLoadingNotifications] = useState(false);
  const [newClient, setNewClient] = useState({ name: "", email: "", phone: "", type: "individual" });
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const { toast } = useToast();

  // Fetch notifications
  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        setLoadingNotifications(true);
        const token = localStorage.getItem("token");
        
        // Fetch messages
        const messagesRes = await fetch(apiUrl("/api/messages"), {
          headers: { Authorization: `Bearer ${token}` },
        });
        const messages = messagesRes.ok ? await messagesRes.json() : [];
        
        // Fetch security events
        const eventsRes = await fetch(apiUrl("/api/security/events"), {
          headers: { Authorization: `Bearer ${token}` },
        });
        const events = eventsRes.ok ? await eventsRes.json() : [];
        
        // Combine and sort by timestamp
        const combined: Notification[] = [
          ...messages.slice(0, 5).map((m: any) => ({
            id: m._id,
            type: "message",
            title: `Message from ${m.senderName || "User"}`,
            description: m.content?.substring(0, 50),
            timestamp: m.createdAt,
            isRead: m.isRead,
          })),
          ...events.slice(0, 5).map((e: any) => ({
            id: e.id,
            type: "security",
            title: e.title,
            severity: e.severity,
            timestamp: e.createdAt,
          })),
        ];
        
        setNotifications(combined.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()));
        setUnreadCount(messages.filter((m: any) => !m.isRead).length + events.length);
      } catch (error) {
        console.error("Failed to fetch notifications:", error);
      } finally {
        setLoadingNotifications(false);
      }
    };

    if (notificationsOpen) {
      fetchNotifications();
    }
  }, [notificationsOpen]);

  const handleClearNotification = async (id: string, type: string) => {
    if (type === "message") {
      try {
        const token = localStorage.getItem("token");
        await fetch(apiUrl(`/api/messages/${id}`), {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` },
        });
        setNotifications(notifications.filter(n => n.id !== id));
        setUnreadCount(Math.max(0, unreadCount - 1));
      } catch (error) {
        console.error("Failed to delete notification:", error);
      }
    }
  };

  const handleAddClient = async () => {
    if (!newClient.name.trim()) {
      toast({ title: "Error", description: "Client name is required", variant: "destructive" });
      return;
    }

    try {
      const token = localStorage.getItem("token");
      const response = await fetch(apiUrl("/api/clients"), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(newClient),
      });

      if (!response.ok) {
        const error = await response.json();
        toast({ title: "Error", description: error.message || "Failed to add client", variant: "destructive" });
        return;
      }

      setNewClient({ name: "", email: "", phone: "", type: "individual" });
      setAddClientOpen(false);
      
      // Dispatch custom event to notify client list to refresh
      window.dispatchEvent(new CustomEvent("clientAdded"));
    } catch (error) {
      toast({ title: "Error", description: "Failed to add client", variant: "destructive" });
    }
  };

  return (
    <>
      <Sheet open={mobileNavOpen} onOpenChange={setMobileNavOpen}>
        <SheetContent side="left" className="w-[85vw] max-w-xs p-0">
          <div className="border-b px-4 py-4">
            <div className="text-[16px] font-semibold">Menu</div>
            <div className="text-[12px] text-muted-foreground">Navigate sections</div>
          </div>
          <div className="px-2 py-3">
            <MobileSidebarNav onNavigate={() => setMobileNavOpen(false)} />
          </div>
        </SheetContent>
      </Sheet>
      <header className="border-b border-border bg-background sticky top-0 z-20">
        <div className="mx-auto flex w-full max-w-[1450px] flex-wrap items-center gap-4 px-4 py-4 sm:px-6">
          <div className="order-1 flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </Button>
            <img src="/logo.png" alt="Logo" className="h-10 w-auto invert" />
          </div>
          <div className="order-3 w-full relative lg:order-2 lg:flex-1 lg:px-6">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search clients, deals, policies..."
              className="h-10 w-full max-w-md bg-secondary border-0 pl-10 text-[15px] lg:mx-auto"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <div className="order-2 ml-auto flex items-center gap-3">
            <Popover open={notificationsOpen} onOpenChange={setNotificationsOpen}>
              <PopoverTrigger asChild>
                <Button variant="ghost" size="icon" className="relative">
                  <Bell className="w-5 h-5" />
                  {unreadCount > 0 && (
                    <span className="absolute top-1 right-1 w-2.5 h-2.5 rounded-full" style={{ backgroundColor: "#30354D" }} />
                  )}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-80 p-0" align="end">
                <div className="border-b p-4">
                  <h2 className="text-[16px] font-semibold">Notifications</h2>
                </div>
                <div className="max-h-96 overflow-y-auto">
                  {loadingNotifications ? (
                    <div className="p-4 text-center text-[14px] text-muted-foreground">Loading...</div>
                  ) : notifications.length === 0 ? (
                    <div className="p-4 text-center text-[14px] text-muted-foreground">No notifications</div>
                  ) : (
                    <div className="divide-y">
                      {notifications.map((notif) => (
                        <div
                          key={notif.id}
                          className="p-4 hover:bg-secondary/50 transition-colors flex items-start gap-3 justify-between group"
                        >
                          <div className="flex items-start gap-3 flex-1">
                            {notif.type === "message" ? (
                              <Mail className="w-4 h-4 text-blue-500 mt-1 flex-shrink-0" />
                            ) : (
                              <AlertCircle
                                className={`w-4 h-4 mt-1 flex-shrink-0 ${
                                  notif.severity === "high"
                                    ? "text-red-500"
                                    : "text-yellow-500"
                                }`}
                              />
                            )}
                            <div className="flex-1">
                              <p className="text-[14px] font-medium">{notif.title}</p>
                              {notif.description && (
                                <p className="text-[13px] text-muted-foreground truncate">
                                  {notif.description}
                                </p>
                              )}
                              <p className="text-[12px] text-muted-foreground mt-1">
                                {new Date(notif.timestamp).toLocaleTimeString()}
                              </p>
                            </div>
                          </div>
                          {notif.type === "message" && (
                            <button
                              onClick={() => handleClearNotification(notif.id, notif.type)}
                              className="opacity-0 group-hover:opacity-100 transition-opacity p-1 hover:bg-gray-200 rounded"
                            >
                              <Trash2 className="w-4 h-4 text-muted-foreground" />
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                {notifications.length > 0 && (
                  <div className="border-t p-2">
                    <Button variant="ghost" className="w-full text-[14px]">
                      View All Notifications
                    </Button>
                  </div>
                )}
              </PopoverContent>
            </Popover>
            <Button onClick={() => setAddClientOpen(true)} size="icon" aria-label="Add Client">
              <Plus className="w-7 h-7" />
            </Button>
            <UserMenu />
          </div>
        </div>
      </header>

      <Dialog open={addClientOpen} onOpenChange={setAddClientOpen}>
        <DialogContent className="sm:max-w-[480px]">
          <DialogHeader>
            <DialogTitle className="text-[18px]">Add New Client</DialogTitle>
            <DialogDescription>Enter the client details below to create a new record.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label className="text-[15px]">Full Name *</Label>
              <Input
                placeholder=""
                value={newClient.name}
                onChange={(e) => setNewClient({ ...newClient, name: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label className="text-[15px]">Email</Label>
              <Input
                type="email"
                placeholder=""
                value={newClient.email}
                onChange={(e) => setNewClient({ ...newClient, email: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label className="text-[15px]">Phone</Label>
              <Input
                placeholder=""
                value={newClient.phone}
                onChange={(e) => setNewClient({ ...newClient, phone: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label className="text-[15px]">Client Type</Label>
              <Select value={newClient.type} onValueChange={(v) => setNewClient({ ...newClient, type: v })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="individual">Individual</SelectItem>
                  <SelectItem value="business">Business</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAddClientOpen(false)}>Cancel</Button>
            <Button onClick={handleAddClient}>Add Client</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
