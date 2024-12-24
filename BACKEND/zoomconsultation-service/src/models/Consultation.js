// Consultation Model 
const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Consultation = sequelize.define('Consultation', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  patientId: {
    type: DataTypes.STRING,
    allowNull: false,
    index: true
  },
  doctorId: {
    type: DataTypes.STRING,
    allowNull: false,
    index: true
  },
  startTime: {
    type: DataTypes.DATE,
    allowNull: false,
    index: true
  },
  endTime: {
    type: DataTypes.DATE
  },
  duration: {
    type: DataTypes.INTEGER,
    defaultValue: 30,
    validate: {
      min: 15,
      max: 120
    }
  },
  status: {
    type: DataTypes.ENUM('scheduled', 'active', 'completed', 'cancelled'),
    defaultValue: 'scheduled',
    index: true
  },
  zoomMeetingId: {
    type: DataTypes.STRING
  },
  zoomMeetingUrl: {
    type: DataTypes.STRING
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

module.exports = Consultation;