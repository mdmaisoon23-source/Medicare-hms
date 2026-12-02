export default function BillingDesk() {
  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex-1">
        <h1 className="text-2xl font-bold text-gray-900">Billing Desk</h1>
        <p className="text-gray-600">Create bills and collect payments</p>
      </div>
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <h3 className="text-sm font-medium text-gray-500 mb-4">Create New Bill</h3>
        <div className="space-y-4">
          <input type="text" placeholder="Patient UHID" className="w-full border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500" />
          <select className="w-full border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500">
            <option>Bill Type: Consultation</option>
            <option>Bill Type: Pharmacy</option>
            <option>Bill Type: Lab</option>
          </select>
          <button className="w-full bg-indigo-600 text-white px-4 py-2 rounded hover:bg-indigo-700">Create Bill</button>
        </div>
      </div>
    </div>
  );
}
