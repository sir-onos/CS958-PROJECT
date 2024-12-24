const MedicalRecord = require('../models/MedicalRecord');

class RecordsController {
  static async getAllPatients(req, res) {
    try {
      const patients = await MedicalRecord.getAllPatients();
      res.json(patients);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  static async getPatientById(req, res) {
    try {
      const patient = await MedicalRecord.getPatientById(req.params.id);
      if (!patient) {
        return res.status(404).json({ message: 'Patient not found' });
      }
      res.json(patient);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  static async searchPatients(req, res) {
    try {
      const { term } = req.query;
      if (!term) {
        return res.status(400).json({ message: 'Search term is required' });
      }
      const patients = await MedicalRecord.searchPatients(term);
      res.json(patients);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  static async getFullPatientRecord(req, res) {
    try {
      const record = await MedicalRecord.getFullPatientRecord(req.params.id);
      if (!record) {
        return res.status(404).json({ message: 'Patient record not found' });
      }
      res.json(record);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }
}

module.exports = RecordsController;

