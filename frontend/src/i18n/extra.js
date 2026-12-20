export const extra = {
  en: {
    hosp: { title: 'Hospitals', viewDoctors: 'View doctors', empty: 'No hospitals found.', loading: 'Loading...', error: 'Could not load data. Is the server running?' },
    docs: { title: 'Doctors', allHospitals: 'All hospitals', book: 'Book appointment', fee: 'Fee', etb: 'ETB', empty: 'No doctors found.', filter: 'Hospital' },
    book: {
      title: 'Book an appointment', doctor: 'Doctor', date: 'Date', time: 'Available times',
      pickDate: 'Choose a date to see free times.', noSlots: 'No free times on this day. Try another date.',
      reason: 'Reason for visit (optional)', confirm: 'Confirm appointment',
      taken: 'This time was just taken. Please choose another.', onlyPatient: 'Only patient accounts can book appointments.',
      notFound: 'Doctor not found.', back: 'Back to doctors',
    },
    my: {
      title: 'My appointments', empty: 'No appointments yet.', bookNew: 'Book a new appointment',
      cancel: 'Cancel', move: 'Reschedule', confirm: 'Confirm', complete: 'Mark completed',
      confirmCancel: 'Cancel this appointment?', save: 'Save new time', close: 'Close',
      notifications: 'Notifications', noNotifications: 'No notifications.', markRead: 'Mark as read',
      patient: 'Patient', doctor: 'Doctor',
    },
    status: { PENDING: 'Pending', CONFIRMED: 'Confirmed', CANCELLED: 'Cancelled', COMPLETED: 'Completed' },
  },
  am: {
    hosp: { title: 'ሆስፒታሎች', viewDoctors: 'ሐኪሞችን ይመልከቱ', empty: 'ሆስፒታል አልተገኘም።', loading: 'በመጫን ላይ...', error: 'መረጃውን ማምጣት አልተቻለም። ሰርቨሩ እየሠራ ነው?' },
    docs: { title: 'ሐኪሞች', allHospitals: 'ሁሉም ሆስፒታሎች', book: 'ቀጠሮ ይያዙ', fee: 'ክፍያ', etb: 'ብር', empty: 'ሐኪም አልተገኘም።', filter: 'ሆስፒታል' },
    book: {
      title: 'ቀጠሮ ይያዙ', doctor: 'ሐኪም', date: 'ቀን', time: 'ነጻ ሰዓቶች',
      pickDate: 'ነጻ ሰዓቶችን ለማየት ቀን ይምረጡ።', noSlots: 'በዚህ ቀን ነጻ ሰዓት የለም። ሌላ ቀን ይሞክሩ።',
      reason: 'የመጡበት ምክንያት (አማራጭ)', confirm: 'ቀጠሮውን አረጋግጥ',
      taken: 'ይህ ሰዓት አሁን ተይዟል። እባክዎ ሌላ ይምረጡ።', onlyPatient: 'ቀጠሮ መያዝ የሚችሉት የታካሚ መለያዎች ብቻ ናቸው።',
      notFound: 'ሐኪሙ አልተገኘም።', back: 'ወደ ሐኪሞች ተመለስ',
    },
    my: {
      title: 'ቀጠሮዎቼ', empty: 'እስካሁን ቀጠሮ የለም።', bookNew: 'አዲስ ቀጠሮ ይያዙ',
      cancel: 'ሰርዝ', move: 'አዛውር', confirm: 'አረጋግጥ', complete: 'ተጠናቋል በል',
      confirmCancel: 'ይህ ቀጠሮ ይሰረዝ?', save: 'አዲሱን ሰዓት አስቀምጥ', close: 'ዝጋ',
      notifications: 'ማሳወቂያዎች', noNotifications: 'ማሳወቂያ የለም።', markRead: 'እንደተነበበ አድርግ',
      patient: 'ታካሚ', doctor: 'ሐኪም',
    },
    status: { PENDING: 'በመጠባበቅ ላይ', CONFIRMED: 'የተረጋገጠ', CANCELLED: 'የተሰረዘ', COMPLETED: 'የተጠናቀቀ' },
  },
}