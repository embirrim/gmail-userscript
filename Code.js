// Emails sent to any of these addresses/domains are never moved to the inbox
const EXCLUDED_RECIPIENTS = [
  'coupahost.com',   // Coupa approvals
];

function moveSentToInbox() {
  const props = PropertiesService.getUserProperties();
  const now = Math.floor(Date.now() / 1000);
  const lastRun = Number(props.getProperty('lastRun')) || now - 300;
  const myEmail = Session.getActiveUser().getEmail().toLowerCase();

  const excluded = EXCLUDED_RECIPIENTS.map(r => `-to:${r}`).join(' ');
  const query = `in:sent -in:inbox -label:calendar-notifications ${excluded} after:${lastRun - 60}`;

  GmailApp.search(query, 0, 100).forEach(thread => {
    const messages = thread.getMessages();
    if (messages.length !== 1) return;

    const message = messages[0];
    if (isFromMe(message, myEmail) &&
        !isToExcluded(message) &&
        !isCalendarEmail(message)) {
      thread.moveToInbox();
    }
  });

  props.setProperty('lastRun', String(now));
}

// Excludes emails Google sends "on your behalf" (Drive shares, etc.)
function isFromMe(message, myEmail) {
  return message.getFrom().toLowerCase().includes(myEmail);
}

// Backup check on To/Cc in case the search filter misses something
function isToExcluded(message) {
  const recipients = (message.getTo() + ',' + message.getCc()).toLowerCase();
  return EXCLUDED_RECIPIENTS.some(r => recipients.includes(r.toLowerCase()));
}

// RSVPs, invites and event updates all contain a text/calendar part
function isCalendarEmail(message) {
  return /text\/calendar/i.test(message.getRawContent());
}
