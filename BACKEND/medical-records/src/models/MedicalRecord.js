// Medical Record Model 
const db = require('../config/database');

class MedicalRecord {
  static async getAllPatients() {
    const query = `
      SELECT * FROM patient_profiles 
      ORDER BY created_at DESC`;
    try {
      const result = await db.query(query);
      return result.rows;
    } catch (error) {
      throw error;
    }
  }

  static async getPatientById(id) {
    const query = `
      SELECT * FROM patient_profiles 
      WHERE id = $1`;
    try {
      const result = await db.query(query, [id]);
      return result.rows[0];
    } catch (error) {
      throw error;
    }
  }

  static async searchPatients(term) {
    const query = `
      SELECT * FROM patient_profiles 
      WHERE 
        LOWER(first_name) LIKE LOWER($1) OR 
        LOWER(last_name) LIKE LOWER($1) OR 
        LOWER(medical_record_number) LIKE LOWER($1)`;
    try {
      const result = await db.query(query, [`%${term}%`]);
      return result.rows;
    } catch (error) {
      throw error;
    }
  }

  static async getFullPatientRecord(id) {
    const query = `
      SELECT 
        p.*,
        json_agg(DISTINCT t.*) as tests,
        json_agg(DISTINCT cn.*) as consultation_notes
      FROM patient_profiles p
      LEFT JOIN medical_tests t ON p.id = t.patient_id
      LEFT JOIN consultation_notes cn ON p.id = cn.patient_id
      WHERE p.id = $1
      GROUP BY p.id`;
    try {
      const result = await db.query(query, [id]);
      return result.rows[0];
    } catch (error) {
      throw error;
    }
  }
}

module.exports = MedicalRecord;
