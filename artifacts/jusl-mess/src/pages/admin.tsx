import { Layout } from "@/components/layout";
import { useState } from "react";
import { useAuthStore } from "@/lib/auth";
import { 
  useAdminLogin, 
  useGetConveners, 
  useCreateConvener, 
  useDeleteConvener,
  useUpdateConvener,
  useCreateNotification,
  useDeleteNotification,
  useGetNotifications,
  getGetConvenersQueryKey,
  getGetNotificationsQueryKey
} from "@workspace/api-client-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, Select, SelectContent, SelectItem, SelectTrigger, SelectValue, TabsList, TabsTrigger } from "@/components/ui/select"; // Wait, Tabs are separate imports, fixing below
import * as TabsPrimitive from "@radix-ui/react-tabs";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import { Shield, LogOut, UserPlus, Trash2, Megaphone, Clock, AlertCircle, CheckCircle2 } from "lucide-react";
import { format, differenceInDays } from "date-fns";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";

// Fix Tabs imports
import { Tabs as CustomTabs, TabsList as CustomTabsList, TabsTrigger as CustomTabsTrigger, TabsContent as CustomTabsContent } from "@/components/ui/tabs";

export default function Admin() {
  const { adminToken, setAdminAuth, clearAdminAuth } = useAuthStore();
  const [loginPass, setLoginPass] = useState("");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Queries & Mutations
  const adminLogin = useAdminLogin();
  const { data: conveners = [] } = useGetConveners(undefined, {
    query: { enabled: !!adminToken, queryKey: getGetConvenersQueryKey() }
  });
  const { data: notifications = [] } = useGetNotifications(undefined, {
    query: { enabled: !!adminToken, queryKey: getGetNotificationsQueryKey() }
  });
  
  const createConvener = useCreateConvener();
  const updateConvener = useUpdateConvener();
  const deleteConvener = useDeleteConvener();
  const createNotif = useCreateNotification();
  const deleteNotif = useDeleteNotification();

  // Convener Form State
  const [cName, setCName] = useState("");
  const [cSection, setCSection] = useState("");
  const [cPhone, setCPhone] = useState("");
  const [cEmail, setCEmail] = useState("");
  const [cPass, setCPass] = useState("");

  // Notification Form State
  const [nTitle, setNTitle] = useState("");
  const [nContent, setNContent] = useState("");
  const [nFileUrl, setNFileUrl] = useState("");

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginPass) return;
    
    adminLogin.mutate({
      data: { password: loginPass }
    }, {
      onSuccess: (data) => {
        if (data.success && data.token) {
          setAdminAuth(data.token);
          toast({ title: "Access Granted", description: "Welcome to Admin Panel" });
        } else {
          toast({ variant: "destructive", title: "Access Denied", description: "Invalid password" });
        }
      }
    });
  };

  const handleAddConvener = (e: React.FormEvent) => {
    e.preventDefault();
    createConvener.mutate({
      data: {
        name: cName,
        section: cSection,
        phone: cPhone || undefined,
        email: cEmail || undefined,
        password: cPass
      }
    }, {
      onSuccess: () => {
        toast({ title: "Success", description: "Convener added successfully." });
        setCName(""); setCSection(""); setCPhone(""); setCEmail(""); setCPass("");
        queryClient.invalidateQueries({ queryKey: getGetConvenersQueryKey() });
      }
    });
  };

  const handleToggleConvener = (id: number, currentStatus: boolean) => {
    updateConvener.mutate({
      id,
      data: { isActive: !currentStatus }
    }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetConvenersQueryKey() });
      }
    });
  };

  const handleDeleteConvener = (id: number) => {
    if(confirm("Are you sure you want to delete this convener?")) {
      deleteConvener.mutate({ id }, {
        onSuccess: () => {
          toast({ title: "Deleted", description: "Convener removed." });
          queryClient.invalidateQueries({ queryKey: getGetConvenersQueryKey() });
        }
      });
    }
  };

  const handlePostNotice = (e: React.FormEvent) => {
    e.preventDefault();
    createNotif.mutate({
      data: {
        title: nTitle,
        content: nContent || undefined,
        fileUrl: nFileUrl || undefined
      }
    }, {
      onSuccess: () => {
        toast({ title: "Notice Posted", description: "The announcement is live." });
        setNTitle(""); setNContent(""); setNFileUrl("");
        queryClient.invalidateQueries({ queryKey: getGetNotificationsQueryKey() });
      }
    });
  };

  const handleDeleteNotice = (id: number) => {
    if(confirm("Delete this notice?")) {
      deleteNotif.mutate({ id }, {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetNotificationsQueryKey() });
        }
      });
    }
  };

  if (!adminToken) {
    return (
      <Layout className="flex items-center justify-center bg-muted/20">
        <div className="w-full max-w-md px-4 py-12">
          <div className="text-center mb-8">
            <div className="mx-auto w-16 h-16 bg-zinc-900 rounded-2xl flex items-center justify-center mb-4 text-white shadow-lg">
              <Shield className="w-8 h-8 text-secondary" />
            </div>
            <h1 className="text-2xl font-bold tracking-tight">System Admin</h1>
            <p className="text-muted-foreground mt-2">Restricted access area</p>
          </div>

          <Card className="border-border/50 shadow-xl backdrop-blur-sm bg-card/95">
            <form onSubmit={handleLogin}>
              <CardContent className="pt-6 space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="adminPass">Master Password</Label>
                  <Input 
                    id="adminPass" 
                    type="password" 
                    value={loginPass}
                    onChange={e => setLoginPass(e.target.value)}
                    className="font-mono"
                    required
                  />
                </div>
              </CardContent>
              <CardFooter>
                <Button type="submit" className="w-full bg-zinc-900 hover:bg-zinc-800 text-white" disabled={adminLogin.isPending}>
                  {adminLogin.isPending ? "Verifying..." : "Unlock Dashboard"}
                </Button>
              </CardFooter>
            </form>
          </Card>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8 pb-4 border-b">
          <div>
            <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
              <Shield className="w-6 h-6 text-secondary" /> Admin Dashboard
            </h1>
          </div>
          <Button variant="outline" onClick={clearAdminAuth} className="gap-2 border-destructive/20 text-destructive hover:bg-destructive/10">
            <LogOut className="w-4 h-4" /> Close Session
          </Button>
        </div>

        <CustomTabs defaultValue="conveners" className="w-full">
          <CustomTabsList className="mb-8 p-1 bg-muted/50">
            <CustomTabsTrigger value="conveners" className="data-[state=active]:bg-background data-[state=active]:shadow-sm">
              <UserPlus className="w-4 h-4 mr-2" /> Conveners Management
            </CustomTabsTrigger>
            <CustomTabsTrigger value="notices" className="data-[state=active]:bg-background data-[state=active]:shadow-sm">
              <Megaphone className="w-4 h-4 mr-2" /> Notice Board
            </CustomTabsTrigger>
          </CustomTabsList>

          <CustomTabsContent value="conveners" className="space-y-8 animate-in fade-in-50">
            <div className="grid md:grid-cols-3 gap-8">
              <div className="md:col-span-1">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Add Convener</CardTitle>
                    <CardDescription>Register a new student representative</CardDescription>
                  </CardHeader>
                  <form onSubmit={handleAddConvener}>
                    <CardContent className="space-y-4">
                      <div className="space-y-2">
                        <Label>Full Name</Label>
                        <Input value={cName} onChange={e=>setCName(e.target.value)} required />
                      </div>
                      <div className="space-y-2">
                        <Label>Section / Block</Label>
                        <Input value={cSection} onChange={e=>setCSection(e.target.value)} required placeholder="e.g. Block A, Wing 1"/>
                      </div>
                      <div className="space-y-2">
                        <Label>Phone (Optional)</Label>
                        <Input value={cPhone} onChange={e=>setCPhone(e.target.value)} />
                      </div>
                      <div className="space-y-2">
                        <Label>Initial Password</Label>
                        <Input value={cPass} onChange={e=>setCPass(e.target.value)} required type="password" />
                      </div>
                    </CardContent>
                    <CardFooter>
                      <Button type="submit" className="w-full" disabled={createConvener.isPending}>
                        {createConvener.isPending ? "Creating..." : "Create Convener"}
                      </Button>
                    </CardFooter>
                  </form>
                </Card>
              </div>

              <div className="md:col-span-2">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Current Conveners</CardTitle>
                    <CardDescription className="flex items-center gap-1 text-amber-600 dark:text-amber-400">
                      <Clock className="w-3 h-3" /> Conveners rotate every minimum 15 days
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="rounded-md border divide-y">
                      {conveners.length > 0 ? conveners.map(c => {
                        const daysServed = differenceInDays(new Date(), new Date(c.createdAt));
                        const eligibleForChange = daysServed >= 15;
                        return (
                        <div key={c.id} className={`flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 gap-3 bg-card hover:bg-muted/20 transition-colors ${eligibleForChange ? 'border-l-2 border-l-amber-500' : ''}`}>
                          <div className="flex-1 min-w-0">
                            <div className="flex flex-wrap items-center gap-2 mb-1">
                              <span className="font-semibold">{c.name}</span>
                              <span className="text-xs px-2 py-0.5 rounded-full bg-muted text-muted-foreground font-mono">ID: {c.id}</span>
                              {eligibleForChange ? (
                                <Badge variant="outline" className="text-xs border-amber-500 text-amber-600 dark:text-amber-400 gap-1">
                                  <AlertCircle className="w-3 h-3" /> Eligible for rotation
                                </Badge>
                              ) : (
                                <Badge variant="outline" className="text-xs border-green-500 text-green-600 dark:text-green-400 gap-1">
                                  <CheckCircle2 className="w-3 h-3" /> {15 - daysServed} days remaining
                                </Badge>
                              )}
                            </div>
                            <p className="text-sm text-muted-foreground">{c.section} {c.phone ? `• ${c.phone}` : ''}</p>
                            <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
                              <Clock className="w-3 h-3" />
                              Serving since {format(new Date(c.createdAt), 'MMM d, yyyy')} — <strong>{daysServed} day{daysServed !== 1 ? 's' : ''}</strong>
                            </p>
                          </div>
                          <div className="flex items-center gap-4 shrink-0">
                            <div className="flex items-center gap-2">
                              <Label className="text-xs cursor-pointer">{c.isActive ? 'Active' : 'Inactive'}</Label>
                              <Switch 
                                checked={c.isActive} 
                                onCheckedChange={() => handleToggleConvener(c.id, c.isActive)} 
                              />
                            </div>
                            <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive hover:bg-destructive/10" onClick={() => handleDeleteConvener(c.id)}>
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                        );
                      }) : (
                        <div className="p-8 text-center text-muted-foreground">No conveners registered yet.</div>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground mt-3 flex items-center gap-1">
                      <AlertCircle className="w-3 h-3 text-amber-500" />
                      To change a convener: add the new one, then deactivate or delete the old one.
                    </p>
                  </CardContent>
                </Card>
              </div>
            </div>
          </CustomTabsContent>

          <CustomTabsContent value="notices" className="space-y-8 animate-in fade-in-50">
            <div className="grid md:grid-cols-3 gap-8">
              <div className="md:col-span-1">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Post Notice</CardTitle>
                    <CardDescription>Broadcast message to all students</CardDescription>
                  </CardHeader>
                  <form onSubmit={handlePostNotice}>
                    <CardContent className="space-y-4">
                      <div className="space-y-2">
                        <Label>Title</Label>
                        <Input value={nTitle} onChange={e=>setNTitle(e.target.value)} required />
                      </div>
                      <div className="space-y-2">
                        <Label>Content</Label>
                        <Textarea value={nContent} onChange={e=>setNContent(e.target.value)} rows={4} className="resize-none" />
                      </div>
                      <div className="space-y-2">
                        <Label>Attachment URL (Optional)</Label>
                        <Input value={nFileUrl} onChange={e=>setNFileUrl(e.target.value)} placeholder="https://..." />
                      </div>
                    </CardContent>
                    <CardFooter>
                      <Button type="submit" className="w-full bg-secondary text-secondary-foreground hover:bg-secondary/90" disabled={createNotif.isPending}>
                        {createNotif.isPending ? "Posting..." : "Publish Notice"}
                      </Button>
                    </CardFooter>
                  </form>
                </Card>
              </div>

              <div className="md:col-span-2">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Manage Notices</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {notifications.length > 0 ? notifications.sort((a,b)=>new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).map(n => (
                        <div key={n.id} className="p-4 border rounded-lg flex justify-between gap-4">
                          <div>
                            <h4 className="font-semibold">{n.title}</h4>
                            <p className="text-xs text-muted-foreground mt-1">{format(new Date(n.createdAt), 'PPpp')}</p>
                          </div>
                          <Button variant="ghost" size="icon" className="text-destructive shrink-0" onClick={() => handleDeleteNotice(n.id)}>
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      )) : (
                        <div className="p-8 text-center text-muted-foreground border border-dashed rounded-lg">No notices posted.</div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </CustomTabsContent>

        </CustomTabs>
      </div>
    </Layout>
  );
}
