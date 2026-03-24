const Event = require("../models/Event");
const guidePhoneByDepartment = {
  "Computer Science Engineering": "+91 90011 10001",
  "Electronics & Communication": "+91 90011 10002",
  "Mechanical Engineering": "+91 90011 10003",
  "Civil Engineering": "+91 90011 10004",
  "Electrical Engineering": "+91 90011 10005",
  "AI & Data Science": "+91 90011 10006",
  "Information Technology": "+91 90011 10007"
};

const eventsSeed = [
  {
    eventId: "cse-hackathon",
    department: "Computer Science Engineering",
    title: "24-Hour Hackathon",
    description: "Build a working prototype for campus or social innovation with full-stack development.",
    isTeamEvent: true,
    teamSize: 4,
    fee: 300,
    address: "Main Innovation Lab, Block A",
    time: "March 28, 2026 | 9:00 AM",
    guide: "Dr. Anjali Mehta (CSE Department)",
    rules: [
      "Maximum team size is 4 members.",
      "All code must be developed during event timeline only.",
      "Use of pre-built templates is allowed, pre-built full solutions are not allowed.",
      "Final demo and repository submission are mandatory."
    ]
  },
  {
    eventId: "cse-codewars",
    department: "Computer Science Engineering",
    title: "CodeWars Sprint",
    description: "Algorithmic coding contest with three rounds of increasing difficulty.",
    isTeamEvent: false,
    teamSize: 1,
    fee: 100,
    address: "Digital Lab 2, Block A",
    time: "March 27, 2026 | 11:00 AM",
    guide: "Prof. Rohit Sinha",
    rules: [
      "Individual participation only.",
      "Contest duration is 90 minutes.",
      "Multiple language support as per platform list.",
      "Tie-break based on penalty time."
    ]
  },
  {
    eventId: "ece-iot",
    department: "Electronics & Communication",
    title: "IoT Circuit Challenge",
    description: "Design and demo an IoT-enabled smart monitoring device using sensors.",
    isTeamEvent: true,
    teamSize: 3,
    fee: 200,
    address: "Embedded Systems Lab, Block C",
    time: "March 29, 2026 | 10:00 AM",
    guide: "Dr. Kavita Rao",
    rules: [
      "Teams of up to 3 members are allowed.",
      "Prototype must include at least one live sensor output.",
      "Project explanation must include block diagram and use-case.",
      "Judging based on innovation, reliability, and presentation."
    ]
  },
  {
    eventId: "ece-vlsi",
    department: "Electronics & Communication",
    title: "VLSI Design Quest",
    description: "Mini project on digital design optimization and simulation.",
    isTeamEvent: false,
    teamSize: 1,
    fee: 0,
    address: "Microelectronics Lab, Block C",
    time: "March 29, 2026 | 2:00 PM",
    guide: "Prof. S. Narayanan",
    rules: [
      "Solo event with two technical rounds.",
      "Participants should submit simulation report at the end.",
      "Reference sheets allowed; internet browsing is restricted.",
      "Evaluation based on design quality and timing results."
    ]
  },
  {
    eventId: "mech-cad",
    department: "Mechanical Engineering",
    title: "CAD Model Marathon",
    description: "Create high-precision 3D CAD models from real engineering constraints.",
    isTeamEvent: false,
    teamSize: 1,
    fee: 100,
    address: "CAD Centre, Workshop Building",
    time: "March 28, 2026 | 1:00 PM",
    guide: "Dr. Priya Kulkarni",
    rules: [
      "Individual design challenge.",
      "Model should satisfy dimensions in provided problem statement.",
      "Submission format: native CAD file plus PDF preview.",
      "Extra points for manufacturability-ready design."
    ]
  },
  {
    eventId: "civil-bridge",
    department: "Civil Engineering",
    title: "Bridge Build Off",
    description: "Construct a scaled model bridge and test load efficiency and stability.",
    isTeamEvent: true,
    teamSize: 4,
    fee: 250,
    address: "Structural Lab, Block D",
    time: "March 30, 2026 | 10:30 AM",
    guide: "Prof. Aman Verma",
    rules: [
      "Teams up to 4 members.",
      "Bridge must be built within provided material constraints.",
      "Load test and failure analysis are part of evaluation.",
      "Late reporting teams may lose attempt priority."
    ]
  },
  {
    eventId: "ee-grid",
    department: "Electrical Engineering",
    title: "Smart Grid Simulation",
    description: "Simulate and optimize distribution models for a smart micro-grid scenario.",
    isTeamEvent: true,
    teamSize: 3,
    fee: 150,
    address: "Power Systems Lab, Block E",
    time: "March 30, 2026 | 12:00 PM",
    guide: "Dr. Neel Joshi",
    rules: [
      "Team event with max 3 members.",
      "Simulation setup should include fault and recovery handling.",
      "Energy efficiency score impacts final ranking.",
      "Final output submission and viva are compulsory."
    ]
  },
  {
    eventId: "aids-ml",
    department: "AI & Data Science",
    title: "Machine Learning Faceoff",
    description: "Train and benchmark ML models on a surprise analytics dataset.",
    isTeamEvent: true,
    teamSize: 3,
    fee: 300,
    address: "AI Lab, New Tech Tower",
    time: "March 31, 2026 | 9:30 AM",
    guide: "Dr. Sana Qureshi",
    rules: [
      "Teams up to 3 members.",
      "Model training logs and approach explanation are mandatory.",
      "Use of external public datasets is not allowed unless specified.",
      "Leaderboard rank plus model explainability determine winners."
    ]
  },
  {
    eventId: "cse-equinox26",
    department: "Computer Science Engineering",
    title: "Equinox '26 - Debuggers Club",
    description:
      "A mega event series with multiple themed competitions. Open the event to explore all sub-events and register separately.",
    posterUrl: "/posters/equinox26.svg",
    isTeamEvent: true,
    teamSize: 4,
    fee: 300,
    address: "Computer Department, 2nd Floor",
    time: "March 27 & 28, 2026",
    guide: "Debuggers Club Coordinators",
    rules: [
      "One registration per sub-event.",
      "Participation fee once paid is non-refundable.",
      "Carry college ID for every round."
    ],
    subEvents: [
      {
        subEventId: "murder-mystery",
        title: "Murder Mystery",
        description: "Logic driven murder mystery investigation challenge.",
        isTeamEvent: true,
        teamSize: 3,
        fee: 100,
        time: "March 27, 2026 | 8:30 AM",
        rules: ["Team up to 3.", "No external internet help during clues.", "Final explanation round is mandatory."]
      },
      {
        subEventId: "ai-auction-war",
        title: "AI Auction War",
        description: "AI solution design under bidding constraints.",
        isTeamEvent: true,
        teamSize: 3,
        fee: 100,
        time: "March 27, 2026 | 11:30 AM",
        rules: ["Team up to 3.", "Budget constraints must be followed.", "Model rationale must be presented."]
      },
      {
        subEventId: "coding-blackjack",
        title: "Coding Blackjack",
        description: "Risk-based coding challenge inspired by Blackjack.",
        isTeamEvent: false,
        teamSize: 1,
        fee: 100,
        time: "March 27, 2026 | 1:00 PM",
        rules: ["Individual event.", "Time-based scoring.", "Penalty for failed submissions."]
      },
      {
        subEventId: "treasure-hunt",
        title: "Treasure Hunt",
        description: "Campus-wide logical and clue-based hunt.",
        isTeamEvent: true,
        teamSize: 4,
        fee: 100,
        time: "March 28, 2026 | 8:00 AM",
        rules: ["Team up to 4.", "All checkpoints are mandatory.", "Fair play violations lead to disqualification."]
      },
      {
        subEventId: "project-competn",
        title: "Project Compet'n",
        description: "Technical showcase on innovation and feasibility.",
        isTeamEvent: true,
        teamSize: 3,
        fee: 100,
        time: "March 28, 2026 | 9:00 AM",
        rules: ["Team up to 3.", "Live demo required.", "Judging on innovation and practicality."]
      },
      {
        subEventId: "web3-workshop",
        title: "Web3 Workshop",
        description: "Smart development workshop on Avalanche blockchain.",
        isTeamEvent: false,
        teamSize: 1,
        fee: 100,
        time: "March 28, 2026 | 10:00 AM",
        rules: ["Individual participation.", "Hands-on task completion required.", "Attendance for full session mandatory."]
      },
      {
        subEventId: "codeprix-1",
        title: "CodePrix 1.0",
        description: "Formula 1 themed multi-round coding competition.",
        isTeamEvent: true,
        teamSize: 2,
        fee: 100,
        time: "March 28, 2026 | 1:30 PM",
        rules: ["Team of 2.", "Three rounds elimination format.", "Penalty-based tie breaker."]
      }
    ]
  },
  {
    eventId: "cse-ignition-hackverse",
    department: "Computer Science Engineering",
    title: "Ignition Hackverse",
    description:
      "National-level hackathon with 2 rounds (Ideathon + Hackathon), 4 tracks, and one of Pune's biggest prize pools.",
    posterUrl: "/posters/ignition-hackverse.svg",
    isTeamEvent: true,
    teamSize: 4,
    fee: 599,
    address: "Pune Vidhyarthi Griha's College of Engineering, Technology and Management, Pune",
    time: "April 3-4, 2026 | National Level Hackathon",
    guide: "Sakshi Patil, Aryan Patil, Manaswi Dasi",
    guidePhone: "+91 9637271127 / +91 8806051555 / +91 7719948177",
    rules: [
      "Team size: 2 to 4 members.",
      "Total tracks: 4.",
      "Registration fee is INR 599 per team.",
      "Food and accommodation are provided.",
      "Carry valid college ID during all rounds.",
      "Exciting goodies and certificates for all participants."
    ],
    subEvents: [
      {
        subEventId: "ideathon-round",
        title: "Round 1: Ideathon",
        description: "Initial idea and solution design round for shortlisted teams.",
        isTeamEvent: true,
        teamSize: 4,
        fee: 599,
        time: "April 3, 2026",
        rules: [
          "Team pitch must include architecture and feasibility.",
          "Presentation slot is strictly timed.",
          "Top teams move to Round 2."
        ]
      },
      {
        subEventId: "hackathon-round",
        title: "Round 2: Hackathon",
        description: "Prototype build and final demo round for shortlisted teams.",
        isTeamEvent: true,
        teamSize: 4,
        fee: 0,
        time: "April 4, 2026",
        rules: [
          "Only shortlisted teams can participate.",
          "Code submission and final demo are mandatory.",
          "Judging on innovation, impact, and execution."
        ]
      },
      {
        subEventId: "track-1",
        title: "Track 1",
        description: "Track-based problem statement challenge.",
        isTeamEvent: true,
        teamSize: 4,
        fee: 0,
        time: "April 3-4, 2026",
        rules: ["Track-specific evaluation criteria apply."]
      },
      {
        subEventId: "track-2",
        title: "Track 2",
        description: "Track-based problem statement challenge.",
        isTeamEvent: true,
        teamSize: 4,
        fee: 0,
        time: "April 3-4, 2026",
        rules: ["Track-specific evaluation criteria apply."]
      },
      {
        subEventId: "track-3",
        title: "Track 3",
        description: "Track-based problem statement challenge.",
        isTeamEvent: true,
        teamSize: 4,
        fee: 0,
        time: "April 3-4, 2026",
        rules: ["Track-specific evaluation criteria apply."]
      },
      {
        subEventId: "track-4",
        title: "Track 4",
        description: "Track-based problem statement challenge.",
        isTeamEvent: true,
        teamSize: 4,
        fee: 0,
        time: "April 3-4, 2026",
        rules: ["Track-specific evaluation criteria apply."]
      }
    ]
  },
  {
    eventId: "cse-webx",
    department: "Computer Science Engineering",
    title: "WebX Build Challenge",
    description: "Design and build a responsive web app with clear accessibility and performance goals.",
    isTeamEvent: true,
    teamSize: 3,
    fee: 200,
    address: "Software Studio, Block A",
    time: "April 1, 2026 | 10:00 AM",
    guide: "Prof. Nidhi Bansal",
    rules: [
      "Teams up to 3 members.",
      "Mandatory responsive design for mobile and desktop.",
      "Accessibility checks must be demonstrated in final demo.",
      "Source code must be submitted before deadline."
    ]
  },
  {
    eventId: "it-cloudops",
    department: "Information Technology",
    title: "CloudOps Challenge",
    description: "Deploy and optimize a cloud-native service with monitoring and incident response tasks.",
    isTeamEvent: true,
    teamSize: 3,
    fee: 200,
    address: "IT Systems Lab, Block B",
    time: "April 4, 2026 | 10:00 AM",
    guide: "Prof. Kunal Deshmukh",
    rules: [
      "Teams up to 3 members.",
      "Deployment must include logging and alerting setup.",
      "Incident scenario handling is part of evaluation.",
      "Submission must include architecture diagram."
    ]
  },
  {
    eventId: "it-cyberdefense",
    department: "Information Technology",
    title: "Cyber Defense Arena",
    description: "Defend simulated systems against attack scenarios and submit incident reports.",
    isTeamEvent: true,
    teamSize: 2,
    fee: 150,
    address: "Cyber Security Lab, Block B",
    time: "April 4, 2026 | 2:00 PM",
    guide: "Dr. Rutuja Bendre",
    rules: [
      "Teams of 2 participants.",
      "Blue-team style defense and recovery rounds.",
      "Use only approved tools during the challenge.",
      "Points based on detection speed and mitigation quality."
    ]
  },
  {
    eventId: "ece-robotics",
    department: "Electronics & Communication",
    title: "Line-Follower Robotics",
    description: "Build and tune a robot for speed and stability on a dynamic line track.",
    isTeamEvent: true,
    teamSize: 4,
    fee: 250,
    address: "Robotics Arena, Block C",
    time: "April 1, 2026 | 2:30 PM",
    guide: "Dr. Manish Tiwari",
    rules: [
      "Teams up to 4 members.",
      "Only on-site tuning is allowed on event day.",
      "No remote control mode is allowed in final run.",
      "Fastest valid completion time wins."
    ]
  },
  {
    eventId: "mech-thermal",
    department: "Mechanical Engineering",
    title: "Thermal Design Sprint",
    description: "Solve applied thermal problems and prototype an efficiency-first cooling concept.",
    isTeamEvent: false,
    teamSize: 1,
    fee: 100,
    address: "Thermal Lab, Workshop Wing",
    time: "April 2, 2026 | 11:30 AM",
    guide: "Dr. Ashwin Rao",
    rules: [
      "Individual participation only.",
      "Use only allowed reference formula sheets.",
      "Final concept sketch and assumptions must be submitted.",
      "Evaluation includes correctness and practical feasibility."
    ]
  },
  {
    eventId: "civil-survey",
    department: "Civil Engineering",
    title: "Survey Mapping Race",
    description: "Perform fast and accurate campus surveying with levelling and mapping tasks.",
    isTeamEvent: true,
    teamSize: 3,
    fee: 150,
    address: "Open Grounds, Block D",
    time: "April 2, 2026 | 9:00 AM",
    guide: "Prof. Aditi Sharma",
    rules: [
      "Team event with max 3 members.",
      "Instrument handling safety rules must be followed.",
      "Field sheet submission is mandatory.",
      "Scoring based on accuracy and completion time."
    ]
  },
  {
    eventId: "ee-ev",
    department: "Electrical Engineering",
    title: "EV Powertrain Quizathon",
    description: "Compete across rounds covering EV systems, battery tech, and charging infrastructure.",
    isTeamEvent: true,
    teamSize: 2,
    fee: 100,
    address: "Seminar Hall E2, Block E",
    time: "April 3, 2026 | 10:00 AM",
    guide: "Dr. Raghav Menon",
    rules: [
      "Teams of 2 participants.",
      "Three rounds: prelims, buzzer, and case scenario.",
      "No electronic aids during buzzer round.",
      "Tie-break based on scenario scoring."
    ]
  },
  {
    eventId: "aids-datathon",
    department: "AI & Data Science",
    title: "Campus Datathon",
    description: "Analyze a campus operations dataset and present actionable insights with dashboards.",
    isTeamEvent: true,
    teamSize: 3,
    fee: 250,
    address: "Data Analytics Lab, New Tech Tower",
    time: "April 3, 2026 | 1:00 PM",
    guide: "Prof. Meera Nair",
    rules: [
      "Teams up to 3 members.",
      "Notebook or dashboard output is mandatory.",
      "Explain assumptions, cleaning steps, and model choice.",
      "Judging focuses on insight quality and clarity."
    ]
  }
];

async function seedEventsIfEmpty() {
  if (String(process.env.ENABLE_EVENT_SEED || "").toLowerCase() !== "true") {
    return;
  }

  await Promise.all(
    eventsSeed.map((event) =>
      Event.updateOne(
        { eventId: event.eventId },
        {
          $set: {
            ...event,
            guidePhone: event.guidePhone || guidePhoneByDepartment[event.department] || "N/A"
          }
        },
        { upsert: true }
      )
    )
  );
}

module.exports = { eventsSeed, seedEventsIfEmpty };
