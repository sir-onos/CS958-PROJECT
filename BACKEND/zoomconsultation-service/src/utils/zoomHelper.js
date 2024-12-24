// Zoom API Helper to create and manage Zoom meetings
const zoom = require('../config/zoom');

const createZoomMeeting = async (consultationData) => {
  try {
    const meeting = await zoom.meetings.create({
      userId: 'me',
      topic: `Medical Consultation - ${consultationData.patientId}`,
      type: 2,
      start_time: consultationData.startTime,
      duration: consultationData.duration,
      settings: {
        host_video: true,
        participant_video: true,
        join_before_host: false,
        waiting_room: true,
        encryption_type: 'enhanced',
        audio: 'voip'
      }
    });
    
    return {
      meetingId: meeting.id,
      joinUrl: meeting.join_url,
      startUrl: meeting.start_url
    };
  } catch (error) {
    console.error('Zoom meeting creation failed:', error);
    throw new Error(`Failed to create Zoom meeting: ${error.message}`);
  }
};

module.exports = { createZoomMeeting };