import { AppLayout } from "@/components/AppLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Bell, Mail, MessageSquare, Moon, Globe, Lock, Eye } from "lucide-react";
import { useState } from "react";

export default function SettingsPage() {
  const { toast } = useToast();
  const [settings, setSettings] = useState({
    emailNotifications: true,
    pushNotifications: false,
    smsNotifications: true,
    dealUpdates: true,
    policyRenewals: true,
    teamMessages: true,
    darkMode: false,
    language: "en",
    timezone: "America/New_York",
    twoFactor: false,
    sessionTimeout: "30",
  });

  const handleSave = () => {
    toast({
      title: "Settings Saved",
      description: "Your preferences have been updated successfully.",
    });
  };

  const toggleSetting = (key: string) => {
    setSettings((prev) => ({ ...prev, [key]: !prev[key as keyof typeof settings] }));
  };

  return (
    <AppLayout>
      <div className="mb-6">
        <h1 className="text-[18px] font-semibold text-foreground">Settings</h1>
        <p className="text-muted-foreground text-[15.5px]">Manage your application preferences and notifications.</p>
      </div>

      <div className="space-y-6">
        {/* Notifications Settings */}
        <Card className="border shadow-sm">
          <CardHeader>
            <div className="flex items-center gap-2">
              <Bell className="w-5 h-5 text-primary" />
              <CardTitle className="text-[18px]">Notification Preferences</CardTitle>
            </div>
            <CardDescription className="text-[15.5px]">Choose how you want to receive notifications.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label className="text-[15.5px] font-medium">Email Notifications</Label>
                <p className="text-[15.5px] text-muted-foreground">Receive notifications via email</p>
              </div>
              <Switch
                checked={settings.emailNotifications}
                onCheckedChange={() => toggleSetting("emailNotifications")}
              />
            </div>
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label className="text-[15.5px] font-medium">Push Notifications</Label>
                <p className="text-[15.5px] text-muted-foreground">Receive push notifications in browser</p>
              </div>
              <Switch
                checked={settings.pushNotifications}
                onCheckedChange={() => toggleSetting("pushNotifications")}
              />
            </div>
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label className="text-[15.5px] font-medium">SMS Notifications</Label>
                <p className="text-[15.5px] text-muted-foreground">Receive text message alerts</p>
              </div>
              <Switch
                checked={settings.smsNotifications}
                onCheckedChange={() => toggleSetting("smsNotifications")}
              />
            </div>
          </CardContent>
        </Card>

        {/* Activity Notifications */}
        <Card className="border shadow-sm">
          <CardHeader>
            <div className="flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-primary" />
              <CardTitle className="text-[18px]">Activity Alerts</CardTitle>
            </div>
            <CardDescription className="text-[15.5px]">Select which activities trigger notifications.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label className="text-[15.5px] font-medium">Deal Updates</Label>
                <p className="text-[15.5px] text-muted-foreground">Notify when deals change stages</p>
              </div>
              <Switch
                checked={settings.dealUpdates}
                onCheckedChange={() => toggleSetting("dealUpdates")}
              />
            </div>
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label className="text-[15.5px] font-medium">Policy Renewals</Label>
                <p className="text-[15.5px] text-muted-foreground">Alert for upcoming policy renewals</p>
              </div>
              <Switch
                checked={settings.policyRenewals}
                onCheckedChange={() => toggleSetting("policyRenewals")}
              />
            </div>
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label className="text-[15.5px] font-medium">Team Messages</Label>
                <p className="text-[15.5px] text-muted-foreground">Notify for new team chat messages</p>
              </div>
              <Switch
                checked={settings.teamMessages}
                onCheckedChange={() => toggleSetting("teamMessages")}
              />
            </div>
          </CardContent>
        </Card>

        {/* Appearance Settings */}
        <Card className="border shadow-sm">
          <CardHeader>
            <div className="flex items-center gap-2">
              <Moon className="w-5 h-5 text-primary" />
              <CardTitle className="text-[18px]">Appearance</CardTitle>
            </div>
            <CardDescription className="text-[15.5px]">Customize how the application looks.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label className="text-[15.5px] font-medium">Dark Mode</Label>
                <p className="text-[15.5px] text-muted-foreground">Enable dark theme</p>
              </div>
              <Switch
                checked={settings.darkMode}
                onCheckedChange={() => toggleSetting("darkMode")}
              />
            </div>
          </CardContent>
        </Card>

        {/* Localization Settings */}
        <Card className="border shadow-sm">
          <CardHeader>
            <div className="flex items-center gap-2">
              <Globe className="w-5 h-5 text-primary" />
              <CardTitle className="text-[18px]">Localization</CardTitle>
            </div>
            <CardDescription className="text-[15.5px]">Set your language and timezone preferences.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Language</Label>
                <Select value={settings.language} onValueChange={(v) => setSettings({ ...settings, language: v })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="en">English</SelectItem>
                    <SelectItem value="es">Spanish</SelectItem>
                    <SelectItem value="fr">French</SelectItem>
                    <SelectItem value="de">German</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Timezone</Label>
                <Select value={settings.timezone} onValueChange={(v) => setSettings({ ...settings, timezone: v })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="America/New_York">Eastern Time (ET)</SelectItem>
                    <SelectItem value="America/Chicago">Central Time (CT)</SelectItem>
                    <SelectItem value="America/Denver">Mountain Time (MT)</SelectItem>
                    <SelectItem value="America/Los_Angeles">Pacific Time (PT)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Security Settings */}
        <Card className="border shadow-sm">
          <CardHeader>
            <div className="flex items-center gap-2">
              <Lock className="w-5 h-5 text-primary" />
              <CardTitle className="text-[18px]">Security & Privacy</CardTitle>
            </div>
            <CardDescription className="text-[15.5px]">Manage your security preferences.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label className="text-[15.5px] font-medium">Two-Factor Authentication</Label>
                <p className="text-[15.5px] text-muted-foreground">Add an extra layer of security</p>
              </div>
              <Switch
                checked={settings.twoFactor}
                onCheckedChange={() => toggleSetting("twoFactor")}
              />
            </div>
            <div className="space-y-2">
              <Label>Session Timeout (minutes)</Label>
              <Select value={settings.sessionTimeout} onValueChange={(v) => setSettings({ ...settings, sessionTimeout: v })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="15">15 minutes</SelectItem>
                  <SelectItem value="30">30 minutes</SelectItem>
                  <SelectItem value="60">1 hour</SelectItem>
                  <SelectItem value="120">2 hours</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Save Button */}
        <div className="flex gap-3">
          <Button onClick={handleSave}>Save All Settings</Button>
          <Button variant="outline">Reset to Defaults</Button>
        </div>
      </div>
    </AppLayout>
  );
}
