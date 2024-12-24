const RecordsController = require('../../src/controllers/recordsController');
const MedicalRecord = require('../../src/models/MedicalRecord');

jest.mock('../../src/models/MedicalRecord');

describe('RecordsController', () => {
  let mockRequest;
  let mockResponse;

  beforeEach(() => {
    mockRequest = {};
    mockResponse = {
      json: jest.fn(),
      status: jest.fn().mockReturnThis()
    };
  });

  const mockPatients = [
    {
      id: '1',
      auth_user_id: 'auth123',
      first_name: 'John',
      last_name: 'Doe',
      date_of_birth: '1990-01-01',
      gender: 'male',
      email: 'john@example.com',
      blood_type: 'O+',
      medical_record_number: 'MRN001',
      contact_number: '1234567890',
      emergency_contact: 'Jane Doe: 0987654321',
      created_at: '2024-12-19T10:00:00Z'
    },
    {
      id: '2',
      auth_user_id: 'auth124',
      first_name: 'Jane',
      last_name: 'Smith',
      date_of_birth: '1992-03-15',
      gender: 'female',
      email: 'jane@example.com',
      blood_type: 'A+',
      medical_record_number: 'MRN002',
      contact_number: '0987654321',
      emergency_contact: 'John Smith: 1234567890',
      created_at: '2024-12-19T11:00:00Z'
    }
  ];

  describe('getAllPatients', () => {
    it('should return all patients successfully', async () => {
      MedicalRecord.getAllPatients.mockResolvedValue(mockPatients);

      await RecordsController.getAllPatients(mockRequest, mockResponse);

      expect(mockResponse.json).toHaveBeenCalledWith(mockPatients);
    });

    it('should handle errors properly', async () => {
      const error = new Error('Database error');
      MedicalRecord.getAllPatients.mockRejectedValue(error);

      await RecordsController.getAllPatients(mockRequest, mockResponse);

      expect(mockResponse.status).toHaveBeenCalledWith(500);
      expect(mockResponse.json).toHaveBeenCalledWith({ error: error.message });
    });
  });

  describe('getPatientById', () => {
    it('should return a patient by id successfully', async () => {
      mockRequest.params = { id: '1' };
      MedicalRecord.getPatientById.mockResolvedValue(mockPatients[0]);

      await RecordsController.getPatientById(mockRequest, mockResponse);

      expect(mockResponse.json).toHaveBeenCalledWith(mockPatients[0]);
    });

    it('should handle patient not found', async () => {
      mockRequest.params = { id: '999' };
      MedicalRecord.getPatientById.mockResolvedValue(null);

      await RecordsController.getPatientById(mockRequest, mockResponse);

      expect(mockResponse.status).toHaveBeenCalledWith(404);
      expect(mockResponse.json).toHaveBeenCalledWith({ message: 'Patient not found' });
    });
  });
});