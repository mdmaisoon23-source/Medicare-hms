export default function PatientQueue() {
  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Patient Queue</h1>
      <p className="text-gray-600">View patients waiting for consultation</p>
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <p className="text-gray-500">No patients in queue</p>
      </div>
    </div>
  );
}
