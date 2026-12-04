import { useState, useEffect } from "react";
import { StatCard, TableCell } from "@medi-care/ui";
import { Card } from "@medi-care/ui";
import { Badge } from "@medi-care/ui";
import { Sparkline, BarChart } from "@medi-care/ui";
import { api } from "@/services/api";

interface Stat {
  title: string;
  value: string | number;
  change?: string;
  changeType?: "positive" | "negative" | "neutral";
}

export default function Dashboard() {
  const [stats, setStats] = useState<Stat[]>([]);
  const [recentPatients, setRecentPatients] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      // Mock data - in production this comes from API
      const mockStats: Stat[] = [
        { title: "Total Patients", value: "1,247", change: "+12 from last week", changeType: "positive" },
        { title: "Today's Appointments", value: "34", change: "+5 from yesterday", changeType: "positive" },
        { title: "Pending Consultations", value: "8", change: "-2 from yesterday", changeType: "negative" },
        { title: "Revenue Today", value: "$4,850", change: "+12% from last week", changeType: "positive" },
      ];
      setStats(mockStats);
    } catch (err: any) {
      setError(err.message || "Failed to load stats");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex-1">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Dashboard</h1>
        <p className="text-gray-600">Welcome to MediCare HMS</p>
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded text-red-600 text-sm">{error}</div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, i) => (
          <StatCard key={i} {...stat} />
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <h3 className="text-sm font-medium text-gray-500 mb-4">Recent Patients</h3>
          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-8 bg-gray-200 rounded"></div>
              ))}
            </div>
          ) : recentPatients.length === 0 ? (
            <p className="text-gray-500 text-sm">No recent patients</p>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead className="hidden">
                <tr>
                  <th>Patient</th>
                  <th>Visit</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {recentPatients.map((p: any) => (
                  <tr key={p.id} className="border-b border-gray-100 last:border-0">
                    <TableCell className="py-3 px-4 text-gray-900">{p.name}</TableCell>
                    <TableCell className="py-3 px-4 text-gray-600">{p.visit_type}</TableCell>
                    <TableCell className="py-3 px-4">
                      <Badge variant="info">{p.status}</Badge>
                    </TableCell>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </Card>
        <Card>
          <h3 className="text-sm font-medium text-gray-500 mb-4">Patient Activity</h3>
          <div className="h-64 w-full">
            <Sparkline data={[12, 19, 15, 25, 22, 30, 28]} />
          </div>
        </Card>
      </div>
    </div>
  );
}
