import { useState, useEffect } from "react";
import { Card } from "@medi-care/ui";
import { Badge } from "@medi-care/ui";

export default function BedBoard() {
  const [board, setBoard] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  const loadBedBoard = async () => {
    try {
      const res = await fetch("http://localhost:8000/api/v1/admissions/bed-board");
      if (res.ok) {
        const data = await res.json();
        setBoard(data.board || []);
      }
    } catch (err: any) {
      setMessage(err.message || "Failed to load bed board");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBedBoard();
  }, []);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex-1">
        <h1 className="text-2xl font-bold text-gray-900">Bed Board</h1>
        <p className="text-gray-600">View bed occupancy across all wards</p>
      </div>

      {message && (
        <div className="p-4 bg-blue-50 border border-blue-200 rounded text-blue-600 text-sm">{message}</div>
      )}

      {loading ? (
        <div className="p-4">Loading...</div>
      ) : (
        <div className="space-y-4">
          {board.map((ward: any) => (
            <Card key={ward.ward_id}>
              <div className="flex justify-between items-center mb-3">
                <h3 className="text-lg font-bold text-gray-900">{ward.ward_name}</h3>
                <Badge variant="info">
                  {ward.beds.length} beds
                </Badge>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-gray-200">
                      <th className="py-3 px-4 text-left font-medium text-gray-600">Bed Number</th>
                      <th className="py-3 px-4 text-left font-medium text-gray-600">Type</th>
                      <th className="py-3 px-4 text-left font-medium text-gray-600">Status</th>
                      <th className="py-3 px-4 text-left font-medium text-gray-600">Daily Rate</th>
                    </tr>
                  </thead>
                  <tbody>
                    {ward.beds.map((bed: any) => (
                      <tr key={bed.id} className="border-b border-gray-100">
                        <td className="py-3 px-4 text-gray-900">{bed.bed_number}</td>
                        <td className="py-3 px-4 text-gray-900">{bed.bed_type}</td>
                        <td className="py-3 px-4">
                          <Badge variant={bed.status === "vacant" ? "success" : "error"}>
                            {bed.status}
                          </Badge>
                        </td>
                        <td className="py-3 px-4 text-gray-900">₹{bed.daily_rate}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}