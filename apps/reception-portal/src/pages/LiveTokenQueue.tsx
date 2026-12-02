export default function LiveTokenQueue() {
  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex-1">
        <h1 className="text-2xl font-bold text-gray-900">Live Token Queue</h1>
        <p className="text-gray-600">View current token and next patient</p>
      </div>
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <div className="flex items-center justify-between">
          <span className="text-6xl font-bold text-indigo-600">--</span>
          <span className="text-gray-500">Current Token</span>
        </div>
        <p className="text-sm text-gray-500 mt-2">No patients in queue</p>
      </div>
    </div>
  );
}
