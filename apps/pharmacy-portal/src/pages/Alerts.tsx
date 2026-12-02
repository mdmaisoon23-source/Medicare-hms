export default function Alerts() {
  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Stock Alerts</h1>
      <p className="text-gray-600">Low-stock and expiry alerts</p>
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <p className="text-gray-500">No alerts at this time</p>
      </div>
    </div>
  );
}
