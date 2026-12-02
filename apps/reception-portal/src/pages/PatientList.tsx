export default function PatientList() {
  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex-1">
        <h1 className="text-2xl font-bold text-gray-900">Patient List</h1>
        <p className="text-gray-600">View all registered patients</p>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-gray-200">
              <th className="py-3 px-4 text-left font-medium text-gray-600">UHID</th>
              <th className="py-3 px-4 text-left font-medium text-gray-600">Name</th>
              <th className="py-3 px-4 text-left font-medium text-gray-600">Phone</th>
              <th className="py-3 px-4 text-left font-medium text-gray-600">Gender</th>
              <th className="py-3 px-4 text-left font-medium text-gray-600">Blood Group</th>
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
