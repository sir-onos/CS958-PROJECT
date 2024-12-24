// Tests Controller 
const TestResult = require('../models/TestResult');

class TestsController {
  static async getPatientTests(req, res) {
    try {
      const tests = await TestResult.getPatientTests(req.params.patientId);
      res.json(tests);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  static async createTest(req, res) {
    try {
      const newTest = await TestResult.createTest(req.body);
      res.status(201).json(newTest);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  static async updateTestResult(req, res) {
    try {
      const updatedTest = await TestResult.updateTestResult(req.params.id, req.body.results);
      if (!updatedTest) {
        return res.status(404).json({ message: 'Test not found' });
      }
      res.json(updatedTest);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }
}

module.exports = TestsController;
