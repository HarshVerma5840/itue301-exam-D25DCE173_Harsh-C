const EventEmitter = require('events');

// ParcelEventEmitter: Custom EventEmitter class for asynchronous parcel domain events.
class ParcelEventEmitter extends EventEmitter {}

// Export a single shared instance so emitters and listeners share the same event bus.
module.exports = new ParcelEventEmitter();
