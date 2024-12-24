const MedicalRecord = require('../../src/models/MedicalRecord');
const db = require('../../src/config/database');

jest.mock('../../src/config/database');

describe('MedicalRecord Model', () => {
  beforeEach(() => {
    jest.clearAllMocks();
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
    it('should return all patients', async () => {
      db.query.mockResolvedValue({ rows: mockPatients });

      const result = await MedicalRecord.getAllPatients();
      expect(result).toEqual(mockPatients);
      expect(db.query).toHaveBeenCalled();
    });

    it('should handle database errors', async () => {
      db.query.mockRejectedValue(new Error('Database error'));

      await expect(MedicalRecord.getAllPatients()).rejects.toThrow('Database error');
    });
  });

  describe('getPatientById', () => {
    it('should return a patient by id', async () => {
      db.query.mockResolvedValue({ rows: [mockPatients[0]] });

      const result = await MedicalRecord.getPatientById('1');
      expect(result).toEqual(mockPatients[0]);
      expect(db.query).toHaveBeenCalledWith(expect.any(String), ['1']);
    });

    it('should return null for non-existent patient', async () => {
      db.query.mockResolvedValue({ rows: [] });

      const result = await MedicalRecord.getPatientById('999');
      expect(result).toBeUndefined();
    });
  });
});