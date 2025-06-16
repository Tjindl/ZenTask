require('dotenv').config();

module.exports = {
  port: process.env.PORT || 5001,
  email: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
    service: 'gmail'
  },
  reminderCheck: {
    cronSchedule: '* * * * *' // every minute
  }
};