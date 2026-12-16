// Made-up work mail shown by the decoy key (Esc), so a glance at the screen
// finds an ordinary, boring inbox. No real companies, people or products.
import type { Author, Post } from './model';

const MIN = 60_000;

function sender(id: string, name: string): Author {
  return { id: `decoy-${id}`, name, handle: id };
}

const IT = sender('servicedesk', 'IT Service Desk');
const SECURITY = sender('security', 'Information Security');
const PEOPLE = sender('people-team', 'People Team');
const FINANCE = sender('finance-ops', 'Finance Operations');
const FACILITIES = sender('facilities', 'Facilities');
const PMO = sender('pmo', 'Project Office');
const CAL = sender('calendar', 'Calendar');
const LEARNING = sender('learning', 'Learning & Development');

/** [sender, text (first line is the subject), minutes ago]. */
const MAIL: [Author, string, number][] = [
  [
    CAL,
    'Updated invitation: Weekly sync @ Thursday 10:00\nThe organizer moved this meeting 30 minutes later. Agenda: status by workstream, risks, next steps. Please update your notes in the shared folder before the call.',
    6,
  ],
  [
    SECURITY,
    'Action required: complete your quarterly access review\nYou are listed as an approver for 3 groups. Please confirm or remove access for each member by Friday. Reviews not completed by the deadline are escalated to your manager.',
    24,
  ],
  [
    PMO,
    'Status report template for Q1 planning\nAttached is the template for this quarter. Fill in milestones, owners and dependencies, and flag anything at risk in red. Reports are due Monday at noon.',
    51,
  ],
  [
    IT,
    'Scheduled maintenance this weekend\nThe VPN and file shares will be unavailable on Saturday from 22:00 to 02:00 while we apply security updates. Save your work and sign out before you leave on Friday.',
    95,
  ],
  [
    FINANCE,
    'Reminder: expense reports are due on the 25th\nSubmit receipts for this month through the expense portal. Reports submitted after the cut-off will be paid in the next cycle.',
    140,
  ],
  [
    PEOPLE,
    'Open enrollment closes next week\nReview your benefit selections and dependants before the window closes. If you make no changes, your current elections carry over.',
    210,
  ],
  [
    LEARNING,
    'Mandatory training: Data handling essentials (25 min)\nThis annual course is due by the end of the month. Your progress is saved automatically, so you can complete it in more than one sitting.',
    330,
  ],
  [
    FACILITIES,
    'Floor 3 meeting rooms closed for cleaning on Wednesday\nRooms 3A to 3F will be unavailable from 08:00 to 12:00. Bookings in those rooms have been moved to floor 5.',
    480,
  ],
  [
    IT,
    'Your password expires in 7 days\nChange it before it expires to avoid being locked out. Passwords must be at least 14 characters and cannot reuse your last 10 passwords.',
    1440 + 120,
  ],
  [
    PMO,
    'Minutes: steering committee\nDecisions: budget for phase 2 approved; vendor shortlist reduced to two. Actions: finalize the timeline (owner: delivery lead), circulate the risk register by Tuesday.',
    1440 + 300,
  ],
  [
    SECURITY,
    "Phishing simulation results\nThank you to everyone who reported last week's test message. Remember: hover over links before clicking, and report anything suspicious with the Report button.",
    2880 + 60,
  ],
  [
    PEOPLE,
    'Reminder: submit your timesheet\nTimesheets for the current period are due by 17:00 on Friday. Contact your line manager if you need an extension.',
    2880 + 400,
  ],
];

/** The decoy inbox, newest first. Ids start with "decoy-" so they never clash with real posts. */
export function decoyPosts(now: number = Date.now()): Post[] {
  return MAIL.map(([author, text, ago], i) => {
    const id = `decoy-${i}`;
    return {
      id,
      source: 'decoy',
      author,
      text,
      createdAt: now - ago * MIN,
      conversationId: id,
      media: [],
      metrics: {},
      url: '#',
    };
  });
}

/** How many of the newest decoy messages start out unread. */
export const DECOY_UNREAD = 3;
