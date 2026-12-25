// Fictional first-run workspace. These records are only inserted during database setup.
export const tickets = [
  {
    "id": 1048,
    "requester": "Maya Chen",
    "title": "VPN keeps disconnecting",
    "description": "Hi team, my VPN connects but drops every three or four minutes. I’ve restarted my laptop and my router, but it keeps happening. I have a client call in an hour. Can you help?",
    "category": "Networking",
    "priority": "High",
    "status": "New",
    "assignedTo": "",
    "summary": "Maya’s VPN connects successfully, then drops every few minutes. Restarting both devices didn’t help.",
    "suggestedAction": "Check whether the issue affects other remote users. Ask Maya for the time of the last drop and any error message.",
    "minutesAgo": 4,
    "events": []
  },
  {
    "id": 1047,
    "requester": "Darius Hill",
    "title": "Can’t reset my Microsoft 365 password",
    "description": "The reset page says it can’t verify me. I need email before a client meeting this afternoon.",
    "category": "Account",
    "priority": "High",
    "status": "In Progress",
    "assignedTo": "Casey Morgan",
    "summary": "The reset page says it can’t verify me. I need email before a client meeting this afternoon.",
    "suggestedAction": "Confirm what access is needed and follow the team’s verification process.",
    "minutesAgo": 12,
    "events": [
      {
        "type": "assignment",
        "body": "Assigned to Casey Morgan",
        "author": "Casey Morgan"
      },
      {
        "type": "status",
        "body": "Status changed to In Progress",
        "author": "Casey Morgan"
      },
      {
        "type": "note",
        "body": "The requester is available until 2 PM. Follow the standard identity check before making changes.",
        "author": "Casey Morgan"
      }
    ]
  },
  {
    "id": 1046,
    "requester": "Ana Torres",
    "title": "Second monitor not detected",
    "description": "The dock powers my laptop, but Windows doesn’t see the second display over HDMI.",
    "category": "Hardware",
    "priority": "Medium",
    "status": "Waiting",
    "assignedTo": "Noah Bennett",
    "summary": "The dock powers my laptop, but Windows doesn’t see the second display over HDMI.",
    "suggestedAction": "Check the device model, connection and any changes to the setup.",
    "minutesAgo": 26,
    "events": [
      {
        "type": "assignment",
        "body": "Assigned to Noah Bennett",
        "author": "Noah Bennett"
      },
      {
        "type": "status",
        "body": "Status changed to Waiting",
        "author": "Noah Bennett"
      },
      {
        "type": "reply",
        "body": "Hi Ana, can you check the monitor’s input setting and tell me which dock you’re using?",
        "author": "Noah Bennett"
      }
    ]
  },
  {
    "id": 1045,
    "requester": "Evan Reed",
    "title": "Figma desktop app won’t launch",
    "description": "The desktop app closes immediately after it opens. The browser version still works.",
    "category": "Software",
    "priority": "Medium",
    "status": "New",
    "assignedTo": "",
    "summary": "The desktop app closes immediately after it opens. The browser version still works.",
    "suggestedAction": "Check the version and find out whether the issue can be reproduced.",
    "minutesAgo": 41,
    "events": []
  },
  {
    "id": 1044,
    "requester": "Priya Nair",
    "title": "Suspicious sign-in notification",
    "description": "I received an unexpected sign-in notice this morning. I reported it using the company tool.",
    "category": "Security",
    "priority": "High",
    "status": "In Progress",
    "assignedTo": "Casey Morgan",
    "summary": "I received an unexpected sign-in notice this morning. I reported it using the company tool.",
    "suggestedAction": "Confirm receipt and route the report to the security team.",
    "minutesAgo": 56,
    "events": [
      {
        "type": "assignment",
        "body": "Assigned to Casey Morgan",
        "author": "Casey Morgan"
      },
      {
        "type": "status",
        "body": "Status changed to In Progress",
        "author": "Casey Morgan"
      }
    ]
  },
  {
    "id": 1043,
    "requester": "Lucy Brooks",
    "title": "Access to the shared drive",
    "description": "Could you give me access to the design team’s archive when you get a chance?",
    "category": "Account",
    "priority": "Low",
    "status": "New",
    "assignedTo": "",
    "summary": "Could you give me access to the design team’s archive when you get a chance?",
    "suggestedAction": "Confirm what access is needed and follow the team’s verification process.",
    "minutesAgo": 82,
    "events": []
  },
  {
    "id": 1042,
    "requester": "Daniel Kim",
    "title": "Conference room Wi-Fi is slow",
    "description": "Video calls cut out in the large conference room. Other rooms seem fine.",
    "category": "Networking",
    "priority": "Medium",
    "status": "Waiting",
    "assignedTo": "Amara Lewis",
    "summary": "Video calls cut out in the large conference room. Other rooms seem fine.",
    "suggestedAction": "Confirm who else is affected and compare the timing across devices.",
    "minutesAgo": 108,
    "events": [
      {
        "type": "assignment",
        "body": "Assigned to Amara Lewis",
        "author": "Amara Lewis"
      },
      {
        "type": "status",
        "body": "Status changed to Waiting",
        "author": "Amara Lewis"
      }
    ]
  },
  {
    "id": 1041,
    "requester": "Layla Hassan",
    "title": "Keyboard replacement request",
    "description": "A few keys on my desk keyboard have stopped responding. Can I request a replacement?",
    "category": "Hardware",
    "priority": "Low",
    "status": "New",
    "assignedTo": "",
    "summary": "A few keys on my desk keyboard have stopped responding. Can I request a replacement?",
    "suggestedAction": "Check the device model, connection and any changes to the setup.",
    "minutesAgo": 145,
    "events": []
  },
  {
    "id": 1040,
    "requester": "Marcus Scott",
    "title": "Calendar events are missing",
    "description": "New invitations show up on my phone but not in the desktop app.",
    "category": "Software",
    "priority": "Medium",
    "status": "In Progress",
    "assignedTo": "Casey Morgan",
    "summary": "New invitations show up on my phone but not in the desktop app.",
    "suggestedAction": "Check the version and find out whether the issue can be reproduced.",
    "minutesAgo": 198,
    "events": [
      {
        "type": "assignment",
        "body": "Assigned to Casey Morgan",
        "author": "Casey Morgan"
      },
      {
        "type": "status",
        "body": "Status changed to In Progress",
        "author": "Casey Morgan"
      }
    ]
  },
  {
    "id": 1039,
    "requester": "Sofia Lin",
    "title": "Printer shows offline",
    "description": "The third-floor printer shows offline even after a restart.",
    "category": "Hardware",
    "priority": "Medium",
    "status": "In Progress",
    "assignedTo": "Ravi Patel",
    "summary": "The third-floor printer shows offline even after a restart.",
    "suggestedAction": "Check the device model, connection and any changes to the setup.",
    "minutesAgo": 252,
    "events": [
      {
        "type": "assignment",
        "body": "Assigned to Ravi Patel",
        "author": "Ravi Patel"
      },
      {
        "type": "status",
        "body": "Status changed to In Progress",
        "author": "Ravi Patel"
      }
    ]
  },
  {
    "id": 1038,
    "requester": "Owen Price",
    "title": "Add a guest to our workspace",
    "description": "Our contractor needs access to the weekly planning space for the next few days.",
    "category": "Account",
    "priority": "Low",
    "status": "Waiting",
    "assignedTo": "Casey Morgan",
    "summary": "Our contractor needs access to the weekly planning space for the next few days.",
    "suggestedAction": "Confirm what access is needed and follow the team’s verification process.",
    "minutesAgo": 310,
    "events": [
      {
        "type": "assignment",
        "body": "Assigned to Casey Morgan",
        "author": "Casey Morgan"
      },
      {
        "type": "status",
        "body": "Status changed to Waiting",
        "author": "Casey Morgan"
      }
    ]
  },
  {
    "id": 1037,
    "requester": "Helen Foster",
    "title": "New starter equipment list",
    "description": "What information do you need for a new starter equipment request?",
    "category": "Other",
    "priority": "Low",
    "status": "New",
    "assignedTo": "",
    "summary": "What information do you need for a new starter equipment request?",
    "suggestedAction": "Clarify what is needed and when, then confirm the next owner.",
    "minutesAgo": 425,
    "events": []
  },
  {
    "id": 1036,
    "requester": "Leo Parker",
    "title": "Update the meeting room display",
    "description": "The room display was showing the old name. The updated name is now visible.",
    "category": "Hardware",
    "priority": "Low",
    "status": "Resolved",
    "assignedTo": "Casey Morgan",
    "summary": "The room display was showing the old name. The updated name is now visible.",
    "suggestedAction": "Check the device model, connection and any changes to the setup.",
    "minutesAgo": 640,
    "events": [
      {
        "type": "assignment",
        "body": "Assigned to Casey Morgan",
        "author": "Casey Morgan"
      },
      {
        "type": "status",
        "body": "Status changed to Resolved",
        "author": "Casey Morgan"
      }
    ]
  },
  {
    "id": 1035,
    "requester": "Maya Chen",
    "title": "Unable to open expense reports",
    "description": "The finance portal was showing a blank page. The update fixed it.",
    "category": "Software",
    "priority": "Medium",
    "status": "Resolved",
    "assignedTo": "Amara Lewis",
    "summary": "The finance portal was showing a blank page. The update fixed it.",
    "suggestedAction": "Check the version and find out whether the issue can be reproduced.",
    "minutesAgo": 1120,
    "events": [
      {
        "type": "assignment",
        "body": "Assigned to Amara Lewis",
        "author": "Amara Lewis"
      },
      {
        "type": "status",
        "body": "Status changed to Resolved",
        "author": "Amara Lewis"
      }
    ]
  },
  {
    "id": 1034,
    "requester": "Priya Nair",
    "title": "Onboarding guide request",
    "description": "Can you send me the onboarding guide for next week?",
    "category": "Other",
    "priority": "Low",
    "status": "Resolved",
    "assignedTo": "Ravi Patel",
    "summary": "Can you send me the onboarding guide for next week?",
    "suggestedAction": "Clarify what is needed and when, then confirm the next owner.",
    "minutesAgo": 1730,
    "events": [
      {
        "type": "assignment",
        "body": "Assigned to Ravi Patel",
        "author": "Ravi Patel"
      },
      {
        "type": "status",
        "body": "Status changed to Resolved",
        "author": "Ravi Patel"
      }
    ]
  },
  {
    "id": 1033,
    "requester": "Darius Hill",
    "title": "Email sync on phone",
    "description": "I can receive messages again. Thanks for the help!",
    "category": "Account",
    "priority": "Medium",
    "status": "Resolved",
    "assignedTo": "Noah Bennett",
    "summary": "I can receive messages again. Thanks for the help!",
    "suggestedAction": "Confirm what access is needed and follow the team’s verification process.",
    "minutesAgo": 2290,
    "events": [
      {
        "type": "assignment",
        "body": "Assigned to Noah Bennett",
        "author": "Noah Bennett"
      },
      {
        "type": "status",
        "body": "Status changed to Resolved",
        "author": "Noah Bennett"
      }
    ]
  }
];

