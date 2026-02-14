import { AppLayout } from "@/components/AppLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { useState, useRef, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { Eye, EyeOff } from "lucide-react";

export default function ProfilePage() {
    const { user, updateUser } = useAuth();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
    const [formData, setFormData] = useState({
        name: user?.name || "",
        email: user?.email || "",
        phone: user?.phone || "",
        department: user?.department || "",
        bio: user?.bio || "",
    });

    const [passwordVisibility, setPasswordVisibility] = useState({
    current: false,
    new: false,
    confirm: false,
  });
    const [avatarImage, setAvatarImage] = useState<string | null>(user?.profileImageUrl || null);

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

    useEffect(() => {
        if (!user) return;
        setFormData({
            name: user.name,
            email: user.email,
            phone: user.phone || "",
            department: user.department || "",
            bio: user.bio || "",
        });
        setAvatarImage(user.profileImageUrl || null);
    }, [user]);

    const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
        try {
            if (!user) {
                throw new Error("No user session found");
            }

            const apiBase = import.meta.env.VITE_API_URL || "http://localhost:4000";
            const response = await fetch(`${apiBase}/api/users/${user.id}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    name: formData.name,
                    email: formData.email,
                    phone: formData.phone,
                    department: formData.department,
                    bio: formData.bio,
                }),
            });

            if (!response.ok) {
                const errorBody = await response.json().catch(() => ({}));
                const message = errorBody?.message || "Failed to save profile";
                throw new Error(message);
            }

            const updatedUser = await response.json();
            updateUser({
                name: updatedUser.name,
                email: updatedUser.email,
                phone: updatedUser.phone,
                department: updatedUser.department,
                bio: updatedUser.bio,
            });
        } catch (error) {
            toast({
                title: "Save failed",
                description: error instanceof Error ? error.message : "Failed to save profile",
                variant: "destructive",
            });
        }
  };

  const handleAvatarClick = () => {
    fileInputRef.current?.click();
  };

    const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Validate file type
      if (!file.type.startsWith("image/")) {
        toast({
          title: "Invalid file",
          description: "Please select an image file.",
          variant: "destructive",
        });
        return;
      }

      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        toast({
          title: "File too large",
          description: "Please select an image smaller than 5MB.",
          variant: "destructive",
        });
        return;
      }

            try {
                const apiBase = import.meta.env.VITE_API_URL || "http://localhost:4000";
                const formData = new FormData();
                formData.append("file", file);

                if (!user) {
                    throw new Error("No user session found");
                }

                const response = await fetch(`${apiBase}/api/users/${user.id}/avatar`, {
                    method: "POST",
                    body: formData,
                });

                if (!response.ok) {
                    const errorBody = await response.json().catch(() => ({}));
                    const message = errorBody?.message || "Failed to upload avatar";
                    throw new Error(message);
                }

                const updatedUser = await response.json();
                setAvatarImage(updatedUser.profileImageUrl || null);
                updateUser({ profileImageUrl: updatedUser.profileImageUrl });

            } catch (error) {
                toast({
                    title: "Avatar upload failed",
                    description: error instanceof Error ? error.message : "Failed to upload avatar",
                    variant: "destructive",
                });
            }
    }
  };

  const getRoleBadgeVariant = (role: string) => {
    switch (role) {
      case "admin":
        return "destructive";
      case "manager":
        return "default";
      default:
        return "secondary";
    }
  };

  return (
    <AppLayout>
          <div className="mb-6">
              <h1 className="text-[18px] font-semibold text-foreground">Profile</h1>
              <p className="text-muted-foreground text-[15.5px]">Manage your personal information and account settings.</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Profile Overview Card */}
              <Card className="border shadow-sm lg:col-span-1">
                  <CardHeader>
                      <CardTitle className="text-[18px]">Profile Overview</CardTitle>
                  </CardHeader>
                  <CardContent className="flex flex-col items-center text-center space-y-4">
                      <Avatar className="h-24 w-24 cursor-pointer hover:opacity-80 transition-opacity" onClick={handleAvatarClick}>
                          {avatarImage || user?.profileImageUrl ? (
                              <AvatarImage
                                  src={avatarImage || user?.profileImageUrl}
                                  alt="User avatar"
                                  className="object-cover"
                              />
                          ) : null}
                          <AvatarFallback className="bg-primary text-primary-foreground font-bold text-2xl">
                              {user && getInitials(user.name)}
                          </AvatarFallback>
                      </Avatar>
                      <input
                          ref={fileInputRef}
                          type="file"
                          accept="image/*"
                          onChange={handleAvatarChange}
                          className="hidden"
                          aria-label="Upload avatar" />
                      <div className="space-y-2">
                          <h3 className="text-[18px] font-semibold text-foreground">{user?.name}</h3>
                          <p className="text-[15.5px] text-muted-foreground">{user?.email}</p>
                          {user && (
                              <Badge variant={getRoleBadgeVariant(user.role)} className="text-[12px] capitalize bg-[#191F39]">
                                  {user.role}
                              </Badge>
                          )}
                      </div>
                      <Button variant="outline" className="w-50 mt-4" onClick={handleAvatarClick}>
                          Change Avatar
                      </Button>
                  </CardContent>
              </Card>

              {/* Profile Form Card */}
              <Card className="border shadow-sm lg:col-span-2">
                  <CardHeader>
                      <CardTitle className="text-[18px]">Personal Information</CardTitle>
                      <CardDescription className="text-[15.5px]">Update your personal details and contact information.</CardDescription>
                  </CardHeader>
                  <CardContent>
                      <form onSubmit={handleSubmit} className="space-y-4">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              <div className="space-y-2">
                                  <Label htmlFor="name">Full Name</Label>
                                  <Input
                                      id="name"
                                      value={formData.name}
                                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                      placeholder=""
                                      className="text-[15px]" />
                              </div>
                              <div className="space-y-2">
                                  <Label htmlFor="email">Email Address</Label>
                                  <Input
                                      id="email"
                                      type="email"
                                      value={formData.email}
                                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                      placeholder=""
                                      className="text-[15px]" />
                              </div>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              <div className="space-y-2">
                                  <Label htmlFor="phone">Phone Number</Label>
                                  <Input
                                      id="phone"
                                      type="tel"
                                      value={formData.phone}
                                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                      placeholder=""
                                      className="text-[15px]" />
                              </div>
                              <div className="space-y-2">
                                  <Label htmlFor="department">Department</Label>
                                  <Input
                                      id="department"
                                      value={formData.department}
                                      onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                                      placeholder=""
                                      className="text-[15px]" />
                              </div>
                          </div>

                          <div className="space-y-2">
                              <Label htmlFor="bio">Bio</Label>
                              <textarea
                                  id="bio"
                                  value={formData.bio}
                                  onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                                  placeholder="Tell us about yourself..."
                                  className="w-full min-h-[100px] px-3 py-2 text-[15px] rounded-md border border-input bg-background"
                                  rows={4} />
                          </div>

                          <div className="flex gap-3 pt-4">
                              <Button type="submit">Save Changes</Button>
                              <Button type="button" variant="outline">Cancel</Button>
                          </div>
                      </form>
                  </CardContent>
              </Card>

      {/* Account Security */}
      <Card className="border shadow-sm lg:col-span-3">
          <CardHeader>
              <CardTitle className="text-[18px]">Security Settings</CardTitle>
              <CardDescription className="text-[15.5px]">Manage your password and security preferences.</CardDescription>
          </CardHeader>
          <CardContent>
              <form className="space-y-4 max-w-md">
                  <div className="space-y-2">
                      <Label htmlFor="current-password">Current Password</Label>
                      <div className="relative">
                          <Input
                              id="current-password"
                              type={passwordVisibility.current ? "text" : "password"}
                              placeholder=""
                              className="text-[15px] pr-10" />
                          <button
                              type="button"
                              onClick={() => setPasswordVisibility({ ...passwordVisibility, current: !passwordVisibility.current })}
                              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                          >
                              {passwordVisibility.current ? (
                                  <EyeOff className="h-4 w-4" />
                              ) : (
                                  <Eye className="h-4 w-4" />
                              )}
                          </button>
                      </div>
                  </div>
                  <div className="space-y-2">
                      <Label htmlFor="new-password">New Password</Label>
                      <div className="relative">
                          <Input
                              id="new-password"
                              type={passwordVisibility.new ? "text" : "password"}
                              placeholder=""
                              className="text-[15px] pr-10" />
                          <button
                              type="button"
                              onClick={() => setPasswordVisibility({ ...passwordVisibility, new: !passwordVisibility.new })}
                              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                          >
                              {passwordVisibility.new ? (
                                  <EyeOff className="h-4 w-4" />
                              ) : (
                                  <Eye className="h-4 w-4" />
                              )}
                          </button>
                      </div>
                  </div>
                  <div className="space-y-2">
                      <Label htmlFor="confirm-password">Confirm New Password</Label>
                      <div className="relative">
                          <Input
                              id="confirm-password"
                              type={passwordVisibility.confirm ? "text" : "password"}
                              placeholder=""
                              className="text-[15px] pr-10" />
                          <button
                              type="button"
                              onClick={() => setPasswordVisibility({ ...passwordVisibility, confirm: !passwordVisibility.confirm })}
                              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                          >
                              {passwordVisibility.confirm ? (
                                  <EyeOff className="h-4 w-4" />
                              ) : (
                                  <Eye className="h-4 w-4" />
                              )}
                          </button>
                      </div>
                  </div>
                  <div className="flex gap-3 pt-4">
                      <Button type="submit">Update Password</Button>
                  </div>
              </form>
          </CardContent>
      </Card>
      </div>
    </AppLayout>
  );
}
