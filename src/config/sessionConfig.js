export const SESSION_CONFIG = {
  // Session timeout in minutes (30 minutes)
  TIMEOUT_MINUTES: 30,
  
  // Key for storing session metadata in localStorage
  STORAGE_KEY: 'crimson_art_session_meta',
  
  // Events to track for the sliding window
  ACTIVITY_EVENTS: [
    'mousedown',
    'keydown',
    'scroll',
    'touchstart',
    'mousemove'
  ],
  
  // Check interval in milliseconds (how often to check for expiration)
  CHECK_INTERVAL_MS: 60000, // 1 minute
  
  // Warning threshold (optional, for future use)
  WARNING_MINUTES: 5
};