import { useEffect, useState, useCallback } from "react";
import { AppLayout } from "@/components/AppLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BarChart, Bar, PieChart, Pie, Cell, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { TrendingUp, Users, DollarSign, Briefcase } from "lucide-react";

interface Analytics {
  clients: { total: number; active: number };
  deals: { total: number; closed: number; closureRate: string | number };
  policies: { total: number; active: number };
  commissions: { total: number; paid: number; totalRevenue: number; paidAmount: number };
  security: { events: number };
}

interface PieData {
  name: string;
  value: number;
}

interface CommissionTrendData {
  month: string;
  amount: number;
}

interface TopClient {
  name: string;
  amount: number;
  policies: number;
}

const COLORS = ["#ef4444", "#f97316", "#eab308", "#84cc16", "#22c55e", "#10b981", "#14b8a6"];

const ReportsPage = () => {
  const { token } = useAuth();
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [dealsByStage, setDealsByStage] = useState<PieData[]>([]);
  const [policiesByType, setPoliciesByType] = useState<PieData[]>([]);
  const [commissionTrend, setCommissionTrend] = useState<CommissionTrendData[]>([]);
  const [topClients, setTopClients] = useState<TopClient[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAnalytics = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const headers = { Authorization: `Bearer ${token}` };

      const [analyticsRes, dealsRes, policiesRes, trendRes, clientsRes] = await Promise.all([
        fetch("http://localhost:4000/api/reports/analytics", { headers }),
        fetch("http://localhost:4000/api/reports/deals-by-stage", { headers }),
        fetch("http://localhost:4000/api/reports/policies-by-type", { headers }),
        fetch("http://localhost:4000/api/reports/commission-trend", { headers }),
        fetch("http://localhost:4000/api/reports/top-clients", { headers }),
      ]);

      if (!analyticsRes.ok && analyticsRes.status === 401) {
        setError("Unauthorized: Please log in again");
        return;
      }

      if (analyticsRes.ok) setAnalytics(await analyticsRes.json());
      else setError("Failed to load analytics");
      
      if (dealsRes.ok) setDealsByStage(await dealsRes.json());
      if (policiesRes.ok) setPoliciesByType(await policiesRes.json());
      if (trendRes.ok) setCommissionTrend(await trendRes.json());
      if (clientsRes.ok) setTopClients(await clientsRes.json());
    } catch (error) {
      console.error("Failed to fetch analytics:", error);
      setError("Failed to load analytics. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    if (token) {
      fetchAnalytics();
    }
  }, [token, fetchAnalytics]);

  if (loading) {
    return (
      <AppLayout>
        <div className="p-6 text-center">Loading analytics...</div>
      </AppLayout>
    );
  }

  if (error) {
    return (
      <AppLayout>
        <div className="p-6 text-center text-red-500">
          <p className="text-lg font-semibold">Error Loading Analytics</p>
          <p className="text-sm">{error}</p>
        </div>
      </AppLayout>
    );
  }

  const closureRate = typeof analytics?.deals.closureRate === "string" ? parseFloat(analytics.deals.closureRate) : analytics?.deals.closureRate || 0;

  return (
    <AppLayout>
      <div className="mb-6">
        <h1 className="text-[22px] font-semibold text-foreground">Reports</h1>
        <p className="text-muted-foreground text-[15px]">Performance analytics and insights.</p>
      </div>

      <div className="space-y-6">
        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">${(analytics?.commissions.totalRevenue || 0).toLocaleString('en-US', { maximumFractionDigits: 0 })}</div>
              <p className="text-xs text-muted-foreground">From {analytics?.commissions.total || 0} commissions</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Deals</CardTitle>
              <Briefcase className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{analytics?.deals.total || 0}</div>
              <p className="text-xs text-muted-foreground">{analytics?.deals.closed || 0} closed ({closureRate.toFixed(1)}%)</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Clients</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{analytics?.clients.active || 0}</div>
              <p className="text-xs text-muted-foreground">Of {analytics?.clients.total || 0} total</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Paid Commissions</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">${(analytics?.commissions.paidAmount || 0).toLocaleString('en-US', { maximumFractionDigits: 0 })}</div>
              <p className="text-xs text-muted-foreground">{analytics?.commissions.paid || 0} of {analytics?.commissions.total || 0} paid</p>
            </CardContent>
          </Card>
        </div>

        {/* Charts */}
        <Tabs defaultValue="pipeline" className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="pipeline">Pipeline</TabsTrigger>
            <TabsTrigger value="policies">Policies</TabsTrigger>
            <TabsTrigger value="trend">Commission Trend</TabsTrigger>
            <TabsTrigger value="clients">Top Clients</TabsTrigger>
          </TabsList>

          <TabsContent value="pipeline" className="space-y-4">
            <Card className="border shadow-sm">
              <CardHeader>
                <CardTitle className="text-[16px]">Deals by Stage</CardTitle>
                <CardDescription>Distribution of deals across pipeline stages</CardDescription>
              </CardHeader>
              <CardContent>
                {dealsByStage.length > 0 ? (
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={dealsByStage}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, value }) => `${name}: ${value}`}
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {dealsByStage.map((_, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="text-center py-8 text-muted-foreground">No deals data available</div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="policies" className="space-y-4">
            <Card className="border shadow-sm">
              <CardHeader>
                <CardTitle className="text-[16px]">Policies by Type</CardTitle>
                <CardDescription>Distribution of insurance policies by type</CardDescription>
              </CardHeader>
              <CardContent>
                {policiesByType.length > 0 ? (
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={policiesByType}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, value }) => `${name}: ${value}`}
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {policiesByType.map((_, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="text-center py-8 text-muted-foreground">No policies data available</div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="trend" className="space-y-4">
            <Card className="border shadow-sm">
              <CardHeader>
                <CardTitle className="text-[16px]">Commission Trend</CardTitle>
                <CardDescription>Monthly commission revenue over time</CardDescription>
              </CardHeader>
              <CardContent>
                {commissionTrend.length > 0 ? (
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={commissionTrend}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="month" />
                      <YAxis />
                      <Tooltip />
                      <Line type="monotone" dataKey="amount" stroke="#ef4444" strokeWidth={2} dot={{ fill: "#ef4444" }} />
                    </LineChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="text-center py-8 text-muted-foreground">No commission trend data available</div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="clients" className="space-y-4">
            <Card className="border shadow-sm">
              <CardHeader>
                <CardTitle className="text-[16px]">Top Clients</CardTitle>
                <CardDescription>Clients with highest commission value</CardDescription>
              </CardHeader>
              <CardContent>
                {topClients.length > 0 ? (
                  <div className="space-y-4">
                    {topClients.map((client) => (
                      <div key={client.name} className="flex items-center justify-between border-b pb-4">
                        <div>
                          <p className="font-medium">{client.name}</p>
                          <p className="text-sm text-muted-foreground">{client.policies} policies</p>
                        </div>
                        <div className="text-right">
                          <p className="font-medium">${client.amount.toLocaleString('en-US')}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-muted-foreground">No clients data available</div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </AppLayout>
  );
};

export default ReportsPage;
