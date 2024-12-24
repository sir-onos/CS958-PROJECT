// Consultation Controller 
const Consultation = require('../models/Consultation');
const ClinicalNotes = require('../models/ClinicalNotes.js');
const { createZoomMeeting } = require('../utils/zoomHelper');
const axios = require('axios');

// Notification service URL
const NOTIFICATION_SERVICE_URL = 'http://localhost:3004/api/notifications';

// function to send notifications
const sendNotification = async (notificationData) => {
  try {
    await axios.post(NOTIFICATION_SERVICE_URL, notificationData);
  } catch (error) {
    console.error('Failed to send notification:', error);
  }
};

// Helper function for appointment notifications
const sendAppointmentNotification = async (appointmentData) => {
  try {
    // Notify patient
    await sendNotification({
      type: 'appointment',
      icon: '📅',
      title: 'New Appointment Scheduled',
      description: `Appointment scheduled for ${appointmentData.scheduledDate}`,
      subText: `With Dr. ${appointmentData.doctorName}`,
      colorClass: 'col-blue',
      userId: appointmentData.patientId,
      isUrgent: false
    });

    // Notify doctor
    await sendNotification({
      type: 'appointment',
      icon: '📅',
      title: 'New Patient Appointment',
      description: `Patient appointment scheduled for ${appointmentData.scheduledDate}`,
      subText: `Patient: ${appointmentData.patientName}`,
      colorClass: 'col-blue',
      userId: appointmentData.doctorId,
      isUrgent: false
    });
  } catch (error) {
    console.error('Failed to send appointment notification:', error);
  }
};

// Start new consultation
const startConsultation = async (req, res) => {
  try {
    const { patientId, doctorId, scheduledTime } = req.body;

    // Create Zoom meeting
    const zoomMeeting = await createZoomMeeting({
      patientId,
      startTime: scheduledTime
    });

    // Create consultation record
    const consultation = await Consultation.create({
      patientId,
      doctorId,
      startTime: scheduledTime,
      status: 'active',
      zoomMeetingId: zoomMeeting.meetingId,
      zoomMeetingUrl: zoomMeeting.joinUrl
    });

    // Send consultation start notification to both parties
    await sendNotification({
      type: 'consultation_started',
      icon: '🏥',
      title: 'Consultation Started',
      description: `Video consultation has begun`,
      subText: 'Click to join the meeting',
      colorClass: 'col-blue',
      actionButton: 'Join now',
      actionUrl: zoomMeeting.joinUrl,
      userId: doctorId,
      isUrgent: true
    });

    await sendNotification({
      type: 'consultation_started',
      icon: '🏥',
      title: 'Your Consultation is Ready',
      description: `Your doctor is waiting for you`,
      subText: 'Click to join the meeting',
      colorClass: 'col-blue',
      actionButton: 'Join now',
      actionUrl: zoomMeeting.joinUrl,
      userId: patientId,
      isUrgent: true
    });

    res.status(201).json({
      success: true,
      consultation,
      zoomMeeting
    });
  } catch (error) {
    console.error('Failed to start consultation:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to start consultation',
      error: error.message
    });
  }
};

// End consultation
const endConsultation = async (req, res) => {
  try {
    const { consultationId } = req.params;
    
    const consultation = await Consultation.findByPk(consultationId);
    if (!consultation) {
      return res.status(404).json({ message: 'Consultation not found' });
    }

    consultation.status = 'completed';
    consultation.endTime = new Date();
    await consultation.save();

    // Send consultation end notification
    await sendNotification({
      type: 'consultation_ended',
      icon: '✅',
      title: 'Consultation Completed',
      description: `Consultation with Patient ID: ${consultation.patientId} has ended`,
      subText: 'Check clinical notes for updates',
      colorClass: 'col-green',
      userId: consultation.doctorId,
      isUrgent: false
    });

    await sendNotification({
      type: 'consultation_ended',
      icon: '✅',
      title: 'Consultation Completed',
      description: 'Your consultation has ended',
      subText: 'You will receive a summary shortly',
      colorClass: 'col-green',
      userId: consultation.patientId,
      isUrgent: false
    });

    res.json({ success: true, consultation });
  } catch (error) {
    console.error('Failed to end consultation:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to end consultation',
      error: error.message
    });
  }
};