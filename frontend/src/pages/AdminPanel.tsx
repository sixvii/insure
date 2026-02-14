import { AppLayout } from "@/components/AppLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { Shield, Users, Settings, BarChart3, Database, FileText, Lock, UserPlus } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";

export default function AdminPanelPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  const [activeTab, setActiveTab] = useState(searchParams.get("tab") || "overview");
  const [showCreateUser, setShowCreateUser] = useState(false);

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };
  const [newUser, setNewUser] = useState({ name: "", email: "", role: "agent", password: "" });
  const [users, setUsers] = useState<any[]>([]);
  const [securityEvents, setSecurityEvents] = useState<any[]>([]);
  const [securitySettings, setSecuritySettings] = useState({
    passwordPolicy: "",
    failedLoginAttemptsBeforeLock: 5,
    accountLockDurationMinutes: 30,
  });
  const [systemSettings, setSystemSettings] = useState({
    applicationName: "",
    supportEmail: "",
    maxUploadSizeMb: 50,
    sessionTimeoutMinutes: 30,
  });

  useEffect(() => {
    const tab = searchParams.get("tab");
    if (tab && tab !== activeTab) {
      setActiveTab(tab);
    }
  }, [searchParams, activeTab]);

  const handleTabChange = (value: string) => {
    setActiveTab(value);
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      next.set("tab", value);
      return next;
    });
  };

  useEffect(() => {
    const apiBase = import.meta.env.VITE_API_URL || "http://localhost:4000";
    const load = async () => {
      try {
        const [usersRes, eventsRes, settingsRes, systemRes] = await Promise.all([
          fetch(`${apiBase}/api/users`),
          fetch(`${apiBase}/api/security/events`),
          fetch(`${apiBase}/api/security/settings`),
          fetch(`${apiBase}/api/system/settings`),
        ]);

        if (!usersRes.ok || !eventsRes.ok || !settingsRes.ok || !systemRes.ok) {
          throw new Error("Failed to load admin data");
        }

        const [usersData, eventsData, settingsData, systemData] = await Promise.all([
          usersRes.json(),
          eventsRes.json(),
          settingsRes.json(),
          systemRes.json(),
        ]);

        setUsers(usersData);
        setSecurityEvents(eventsData);
        setSecuritySettings(settingsData);
        setSystemSettings(systemData);
      } catch (error) {
        toast({
          title: "Load failed",
          description: error instanceof Error ? error.message : "Failed to load admin data",
          variant: "destructive",
        });
      }
    };

    load();
  }, [toast]);

  const handleRoleChange = async (userId: string, newRole: string) => {
    try {
      const apiBase = import.meta.env.VITE_API_URL || "http://localhost:4000";
      const response = await fetch(`${apiBase}/api/users/${userId}/role`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role: newRole }),
      });

      if (!response.ok) {
        const errorBody = await response.json().catch(() => ({}));
        throw new Error(errorBody?.message || "Failed to update role");
      }

      const updated = await response.json();
      setUsers((prev) => prev.map((u) => (u.id === updated.id ? updated : u)));
    } catch (error) {
      toast({
        title: "Update failed",
        description: error instanceof Error ? error.message : "Failed to update role",
        variant: "destructive",
      });
    }
  };

  const handleUserStatus = async (userId: string, status: string) => {
    try {
      const apiBase = import.meta.env.VITE_API_URL || "http://localhost:4000";
      const response = await fetch(`${apiBase}/api/users/${userId}/status`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });

      if (!response.ok) {
        const errorBody = await response.json().catch(() => ({}));
        throw new Error(errorBody?.message || "Failed to update status");
      }

      const updated = await response.json();
      setUsers((prev) => prev.map((u) => (u.id === updated.id ? updated : u)));
    } catch (error) {
      toast({
        title: "Update failed",
        description: error instanceof Error ? error.message : "Failed to update status",
        variant: "destructive",
      });
    }
  };

  const handleCreateUser = async () => {
    if (!newUser.name || !newUser.email || !newUser.password) {
      toast({
        title: "Validation Error",
        description: "Please fill in all required fields.",
        variant: "destructive",
      });
      return;
    }
    try {
      const apiBase = import.meta.env.VITE_API_URL || "http://localhost:4000";
      const response = await fetch(`${apiBase}/api/users`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newUser),
      });

      if (!response.ok) {
        const errorBody = await response.json().catch(() => ({}));
        throw new Error(errorBody?.message || "Failed to create user");
      }

      const created = await response.json();
      setUsers((prev) => [created, ...prev]);
      setShowCreateUser(false);
      setNewUser({ name: "", email: "", role: "agent", password: "" });
    } catch (error) {
      toast({
        title: "Create failed",
        description: error instanceof Error ? error.message : "Failed to create user",
        variant: "destructive",
      });
    }
  };

  if (user?.role !== "admin") {
    return (
      <AppLayout>
        <div className="flex items-center justify-center h-[60vh]">
          <div className="text-center">
            <Shield className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
            <h2 className="text-[18px] font-bold text-foreground mb-2">Access Denied</h2>
            <p className="text-[15.5px] text-muted-foreground">You need administrator privileges to access this page.</p>
          </div>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="mb-6">
        <h1 className="text-[18px] font-semibold text-foreground">Admin Panel</h1>
        <p className="text-muted-foreground text-[15.5px]">Manage users, system settings, and monitor application health.</p>
      </div>

      <Tabs value={activeTab} onValueChange={handleTabChange} className="space-y-6">
        <TabsList className="grid w-full grid-cols-4 lg:w-auto lg:inline-grid">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="users">Users</TabsTrigger>
          <TabsTrigger value="system">System</TabsTrigger>
          <TabsTrigger value="security">Security</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card className="border shadow-sm">
              <CardContent className="pt-6">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
                    <Users className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <p className="text-[15.5px] text-muted-foreground">Total Users</p>
                    <p className="text-[24px] font-bold">{users.length}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card className="border shadow-sm">
              <CardContent className="pt-6">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-lg bg-success/10 flex items-center justify-center">
                    <Users className="w-6 h-6 text-success" />
                  </div>
                  <div>
                    <p className="text-[15.5px] text-muted-foreground">Active Users</p>
                    <p className="text-[24px] font-bold">{users.filter(u => u.status === "active").length}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card className="border shadow-sm">
              <CardContent className="pt-6">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-lg bg-warning/10 flex items-center justify-center">
                    <Database className="w-6 h-6 text-warning" />
                  </div>
                  <div>
                    <p className="text-[15.5px] text-muted-foreground">Database Size</p>
                    <p className="text-[24px] font-bold">2.4GB</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card className="border shadow-sm">
              <CardContent className="pt-6">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-lg bg-info/10 flex items-center justify-center">
                    <BarChart3 className="w-6 h-6 text-info" />
                  </div>
                  <div>
                    <p className="text-[15.5px] text-muted-foreground">API Calls Today</p>
                    <p className="text-[24px] font-bold">8,542</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card className="border shadow-sm">
            <CardHeader>
              <CardTitle className="text-[18px]">System Status</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[15.5px]">API Server</span>
                <Badge variant="default" className="bg-success">Online</Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[15.5px]">Database</span>
                <Badge variant="default" className="bg-success">Connected</Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[15.5px]">Email Service</span>
                <Badge variant="default" className="bg-success">Operational</Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[15.5px]">Storage</span>
                <Badge variant="secondary">78% Used</Badge>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Users Tab */}
        <TabsContent value="users" className="space-y-6">
          {/* Create User Section */}
          <Card className="border shadow-sm">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-[18px]">Create New User</CardTitle>
                  <CardDescription className="text-[15.5px]">Add new agents, managers, or admins to the system.</CardDescription>
                </div>
                {!showCreateUser && (
                  <Button size="icon" onClick={() => setShowCreateUser(true)}>
                    <UserPlus className="w-4 h-4" />
                  </Button>
                )}
              </div>
            </CardHeader>
            {showCreateUser && (
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="userName" className="text-[13px]">Full Name *</Label>
                    <Input 
                      id="userName"
                      placeholder="Enter full name"
                      value={newUser.name}
                      onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
                      className="text-[15px]"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="userEmail" className="text-[13px]">Email Address *</Label>
                    <Input 
                      id="userEmail"
                      type="email"
                      placeholder="user@example.com"
                      value={newUser.email}
                      onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                      className="text-[15px]"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="userRole" className="text-[13px]">Role *</Label>
                    <Select value={newUser.role} onValueChange={(value) => setNewUser({ ...newUser, role: value })}>
                      <SelectTrigger className="text-[15px]">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="agent">Agent</SelectItem>
                        <SelectItem value="manager">Manager</SelectItem>
                        <SelectItem value="admin">Admin</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="userPassword" className="text-[13px]">Initial Password *</Label>
                    <Input 
                      id="userPassword"
                      type="password"
                      placeholder="Set initial password"
                      value={newUser.password}
                      onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
                      className="text-[15px]"
                    />
                  </div>
                </div>
                <div className="flex gap-3 pt-2">
                  <Button variant="outline" onClick={() => { setShowCreateUser(false); setNewUser({ name: "", email: "", role: "agent", password: "" }); }}>
                    Cancel
                  </Button>
                  <Button onClick={handleCreateUser}>Create User Account</Button>
                </div>
              </CardContent>
            )}
          </Card>

          <Card className="border shadow-sm">
            <CardHeader>
              <CardTitle className="text-[18px]">User Management</CardTitle>
              <CardDescription className="text-[15.5px]">View and manage all system users.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {users.map((user) => (
                  <Card key={user.id} className="border shadow-sm">
                    <CardContent className="pt-6 flex flex-col items-center text-center space-y-3">
                      <Avatar className="h-20 w-20">
                        {user.profileImageUrl ? (
                          <AvatarImage src={user.profileImageUrl} alt={user.name} className="object-cover" />
                        ) : null}
                        <AvatarFallback className="bg-primary text-primary-foreground font-bold text-lg">
                          {getInitials(user.name)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="space-y-1 w-full">
                        <p className="text-[13px] text-muted-foreground truncate">{user.email}</p>
                        <p className="text-[16px] font-semibold text-foreground">{user.name}</p>
                        <div className="flex items-center justify-center gap-2 pt-1">
                          <Badge
                            variant={user.role === "admin" ? "destructive" : user.role === "manager" ? "default" : "secondary"}
                            className="text-[11px] capitalize"
                          >
                            {user.role}
                          </Badge>
                          <Badge variant={user.status === "active" ? "default" : "secondary"} className="text-[11px] capitalize">
                            {user.status}
                          </Badge>
                        </div>
                      </div>
                      <div className="flex flex-col gap-2 w-full pt-2">
                        <Button size="sm" variant="outline" onClick={() => handleRoleChange(user.id, user.role === "admin" ? "agent" : "admin")}>
                          Change Role
                        </Button>
                        <Button
                          size="sm"
                          variant={user.status === "active" ? "destructive" : "default"}
                          onClick={() => handleUserStatus(user.id, user.status === "active" ? "inactive" : "active")}
                        >
                          {user.status === "active" ? "Deactivate" : "Activate"}
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* System Tab */}
        <TabsContent value="system" className="space-y-6">
          <Card className="border shadow-sm">
            <CardHeader>
              <CardTitle className="text-[18px]">System Configuration</CardTitle>
              <CardDescription className="text-[15.5px]">Manage system-wide settings and configurations.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Application Name</Label>
                <Input
                  value={systemSettings.applicationName}
                  onChange={(e) => setSystemSettings({ ...systemSettings, applicationName: e.target.value })}
                  className="text-[15px]"
                />
              </div>
              <div className="space-y-2">
                <Label>Support Email</Label>
                <Input
                  value={systemSettings.supportEmail}
                  type="email"
                  onChange={(e) => setSystemSettings({ ...systemSettings, supportEmail: e.target.value })}
                  className="text-[15px]"
                />
              </div>
              <div className="space-y-2">
                <Label>Max Upload Size (MB)</Label>
                <Input
                  value={systemSettings.maxUploadSizeMb}
                  type="number"
                  onChange={(e) => setSystemSettings({
                    ...systemSettings,
                    maxUploadSizeMb: Number(e.target.value),
                  })}
                  className="text-[15px]"
                />
              </div>
              <div className="space-y-2">
                <Label>Session Timeout (minutes)</Label>
                <Input
                  value={systemSettings.sessionTimeoutMinutes}
                  type="number"
                  onChange={(e) => setSystemSettings({
                    ...systemSettings,
                    sessionTimeoutMinutes: Number(e.target.value),
                  })}
                  className="text-[15px]"
                />
              </div>
              <Button
                onClick={async () => {
                  try {
                    const apiBase = import.meta.env.VITE_API_URL || "http://localhost:4000";
                    const response = await fetch(`${apiBase}/api/system/settings`, {
                      method: "PUT",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify(systemSettings),
                    });

                    if (!response.ok) {
                      const errorBody = await response.json().catch(() => ({}));
                      throw new Error(errorBody?.message || "Failed to update system settings");
                    }

                    const updated = await response.json();
                    setSystemSettings(updated);
                  } catch (error) {
                    toast({
                      title: "Update failed",
                      description: error instanceof Error ? error.message : "Failed to update system settings",
                      variant: "destructive",
                    });
                  }
                }}
              >
                Save Configuration
              </Button>
            </CardContent>
          </Card>

          <Card className="border shadow-sm">
            <CardHeader>
              <CardTitle className="text-[18px]">Maintenance</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button
                variant="outline"
                className="w-full justify-start"
                onClick={async () => {
                  try {
                    const apiBase = import.meta.env.VITE_API_URL || "http://localhost:4000";
                    const response = await fetch(`${apiBase}/api/system/maintenance/backup`, {
                      method: "POST",
                    });

                    if (!response.ok) {
                      const errorBody = await response.json().catch(() => ({}));
                      throw new Error(errorBody?.message || "Backup failed");
                    }
                  } catch (error) {
                    toast({
                      title: "Backup failed",
                      description: error instanceof Error ? error.message : "Backup failed",
                      variant: "destructive",
                    });
                  }
                }}
              >
                <Database className="mr-2 h-4 w-4" />
                Backup Database
              </Button>
              <Button
                variant="outline"
                className="w-full justify-start"
                onClick={() => {
                  const apiBase = import.meta.env.VITE_API_URL || "http://localhost:4000";
                  window.open(`${apiBase}/api/system/maintenance/logs`, "_blank");
                }}
              >
                <FileText className="mr-2 h-4 w-4" />
                Export Logs
              </Button>
              <Button
                variant="outline"
                className="w-full justify-start"
                onClick={async () => {
                  try {
                    const apiBase = import.meta.env.VITE_API_URL || "http://localhost:4000";
                    const response = await fetch(`${apiBase}/api/system/maintenance/clear-cache`, {
                      method: "POST",
                    });

                    if (!response.ok) {
                      const errorBody = await response.json().catch(() => ({}));
                      throw new Error(errorBody?.message || "Clear cache failed");
                    }
                  } catch (error) {
                    toast({
                      title: "Clear cache failed",
                      description: error instanceof Error ? error.message : "Clear cache failed",
                      variant: "destructive",
                    });
                  }
                }}
              >
                <Settings className="mr-2 h-4 w-4" />
                Clear Cache
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Security Tab */}
        <TabsContent value="security" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="border shadow-sm">
              <CardHeader>
                <CardTitle className="text-[18px]">Security Settings</CardTitle>
                <CardDescription className="text-[15.5px]">Configure security policies and access controls.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Password Policy</Label>
                  <Input
                    value={securitySettings.passwordPolicy}
                    onChange={(e) => setSecuritySettings({ ...securitySettings, passwordPolicy: e.target.value })}
                    className="text-[15px]"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Failed Login Attempts Before Lock</Label>
                  <Input
                    value={securitySettings.failedLoginAttemptsBeforeLock}
                    type="number"
                    onChange={(e) => setSecuritySettings({
                      ...securitySettings,
                      failedLoginAttemptsBeforeLock: Number(e.target.value),
                    })}
                    className="text-[15px]"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Account Lock Duration (minutes)</Label>
                  <Input
                    value={securitySettings.accountLockDurationMinutes}
                    type="number"
                    onChange={(e) => setSecuritySettings({
                      ...securitySettings,
                      accountLockDurationMinutes: Number(e.target.value),
                    })}
                    className="text-[15px]"
                  />
                </div>
                <Button
                  onClick={async () => {
                    try {
                      const apiBase = import.meta.env.VITE_API_URL || "http://localhost:4000";
                      const response = await fetch(`${apiBase}/api/security/settings`, {
                        method: "PUT",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify(securitySettings),
                      });

                      if (!response.ok) {
                        const errorBody = await response.json().catch(() => ({}));
                        throw new Error(errorBody?.message || "Failed to update security settings");
                      }

                      const updated = await response.json();
                      setSecuritySettings(updated);
                    } catch (error) {
                      toast({
                        title: "Update failed",
                        description: error instanceof Error ? error.message : "Failed to update security settings",
                        variant: "destructive",
                      });
                    }
                  }}
                >
                  Update Security Policy
                </Button>
              </CardContent>
            </Card>

            <Card className="border shadow-sm">
              <CardHeader>
                <CardTitle className="text-[18px]">Recent Security Events</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3 text-[15.5px]">
                  {securityEvents.length === 0 ? (
                    <div className="text-muted-foreground">No security events yet.</div>
                  ) : (
                    securityEvents.map((event) => (
                      <div key={event.id} className="flex justify-between items-center pb-3 border-b last:border-0 last:pb-0">
                        <span>{event.title}</span>
                        <span className="text-muted-foreground">
                          {new Date(event.createdAt).toLocaleString()}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </AppLayout>
  );
}
