// src/models/ClinicalNotes.js
const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const ClinicalNotes = sequelize.define('ClinicalNotes', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  consultationId: {
    type: DataTypes.UUID,
    allowNull: false,
    index: true
  },
  content: {
    type: DataTypes.TEXT
  },
  type: {
    type: DataTypes.ENUM('history', 'prescription', 'test-order', 'referral'),
    allowNull: false
  },
  autoSaved: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  },
  lastUpdated: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  },
  createdBy: {
    type: DataTypes.STRING,
    allowNull: false
  },
  updatedBy: {
    type: DataTypes.STRING,
    allowNull: false
  }
});

module.exports = ClinicalNotes;