const ClinicalNotes = require('../models/ClinicalNotes.js');

// Save or update notes
const saveNotes = async (req, res) => {
  try {
    const { consultationId, content, type } = req.body;

    const [notes, created] = await ClinicalNotes.findOrCreate({
      where: { consultationId, type },
      defaults: { content }
    });

    if (!created) {
      notes.content = content;
      notes.lastUpdated = new Date();
      await notes.save();
    }

    res.json({ success: true, notes });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to save notes',
      error: error.message
    });
  }
};

// Get consultation notes
const getNotes = async (req, res) => {
  try {
    const { consultationId } = req.params;
    
    const notes = await ClinicalNotes.findAll({
      where: { consultationId }
    });

    res.json({ success: true, notes });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve notes',
      error: error.message
    });
  }
};

module.exports = {
  saveNotes,
  getNotes
};