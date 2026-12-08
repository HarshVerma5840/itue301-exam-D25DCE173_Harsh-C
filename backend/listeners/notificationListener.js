const parcelEvents = require('../events/parcelEvents');

// delay: Helper returning a Promise that resolves after ms milliseconds for async simulation.
function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// Listener for 'parcel-booked': simulates a 2-second SMS notification without blocking the HTTP response.
parcelEvents.on('parcel-booked', async ({ trackingId, destinationCity, customerEmail }) => {
  try {
    console.log(
      `[NOTIFY] start | ${new Date().toISOString()} | Sending SMS to ${customerEmail} for ${trackingId} -> ${destinationCity}`
    );
    await delay(2000);
    console.log(
      `[NOTIFY] done  | ${new Date().toISOString()} | Notification sent for ${trackingId}`
    );
  } catch (err) {
    console.error('[NOTIFY] error | Failed to process notification:', err.message);
  }
});
