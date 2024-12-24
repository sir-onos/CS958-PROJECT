// frontend/src/pages/MedicalRecordsPage.jsx
import { useState } from 'react';
import { 
  Search, 
  Calendar, 
  CircleDot,
  Layout,
  CalendarCheck,
  ClipboardList,
  BarChart3,
  ChevronDown,
  FileText,
  Microscope,
  Camera,
  Activity
} from 'lucide-react';
import { Button } from '@/components/shared/ui/button';
import { Input } from '@/components/shared/ui/input';
import { Card } from '@/components/shared/ui/card';

const MedicalRecordsPage = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedPatient, setSelectedPatient] = useState(null);

  // Sample patient data
  const patients = [
    {
      id: 1,
      name: 'John Doe',
      age: 45,
      bloodType: 'O+',
      lastVisit: '2024-03-15',
      conditions: ['Hypertension', 'Diabetes'],
      medications: ['Lisinopril', 'Metformin']
    }
  ];

  const medicalHistory = [
    {
      id: 1,
      date: '2024-03-15',
      type: 'Consultation',
      description: 'Regular checkup',
      doctor: 'Dr. Smith'
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <h1 className="text-xl font-bold text-gray-900">Medical Records</h1>
          <div className="flex items-center space-x-4">
            <Button variant="outline">Export Records</Button>
            <Button>Add Record</Button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Search and Filters */}
        <div className="mb-6">
          <div className="flex gap-4">
            <div className="flex-1 relative">
              <Input
                type="text"
                placeholder="Search patients..."
                className="pl-10"
              />
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            </div>
            <Button variant="outline">
              Filter
              <ChevronDown className="ml-2 h-4 w-4" />
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-12 gap-6">
          {/* Patient List */}
          <div className="col-span-3">
            <Card>
              <div className="p-4 border-b">
                <h2 className="font-semibold">Patients</h2>
              </div>
              <div className="divide-y">
                {patients.map((patient) => (
                  <div
                    key={patient.id}
                    className={`p-4 cursor-pointer hover:bg-gray-50 ${
                      selectedPatient?.id === patient.id ? 'bg-blue-50' : ''
                    }`}
                    onClick={() => setSelectedPatient(patient)}
                  >
                    <h3 className="font-medium">{patient.name}</h3>
                    <p className="text-sm text-gray-500">Last visit: {patient.lastVisit}</p>
                  </div>
                ))}
              </div>
            </Card>
          </div>

          {/* Medical Records */}
          <div className="col-span-9">
            {selectedPatient ? (
              <div className="space-y-6">
                {/* Patient Info */}
                <Card className="p-6">
                  <div className="flex justify-between items-start">
                    <div>
                      <h2 className="text-xl font-semibold">{selectedPatient.name}</h2>
                      <p className="text-gray-500">
                        Age: {selectedPatient.age} • Blood Type: {selectedPatient.bloodType}
                      </p>
                    </div>
                    <div className="flex space-x-3">
                      <Button variant="outline">Edit</Button>
                      <Button variant="outline">Share</Button>
                    </div>
                  </div>
                </Card>

                {/* Tabs */}
                <div className="border-b">
                  <nav className="flex space-x-8">
                    <button
                      onClick={() => setActiveTab('overview')}
                      className={`flex items-center px-1 py-4 border-b-2 font-medium text-sm ${
                        activeTab === 'overview'
                          ? 'border-blue-500 text-blue-600'
                          : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                      }`}
                    >
                      <Activity className="h-4 w-4 mr-2" />
                      Overview
                    </button>
                    <button
                      onClick={() => setActiveTab('history')}
                      className={`flex items-center px-1 py-4 border-b-2 font-medium text-sm ${
                        activeTab === 'history'
                          ? 'border-blue-500 text-blue-600'
                          : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                      }`}
                    >
                      <ClipboardList className="h-4 w-4 mr-2" />
                      History
                    </button>
                    <button
                      onClick={() => setActiveTab('tests')}
                      className={`flex items-center px-1 py-4 border-b-2 font-medium text-sm ${
                        activeTab === 'tests'
                          ? 'border-blue-500 text-blue-600'
                          : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                      }`}
                    >
                      <Microscope className="h-4 w-4 mr-2" />
                      Tests
                    </button>
                    <button
                      onClick={() => setActiveTab('images')}
                      className={`flex items-center px-1 py-4 border-b-2 font-medium text-sm ${
                        activeTab === 'images'
                          ? 'border-blue-500 text-blue-600'
                          : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                      }`}
                    >
                      <Camera className="h-4 w-4 mr-2" />
                      Images
                    </button>
                  </nav>
                </div>

                {/* Tab Content */}
                {activeTab === 'overview' && (
                  <div className="grid grid-cols-2 gap-6">
                    <Card className="p-6">
                      <h3 className="font-semibold mb-4">Medical Conditions</h3>
                      <ul className="space-y-2">
                        {selectedPatient.conditions.map((condition, index) => (
                          <li key={index} className="flex items-center">
                            <CircleDot className="h-4 w-4 mr-2 text-blue-500" />
                            {condition}
                          </li>
                        ))}
                      </ul>
                    </Card>

                    <Card className="p-6">
                      <h3 className="font-semibold mb-4">Current Medications</h3>
                      <ul className="space-y-2">
                        {selectedPatient.medications.map((medication, index) => (
                          <li key={index} className="flex items-center">
                            <CircleDot className="h-4 w-4 mr-2 text-green-500" />
                            {medication}
                          </li>
                        ))}
                      </ul>
                    </Card>
                  </div>
                )}

{activeTab === 'history' && (
  <Card className="p-6">
    <div className="space-y-4">
      {medicalHistory.map((record) => (
        <div key={record.id} className="border-l-4 border-blue-500 pl-4 py-2">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center">
                <Calendar className="h-4 w-4 mr-2 text-gray-400" />
                <span className="text-sm text-gray-500">{record.date}</span>
              </div>
              <h4 className="font-medium mt-1">{record.type}</h4>
              <p className="text-gray-600 mt-1">{record.description}</p>
            </div>
            <span className="text-sm text-gray-500">{record.doctor}</span>
          </div>
        </div>
      ))}
    </div>
  </Card>
)}

{activeTab === 'tests' && (
  <div className="space-y-6">
    <Card className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h3 className="font-semibold">Recent Test Results</h3>
        <Button variant="outline" size="sm">Order New Test</Button>
      </div>
      <div className="space-y-4">
        <div className="grid grid-cols-3 gap-4">
          <div className="border rounded-lg p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-gray-500">Blood Test</span>
              <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded">Normal</span>
            </div>
            <p className="font-medium">Complete Blood Count</p>
            <p className="text-sm text-gray-500 mt-1">March 15, 2024</p>
          </div>
          <div className="border rounded-lg p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-gray-500">Lipid Panel</span>
              <span className="text-xs bg-yellow-100 text-yellow-800 px-2 py-1 rounded">Review</span>
            </div>
            <p className="font-medium">Cholesterol Test</p>
            <p className="text-sm text-gray-500 mt-1">March 10, 2024</p>
          </div>
          <div className="border rounded-lg p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-gray-500">Urinalysis</span>
              <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded">Normal</span>
            </div>
            <p className="font-medium">Routine Checkup</p>
            <p className="text-sm text-gray-500 mt-1">March 5, 2024</p>
          </div>
        </div>
      </div>
    </Card>
  </div>
)}

{activeTab === 'images' && (
  <div className="space-y-6">
    <Card className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h3 className="font-semibold">Medical Images</h3>
        <Button variant="outline" size="sm">Upload New Image</Button>
      </div>
      <div className="grid grid-cols-3 gap-4">
        <div className="border rounded-lg p-4">
          <div className="aspect-square bg-gray-100 rounded-lg mb-3 flex items-center justify-center">
            <img 
              src="/api/placeholder/200/200" 
              alt="X-Ray"
              className="rounded-lg"
            />
          </div>
          <p className="font-medium">Chest X-Ray</p>
          <p className="text-sm text-gray-500 mt-1">March 15, 2024</p>
        </div>
        <div className="border rounded-lg p-4">
          <div className="aspect-square bg-gray-100 rounded-lg mb-3 flex items-center justify-center">
            <img 
              src="/api/placeholder/200/200" 
              alt="MRI"
              className="rounded-lg"
            />
          </div>
          <p className="font-medium">MRI Scan</p>
          <p className="text-sm text-gray-500 mt-1">March 10, 2024</p>
        </div>
        <div className="border rounded-lg p-4">
          <div className="aspect-square bg-gray-100 rounded-lg mb-3 flex items-center justify-center">
            <img 
              src="/api/placeholder/200/200" 
              alt="Ultrasound"
              className="rounded-lg"
            />
          </div>
          <p className="font-medium">Ultrasound</p>
          <p className="text-sm text-gray-500 mt-1">March 5, 2024</p>
        </div>
      </div>
    </Card>
  </div>
)}
            </div>
          ) : (
            <div className="flex items-center justify-center h-96">
              <p className="text-gray-500">Select a patient to view medical records</p>
            </div>
          )}
        </div>
      </div>
    </div>
  </div>
);
};

export default MedicalRecordsPage;

