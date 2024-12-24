const express = require('express');
const router = express.Router();
const RecordsController = require('../controllers/recordsController');
const TestsController = require('../controllers/testsController');

// Patient routes
router.get('/patients', RecordsController.getAllPatients);
router.get('/patients/search', RecordsController.searchPatients);
router.get('/patients/:id', RecordsController.getPatientById);
router.get('/patients/:id/full-record', RecordsController.getFullPatientRecord);

// Test routes
router.get('/patient/:patientId/tests', TestsController.getPatientTests);
router.post('/tests', TestsController.createTest);
router.put('/tests/:id/result', TestsController.updateTestResult);

module.exports = router;