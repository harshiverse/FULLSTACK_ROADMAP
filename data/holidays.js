window.APP_DATA = window.APP_DATA || {};

/**
 * Official scheduled holidays across Jan–Jul 2027 (weekday classes shift to Working Saturdays/Sundays within the same week).
 * Users can also mark/unmark additional personal skip days directly in the UI.
 */
window.APP_DATA.officialHolidays = {
  "2027-01-14": {
    "type": "Holiday",
    "name": "Lohri",
    "reason": "Lohri festival holiday — class shifted to Working Saturday (16 Jan)"
  },
  "2027-01-15": {
    "type": "Holiday",
    "name": "Makar Sankranti",
    "reason": "Makar Sankranti festival holiday — class shifted forward"
  },
  "2027-01-26": {
    "type": "Holiday",
    "name": "Republic Day",
    "reason": "Republic Day national holiday — class shifted to Working Saturday (30 Jan)"
  },
  "2027-03-06": {
    "type": "Holiday",
    "name": "Maha Shivaratri",
    "reason": "Maha Shivaratri festival holiday (Saturday rest day observance)"
  },
  "2027-03-10": {
    "type": "Holiday",
    "name": "Eid al-Fitr",
    "reason": "Id-ul-Fitr (Eid al-Fitr) gazetted holiday — Week 9 shifted forward to Working Saturday (13 Mar)"
  },
  "2027-03-23": {
    "type": "Holiday",
    "name": "Holi",
    "reason": "Holi (Dhulandi) festival holiday — Week 11 HTML classes shifted forward to Working Saturday (27 Mar)"
  },
  "2027-03-26": {
    "type": "Holiday",
    "name": "Good Friday",
    "reason": "Good Friday gazetted holiday — Week 11 capstone shifted to Working Sunday (28 Mar)"
  },
  "2027-04-14": {
    "type": "Holiday",
    "name": "Ambedkar Jayanti",
    "reason": "Dr. B.R. Ambedkar Jayanti public holiday — Week 14 shifted forward to Working Saturday (17 Apr)"
  },
  "2027-04-15": {
    "type": "Holiday",
    "name": "Ram Navami",
    "reason": "Ram Navami festival holiday — Week 14 shifted to Working Sunday (18 Apr)"
  },
  "2027-04-19": {
    "type": "Holiday",
    "name": "Mahavir Jayanti",
    "reason": "Mahavir Jayanti gazetted holiday — Week 15 shifted forward to Working Saturday (24 Apr)"
  },
  "2027-05-01": {
    "type": "Holiday",
    "name": "Labour Day",
    "reason": "May Day / Maharashtra Day public holiday (Saturday rest day observance)"
  },
  "2027-05-17": {
    "type": "Holiday",
    "name": "Eid al-Adha",
    "reason": "Id-ul-Zuha (Bakrid) gazetted holiday — Week 19 shifted forward to Working Saturday (22 May)"
  },
  "2027-05-20": {
    "type": "Holiday",
    "name": "Buddha Purnima",
    "reason": "Buddha Purnima gazetted holiday — Week 19 shifted to Working Sunday (23 May)"
  },
  "2027-06-16": {
    "type": "Holiday",
    "name": "Muharram",
    "reason": "Muharram gazetted holiday — Week 23 shifted forward to Working Saturday (19 Jun)"
  }
};
