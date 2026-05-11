/**
 * Utility functions for handling Kolkata (IST) timezone
 * IST is UTC+5:30 (Indian Standard Time)
 */

/**
 * Get current time in Kolkata timezone (IST)
 * Returns a Date object that represents the current IST time
 * Note: JavaScript Date objects are always in UTC internally, but we use IST offset for calculations
 * @returns Date object representing current Kolkata time
 */
export const getKolkataTime = (): Date => {
  const now = new Date();
  // IST is UTC+5:30
  // JavaScript Date.getTime() returns UTC milliseconds
  // We'll use this for comparison, but when displaying, use IST offset
  return now;
};

/**
 * Get current IST time in milliseconds (UTC + 5:30 offset)
 * @returns Number of milliseconds since epoch in IST
 */
export const getKolkataTimeMs = (): number => {
  const now = new Date();
  const istOffset = 5.5 * 60 * 60 * 1000; // 5 hours 30 minutes in milliseconds
  return now.getTime() + istOffset;
};

/**
 * Convert a date string or Date object to Kolkata timezone
 * @param date - Date string or Date object
 * @returns Date object representing the time in Kolkata timezone context
 */
export const convertToKolkataTime = (date: string | Date): Date => {
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  
  // If date is invalid, return current Kolkata time
  if (isNaN(dateObj.getTime())) {
    return getKolkataTime();
  }
  
  // If the date string includes 'Z' or timezone offset, it's already in UTC
  if (typeof date === 'string' && (date.includes('Z') || date.includes('+') || date.includes('-'))) {
    // Parse as UTC and convert to IST
    const utcTime = dateObj.getTime();
    const istOffset = 5.5 * 60 * 60 * 1000; // 5 hours 30 minutes
    return new Date(utcTime + istOffset);
  }
  
  // If date string doesn't have timezone info, assume it's in IST already
  // Just return the date object as-is (JavaScript Date objects are timezone-aware)
  return dateObj;
};

/**
 * Check if current time is within 15 minutes before gig start time OR start time has passed
 * Uses Kolkata timezone (IST) for comparison
 * @param startTime - Gig start time (Date object or string)
 * @returns true if less than 15 minutes remain before start OR start time has passed, false otherwise
 */
export const isWithin15MinutesBeforeStart = (startTime: Date | string): boolean => {
  const now = new Date();
  const gigStartDate = typeof startTime === 'string' ? new Date(startTime) : startTime;
  
  // If start time has passed, return true (booking should be disabled)
  if (now >= gigStartDate) {
    return true;
  }
  
  // Get time difference in milliseconds
  const timeDifference = gigStartDate.getTime() - now.getTime();
  const minutesRemaining = timeDifference / (1000 * 60);
  
  // If less than 15 minutes remain, return true (booking should be disabled)
  // Example: 
  // - Gig starts at 1pm, current time is 12:45pm -> 15 min remaining -> booking still available
  // - Gig starts at 1pm, current time is 12:46pm -> ~14 min remaining -> booking disabled
  // - Gig starts at 1pm, current time is 1:00pm or later -> booking disabled (handled above)
  return minutesRemaining < 15;
};

/**
 * Check if gig start time has passed (current time is after or equal to start time)
 * Uses Kolkata timezone (IST) for comparison
 * @param startTime - Gig start time (Date object or string)
 * @returns true if start time has passed, false otherwise
 */
export const hasStartTimePassed = (startTime: Date | string): boolean => {
  const now = new Date();
  const gigStartDate = typeof startTime === 'string' ? new Date(startTime) : startTime;
  
  return now >= gigStartDate;
};

/**
 * Check if gig has passed (current time is after end time)
 * Uses Kolkata timezone (IST) for comparison
 * @param endTime - Gig end time (Date object or string)
 * @returns true if gig has passed, false otherwise
 */
export const hasGigPassed = (endTime: Date | string): boolean => {
  const now = new Date();
  const gigEndDate = typeof endTime === 'string' ? new Date(endTime) : endTime;
  
  return now > gigEndDate;
};

/**
 * Check if gig can be booked based on Kolkata timezone
 * - Booking allowed only if more than 15 minutes before start time
 * - Booking disabled if less than 15 minutes remain or gig has passed
 * @param startTime - Gig start time (Date object or string)
 * @param endTime - Gig end time (Date object or string)
 * @param canBookFromAPI - Whether gig can be booked according to API
 * @param isBooked - Whether gig is already booked
 * @returns true if gig can be booked, false otherwise
 */
export const canBookGig = (
  startTime: Date | string,
  endTime: Date | string,
  canBookFromAPI: boolean = true,
  isBooked: boolean = false
): boolean => {
  // If already booked, cannot book again
  if (isBooked) {
    return false;
  }
  
  // If API says cannot book, respect that
  if (!canBookFromAPI) {
    return false;
  }
  
  // Check if gig end time has passed
  if (hasGigPassed(endTime)) {
    return false;
  }
  
  // Check if start time has passed OR less than 15 minutes remain before start
  // This means booking is disabled if:
  // 1. Start time has already passed (e.g., gig started at 1pm, current time is 1:30pm)
  // 2. Less than 15 minutes remain before start (e.g., gig starts at 1pm, current time is 12:46pm)
  if (isWithin15MinutesBeforeStart(startTime)) {
    return false;
  }
  
  return true;
};

/**
 * Get time remaining until gig start in minutes
 * @param startTime - Gig start time (Date object or string)
 * @returns Number of minutes remaining, or null if time has passed
 */
export const getMinutesUntilStart = (startTime: Date | string): number | null => {
  const kolkataTime = getKolkataTime();
  const gigStartTime = convertToKolkataTime(startTime);
  
  const timeDifference = gigStartTime.getTime() - kolkataTime.getTime();
  const minutesRemaining = timeDifference / (1000 * 60);
  
  return minutesRemaining > 0 ? Math.floor(minutesRemaining) : null;
};

