import {
  format,
  startOfDay,
  endOfDay,
  addYears,
} from 'date-fns';
import { formatInTimeZone } from 'date-fns-tz';

// Import format constants
import {
  formatMySQLTimestamp,
} from '../constants/dates';

// Helper function to create a date with UTC 0
export const dateWithUTC0 = (dateString?: string | Date): Date => {
  if (!dateString) {
    return new Date();
  }
  
  let date: Date;
  if (typeof dateString === 'string') {
    // Try to parse ISO string or create a new date
    // Create a date from the string and treat it as UTC
    date = new Date(String(dateString + 'Z').replace('ZZ', 'Z')); // Adding 'Z' to treat as UTC
  } else {
    date = dateString;
  }
  
  // For now, we'll just return the date as is
  // In a more complete implementation, we would handle UTC conversion
  return date;
};

// Helper function to create a date from time string
export const dateFromTime = (timeString: string): Date => {
  const [hours, minutes] = timeString.split(':').map(Number);
  const date = new Date();
  date.setHours(hours, minutes, 0, 0);
  return date;
};

// Helper function to format MySQL timestamp to specified format
export const mySQLToFormat = (timestamp: string, formatString: string): string => {
  const date = dateWithUTC0(timestamp);
  return format(date, formatString);
};

// Helper function to convert date to MySQL format
export const dateToMySQL = (date: Date): string => {
  return formatInTimeZone(date, 'UTC', formatMySQLTimestamp);
};

// Helper function to remove timezone from date
export const dateDeleteTimezone = (date: Date): Date => {
  const formatted = format(date, formatMySQLTimestamp);
  // Create a new date from the formatted string, treating it as local time
  return new Date(formatted.replace(' ', 'T'));
};

// Helper function to convert unix timestamp to date
export const unixToDate = (unixTimestamp: number): Date => {
  return new Date(unixTimestamp * 1000);
};

// Helper function to get start of month
export const startOfMonth = (date: Date): Date => {
  const d = new Date(date.getFullYear(), date.getMonth(), 1);
  return startOfDay(d);
};

// Helper function to get end of month
export const endOfMonth = (date: Date): Date => {
  const d = new Date(date.getFullYear(), date.getMonth() + 1, 0);
  return endOfDay(d);
};

// Helper function to add years to a date
export const addYearsToDate = (date: Date, years: number): Date => {
  return addYears(date, years);
};

// Helper function to format UTC date string to Spanish date format without timezone conversion
export const formatUTCDateToSpanish = (utcDateString: string): string => {
  const date = new Date(utcDateString);
  const formattedDate = date.toLocaleDateString('es-ES', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  });
  const formattedTime = date.toLocaleTimeString('es-ES', {
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'UTC'
  });
  return `${formattedDate} ${formattedTime}`;
};

// Helper function to format ISO date string to dd/MM/yyyy HH:mm without timezone conversion
export const formatISOToDDMMYYYYHHMM = (isoDateString: string): string => {
  const date = new Date(isoDateString);
  const day = String(date.getUTCDate()).padStart(2, '0');
  const month = String(date.getUTCMonth() + 1).padStart(2, '0');
  const year = date.getUTCFullYear();
  const hours = String(date.getUTCHours()).padStart(2, '0');
  const minutes = String(date.getUTCMinutes()).padStart(2, '0');
  
  return `${day}/${month}/${year} ${hours}:${minutes}`;
};