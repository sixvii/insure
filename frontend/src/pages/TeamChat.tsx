import { useState, useEffect, useRef, useCallback } from "react";
import { AppLayout } from "@/components/AppLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Send, User, Pencil, Check, X } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { apiUrl } from "@/lib/api";

const TeamChatPage = () => {
  const [users, setUsers] = useState<any[]>([]);
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [messageText, setMessageText] = useState("");
  const [editingMessageId, setEditingMessageId] = useState<string | null>(null);
  const [editText, setEditText] = useState("");
  const { user } = useAuth();
  const { toast } = useToast();
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "auto" });
    }
  }, [messages]);

  const fetchUsers = async () => {
    try {
      const response = await fetch(apiUrl("/api/users"), {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      });
      if (response.ok) {
        const data = await response.json();
        // Filter out current user
        setUsers(data.filter((u: any) => u.id !== user?.id));
      }
    } catch (error) {
      console.error("Error fetching users:", error);
    }
  };

  const fetchMessages = useCallback(async () => {
    if (!selectedUser) return;
    
    try {
      const response = await fetch(apiUrl("/api/messages"), {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      });
      if (response.ok) {
        const data = await response.json();
        // Filter messages between current user and selected user
        const conversation = data.filter(
          (msg: any) =>
            (msg.senderId._id === user?.id && msg.recipientId?._id === selectedUser.id) ||
            (msg.senderId._id === selectedUser.id && msg.recipientId?._id === user?.id)
        );
        
        // Only update if messages have changed
        setMessages((prev) => {
          if (JSON.stringify(prev) === JSON.stringify(conversation)) {
            return prev;
          }
          return conversation;
        });
      }
    } catch (error) {
      console.error("Error fetching messages:", error);
    }
  }, [selectedUser, user?.id]);

  useEffect(() => {
    fetchUsers();
  }, []);

  useEffect(() => {
    if (selectedUser) {
      fetchMessages();
      const interval = setInterval(fetchMessages, 5000); // Poll every 5 seconds
      return () => clearInterval(interval);
    }
  }, [selectedUser, fetchMessages]);

  const handleSendMessage = useCallback(async () => {
    if (!messageText.trim() || !selectedUser) return;

    try {
      const response = await fetch(apiUrl("/api/messages"), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify({
          recipientType: "user",
          recipientId: selectedUser.id,
          subject: "Team Chat",
          content: messageText,
          type: "internal",
        }),
      });

      if (response.ok) {
        setMessageText("");
        fetchMessages();
      } else {
        const error = await response.json();
        toast({ variant: "destructive", title: error.message || "Failed to send message" });
      }
    } catch (error) {
      toast({ variant: "destructive", title: "Failed to send message" });
    }
  }, [messageText, selectedUser, fetchMessages, toast]);

  const handleEditMessage = useCallback(async (messageId: string) => {
    if (!editText.trim()) return;

    try {
      const response = await fetch(apiUrl(`/api/messages/${messageId}`), {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify({ content: editText }),
      });

      if (response.ok) {
        setEditingMessageId(null);
        setEditText("");
        fetchMessages();
      } else {
        const error = await response.json();
        toast({ variant: "destructive", title: error.message || "Failed to edit message" });
      }
    } catch (error) {
      toast({ variant: "destructive", title: "Failed to edit message" });
    }
  }, [editText, fetchMessages, toast]);

  const startEdit = (msg: any) => {
    setEditingMessageId(msg._id);
    setEditText(msg.content);
  };

  const cancelEdit = () => {
    setEditingMessageId(null);
    setEditText("");
  };

  const formatTime = (date: string) => {
    const d = new Date(date);
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <AppLayout>
      <div className="mb-6">
        <h1 className="text-[22px] font-semibold text-foreground">Team Chat</h1>
        <p className="text-muted-foreground text-[15px]">Communicate with your team.</p>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:h-[calc(100vh-240px)]">
        {/* User List */}
        <Card className="border shadow-sm lg:col-span-3">
          <CardContent className="p-4">
            <h2 className="text-[15px] font-semibold mb-4">Team Members</h2>
            <div className="space-y-2">
              {users.map((u) => (
                <button
                  key={u.id}
                  onClick={() => setSelectedUser(u)}
                  className={`w-full flex items-center gap-3 p-3 rounded-lg hover:bg-secondary/50 transition-colors ${
                    selectedUser?.id === u.id ? "bg-secondary" : ""
                  }`}
                >
                  <Avatar className="w-10 h-10">
                    <AvatarImage src={u.profileImageUrl} />
                    <AvatarFallback className="bg-primary/10 text-primary">
                      {u.name?.charAt(0) || "U"}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 text-left">
                    <p className="text-[14px] font-medium">{u.name}</p>
                    <Badge variant="outline" className="text-[10px] capitalize">
                      {u.role}
                    </Badge>
                  </div>
                </button>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Chat Area */}
        <Card className="border shadow-sm flex flex-col lg:col-span-9">
          {selectedUser ? (
            <>
              {/* Chat Header */}
              <div className="border-b p-4">
                <div className="flex items-center gap-3">
                  <Avatar className="w-10 h-10">
                    <AvatarImage src={selectedUser.profileImageUrl} />
                    <AvatarFallback className="bg-primary/10 text-primary">
                      {selectedUser.name?.charAt(0) || "U"}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="text-[15px] font-semibold">{selectedUser.name}</p>
                    <p className="text-[12px] text-muted-foreground">{selectedUser.email}</p>
                  </div>
                </div>
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {messages.length === 0 ? (
                  <div className="h-full flex items-center justify-center text-muted-foreground">
                    <p>No messages yet. Start the conversation!</p>
                  </div>
                ) : (
                  messages.map((msg) => {
                    const isMe = msg.senderId._id === user?.id;
                    const isEditing = editingMessageId === msg._id;
                    return (
                      <div
                        key={msg._id}
                        className={`flex ${isMe ? "justify-end" : "justify-start"} group mb-3`}
                      >
                        <div className="max-w-[85%] sm:max-w-[70%]">
                          {!isMe && (
                            <p className="text-[12px] font-semibold mb-1 text-muted-foreground">
                              {msg.senderId.name}
                            </p>
                          )}
                          <div
                            className={`rounded-lg p-3 ${
                              isMe
                                ? "bg-primary text-primary-foreground"
                                : "bg-secondary"
                            }`}
                          >
                          {isEditing ? (
                            <div className="space-y-2">
                              <Input
                                value={editText}
                                onChange={(e) => setEditText(e.target.value)}
                                onKeyPress={(e) => e.key === "Enter" && handleEditMessage(msg._id)}
                                className={`text-[14px] ${
                                  isMe
                                    ? "bg-primary-foreground/20 text-primary-foreground border-primary-foreground/30"
                                    : ""
                                }`}
                                autoFocus
                              />
                              <div className="flex gap-2">
                                <Button
                                  size="sm"
                                  variant={isMe ? "secondary" : "default"}
                                  onClick={() => handleEditMessage(msg._id)}
                                  className="h-7 px-2"
                                >
                                  <Check className="w-3 h-3" />
                                </Button>
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  onClick={cancelEdit}
                                  className={`h-7 px-2 ${isMe ? "text-primary-foreground hover:bg-primary-foreground/20" : ""}`}
                                >
                                  <X className="w-3 h-3" />
                                </Button>
                              </div>
                            </div>
                          ) : (
                            <>
                              <div className="flex items-start justify-between gap-2">
                                <p className="text-[14px] flex-1">{msg.content}</p>
                                {isMe && (
                                  <Button
                                    size="sm"
                                    variant="ghost"
                                    onClick={() => startEdit(msg)}
                                    className={`h-6 w-6 p-0 opacity-0 group-hover:opacity-100 transition-opacity ${isMe ? "text-primary-foreground hover:bg-primary-foreground/20" : ""}`}
                                  >
                                    <Pencil className="w-3 h-3" />
                                  </Button>
                                )}
                              </div>
                              <p
                                className={`text-[11px] mt-1 ${
                                  isMe ? "text-primary-foreground/70" : "text-muted-foreground"
                                }`}
                              >
                                {formatTime(msg.createdAt)}
                              </p>
                            </>
                          )}
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Message Input */}
              <div className="border-t p-4">
                <div className="flex gap-2">
                  <Input
                    value={messageText}
                    onChange={(e) => setMessageText(e.target.value)}
                    onKeyPress={(e) => e.key === "Enter" && handleSendMessage()}
                    placeholder="Type a message..."
                    className="flex-1"
                  />
                  <Button onClick={handleSendMessage} size="icon">
                    <Send className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </>
          ) : (
            <div className="h-full flex items-center justify-center text-muted-foreground">
              <div className="text-center">
                <User className="w-12 h-12 mx-auto mb-3 opacity-50" />
                <p>Select a team member to start chatting</p>
              </div>
            </div>
          )}
        </Card>
      </div>
    </AppLayout>
  );
};

export default TeamChatPage;