export const articles = [
  {
    "id": "kb-vpn",
    "category": "Networking",
    "title": "Troubleshoot a VPN that drops",
    "summary": "Narrow down connection drops before asking someone to change their setup.",
    "steps": [
      "Record the time of the last disconnect and the exact error, if any.",
      "Ask whether other users on the same gateway are affected.",
      "Compare the connection with other apps during a drop.",
      "Send timestamps and the client version to the network team if the issue persists."
    ],
    "helpfulCount": 18
  },
  {
    "id": "kb-password",
    "category": "Account",
    "title": "Restore account access",
    "summary": "Handle a blocked sign-in or failed self-service reset.",
    "steps": [
      "Record the error without collecting passwords or codes.",
      "Follow the organization’s identity verification process.",
      "Use the approved recovery flow and confirm that the user can sign in."
    ],
    "helpfulCount": 14
  },
  {
    "id": "kb-monitor",
    "category": "Hardware",
    "title": "Connect a second monitor",
    "summary": "Check a display that disappears when attached to a dock.",
    "steps": [
      "Confirm that the monitor is on the expected input.",
      "Try a known working cable and port.",
      "Check the display settings and record the monitor and dock models."
    ],
    "helpfulCount": 9
  },
  {
    "id": "kb-software",
    "category": "Software",
    "title": "Diagnose an app that will not open",
    "summary": "Gather enough detail to reproduce the launch failure.",
    "steps": [
      "Confirm the app and operating system versions.",
      "Check whether the issue occurs on a second device.",
      "Record the error and steps that led to it for the application owner."
    ],
    "helpfulCount": 8
  },
  {
    "id": "kb-phishing",
    "category": "Security",
    "title": "Report a suspicious message",
    "summary": "Route an unusual message to the team responsible for review.",
    "steps": [
      "Ask the requester to avoid interacting with the message.",
      "Use the approved reporting channel.",
      "Keep the incident reference in a team note for follow-up."
    ],
    "helpfulCount": 12
  },
  {
    "id": "kb-handoff",
    "category": "Other",
    "title": "Prepare a support handoff",
    "summary": "Give the next technician a useful starting point.",
    "steps": [
      "Summarize who is affected and when the problem began.",
      "List the checks already completed.",
      "Name the next owner and the outstanding question."
    ],
    "helpfulCount": 4
  }
];
