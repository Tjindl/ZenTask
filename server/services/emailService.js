const nodemailer = require('nodemailer');
const config = require('../config/config');

// Configure and create email transport client for sending emails
const transporter = nodemailer.createTransport({
  service: config.email.service,
  auth: {
    user: config.email.user,
    pass: config.email.pass
  }
});

/**
 * Formats the time remaining until a deadline in a human-readable format
 * @param {Date} deadline - The deadline date to check
 * @returns {string} Human readable string like "in 2 hours" or "overdue"
 */
function formatTimeLeft(deadline) {
  const now = new Date();
  const due = new Date(deadline);
  const diffHours = Math.round((due - now) / (1000 * 60 * 60));
  
  if (diffHours < 0) return 'overdue';
  if (diffHours === 0) return 'in less than an hour';
  if (diffHours < 24) return `in ${diffHours} hours`;
  const diffDays = Math.round(diffHours / 24);
  return `in ${diffDays} days`;
}

/**
 * Sends an email reminder for a todo task
 * @param {Object} todo - The todo task object containing text and deadline
 * @param {Object} reminder - The reminder object containing email and reminder time
 * @returns {Promise} Result of sending the email
 */
async function sendReminderEmail(todo, reminder) {
  const emailContent = {
    from: config.email.user,
    to: reminder.email,
    subject: `Reminder: Task "${todo.text}" is due ${formatTimeLeft(todo.deadline)}`,
    html: `
      <h2>Task Reminder</h2>
      <p>Your task "${todo.text}" is due ${formatTimeLeft(todo.deadline)}</p>
      <p>Task details:</p>
      <ul>
        <li>Due date: ${new Date(todo.deadline).toLocaleString()}</li>
        <li>Status: ${todo.completed ? 'Completed' : 'Pending'}</li>
      </ul>
    `
  };

  console.log('Attempting to send email:', {
    to: reminder.email,
    subject: emailContent.subject
  });

  try {
    const info = await transporter.sendMail(emailContent);
    console.log('Email sent successfully:', info.response);
    return info;
  } catch (error) {
    console.error('Error sending email:', {
      error: error.message,
      stack: error.stack
    });
    throw error;
  }
}

/**
 * Verifies the email configuration by testing the connection
 * @returns {Promise} Resolves if email config is valid, rejects if there's an error
 */
function verifyEmailConfig() {
  return new Promise((resolve, reject) => {
    transporter.verify((error, success) => {
      if (error) {
        console.error('Email configuration error:', error);
        reject(error);
      } else {
        console.log('Email server is ready to send messages');
        console.log('Using email account:', config.email.user);
        resolve(success);
      }
    });
  });
}

module.exports = {
  sendReminderEmail,
  verifyEmailConfig,
  formatTimeLeft
};