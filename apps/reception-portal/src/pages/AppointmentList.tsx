export default function AppointmentList() {
  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex-1">
        <h1 className="text-2xl font-bold text-gray-900">Appointments</h1>
        <p className="text-gray-600">View and manage appointments</p>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-gray-200">
              <th className="py-3 px-4 text-left font-medium text-gray-600">Patient</th>
              <th className="py-3 px-4 text-left font-medium text-gray-600">Doctor</th>
              <th className="py-3 px-4 text-left font-medium text-gray-600">Date</th>
              <th className="py-3 px-4 text-left font-medium text-gray-600">Status</th>
              <th className="py-3 px-4 text-left font-medium text-gray-600">Token</th>
            </tr>
          </thead>
          <tbody>
            <tr className="border-b border-gray-100">
              <td className="py-3 px-4 text-gray-900">--</td>
              <td className="py-3 px-4 text-gray-900">--</td>
              <td className="py-3 px-4 text-gray-900">--</td>
              <td className="py-3 px-4 text-gray-900">--</td>
              <td className="py-3 px-4 text-gray-900">--</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
