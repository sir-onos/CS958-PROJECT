// Test Result Model 
const db = require('../config/database');

class TestResult {
  static async getPatientTests(patientId) {
    const query = `
      SELECT * FROM medical_tests 
      WHERE patient_id = $1 
      ORDER BY test_date DESC`;
    try {
      const result = await db.query(query, [patientId]);
      return result.rows;
    } catch (error) {
      throw error;
    }
  }

  static async createTest(testData) {
    const {
      patient_id,
      test_name,
      test_date,
      ordered_by
    } = testData;

    const query = `
      INSERT INTO medical_tests (
        patient_id,
        test_name,
        test_date,
        status,
        ordered_by
      ) VALUES ($1, $2, $3, 'ordered', $4)
      RETURNING *`;
    
    try {
      const result = await db.query(query, [
        patient_id,
        test_name,
        test_date,
        ordered_by
      ]);
      return result.rows[0];
    } catch (error) {
      throw error;
    }
  }

  static async updateTestResult(id, results) {
    const query = `
      UPDATE medical_tests 
      SET results = $1, 
          status = 'completed' 
      WHERE id = $2 
      RETURNING *`;
    try {
      const result = await db.query(query, [results, id]);
      return result.rows[0];
    } catch (error) {
      throw error;
    }
  }
}

module.exports = TestResult;