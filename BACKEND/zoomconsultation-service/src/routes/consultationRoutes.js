// Consultation Routes 
const express = require('express');
const router = express.Router();
const { startConsultation, endConsultation } = require('../controllers/consultationController');
const { saveNotes, getNotes } = require('../controllers/notesController');

// Consultation management routes
router.post('/start', startConsultation);
router.put('/:consultationId/end', endConsultation);

// Notes management routes
router.post('/:consultationId/notes', saveNotes);
router.get('/:consultationId/notes', getNotes);

