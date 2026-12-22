export const ROLES = [
  'QA ENGINEER',
  'QUALITY ANALYST',
  'SOFTWARE TESTER',
  'AUTOMATION TESTER'
];

export const STATS = [
  { target: 2, suffix: '+', label: 'Years of Experience' },
  { target: 10, suffix: '+', label: 'Projects Tested' },
  { target: 8, suffix: '+', label: 'Technologies Used' },
  { target: 100, suffix: '+', label: 'Defects Identified' }
];

export const SKILL_CATEGORIES = [
  {
    title: 'Manual Testing',
    badge: 'Core Strength',
    span: 'col-span-6',
    desc: 'Thorough exploratory and structured validation of complex web and mobile user journeys.',
    tags: [
      'Functional Testing',
      'Regression Testing',
      'Smoke Testing',
      'Sanity Testing',
      'UI/UX Testing',
      'Cross-browser Testing',
      'Mobile Application Testing',
      'Negative Testing',
      'Role-Based Access Testing'
    ]
  },
  {
    title: 'API Testing',
    badge: 'Core Strength',
    span: 'col-span-6',
    desc: 'Validating backend contracts, status codes, caching headers, and access control.',
    tags: [
      'Postman',
      'REST API Testing',
      'Positive & Negative Scenarios',
      'HTTP Status Code Validation',
      'ETag / 304 Validation',
      'Authentication & Authorization Testing'
    ]
  },
  {
    title: 'Automation Testing',
    badge: 'Practitioner',
    span: 'col-span-4',
    desc: 'Building reliable browser automation and repeatable test data workflows.',
    tags: [
      'Playwright',
      'JavaScript',
      'VS Code',
      'GitHub Copilot',
      'Test Data Generation',
      'Automated Browser Testing'
    ]
  },
  {
    title: 'Performance Testing',
    badge: 'Practitioner',
    span: 'col-span-4',
    desc: 'Evaluating system responsiveness and stability under simulated load.',
    tags: [
      'Apache JMeter',
      'Load Testing',
      'Response Time Analysis',
      'Performance Validation'
    ]
  },
  {
    title: 'Security Testing',
    badge: 'Foundational',
    span: 'col-span-4',
    desc: 'Checking authentication boundaries and common security hygiene on staging.',
    tags: [
      'Burp Suite Basics',
      'Authentication Testing',
      'Authorization Testing',
      'Basic Vulnerability Testing'
    ]
  },
  {
    title: 'Tools & Platforms',
    badge: 'Daily Workflow',
    span: 'col-span-12',
    desc: '',
    tags: [
      'GitLab',
      'Postman',
      'JMeter',
      'Playwright',
      'VS Code',
      'Chrome DevTools',
      'Jira / Issue Tracking'
    ]
  }
];

export const CASE_STUDIES = [
  {
    eyebrow: 'CASE STUDY 01',
    title: 'SCOLA Education Management Platform',
    problem: 'Complex multi-role workflows across web administration and mobile apps required consistent validation to prevent permission leaks and workflow regressions.',
    approach: 'End-to-end functional, regression, role-based access, and mobile validation covering student/staff workflows, attendance, leave, timesheets, academic years, and competitions.',
    contribution: 'Executed manual & automated test suites, validated APIs, and logged reproducible defect reports.',
    outcome: 'Improved release confidence across interconnected web and mobile modules.',
    desc: 'Quality assurance testing across a school management ecosystem, including web administration and mobile applications.',
    coverage: [
      'Student and staff workflows',
      'Attendance and leave management',
      'Timesheet approval',
      'Academic year management',
      'Competitions and activities',
      'Role-based permissions',
      'Mobile application validation'
    ],
    tools: ['Postman', 'Playwright', 'JMeter', 'GitLab']
  },
  {
    eyebrow: 'CASE STUDY 02',
    title: 'SmartTeach / SmartStaff / Connect Mobile Apps',
    problem: 'Mobile users across different roles needed reliable authentication, file handling, and responsive UI behavior.',
    approach: 'Regression and functional testing across login, OTP verification, forgot password, first-time login, file attachments, and form validation.',
    contribution: 'Validated edge cases, negative inputs, and cross-platform UI consistency.',
    outcome: 'Verified stable onboarding and daily mobile workflows prior to releases.',
    desc: 'Testing mobile application workflows, authentication, OTP verification, attachments, forms, navigation, and cross-platform consistency.',
    coverage: [
      'Login and OTP authentication',
      'Forgot password',
      'First-time login',
      'File attachment validation',
      'Form validation',
      'UI responsiveness',
      'Regression testing'
    ],
    tools: ['Mobile QA', 'Regression', 'UI/UX']
  },
  {
    eyebrow: 'CASE STUDY 03',
    title: 'API Testing & Validation',
    problem: 'Backend endpoints needed verification for response accuracy, auth boundaries, caching, and error handling.',
    approach: 'Positive and negative scenario testing, HTTP status code checks, ETag / 304 validation, and role-based authorization checks.',
    contribution: 'Built structured Postman collections and validated payload integrity.',
    outcome: 'Caught contract mismatches and improper error responses early in the cycle.',
    desc: 'Validating backend API behavior, response accuracy, authentication, error handling, and data consistency.',
    coverage: [
      'Positive & negative request scenarios',
      'HTTP status code validation',
      'ETag / 304 caching validation',
      'Authentication & authorization boundary checks'
    ],
    tools: ['Postman', 'REST API', 'ETag / 304']
  },
  {
    eyebrow: 'CASE STUDY 04',
    title: 'Performance & Security Testing',
    problem: 'Authorized staging environments required baseline load and security hygiene checks before production rollout.',
    approach: 'Simulated concurrent user load, analyzed response times, and inspected authentication/authorization flows.',
    contribution: 'Configured JMeter test plans and performed foundational Burp Suite checks.',
    outcome: 'Delivered actionable response-time observations and auth validation findings.',
    desc: 'Conducting performance and basic security validation on authorized staging environments.',
    coverage: [
      'Load testing and response time analysis',
      'Performance validation under simulated concurrency',
      'Authentication & authorization checks',
      'Foundational vulnerability inspection'
    ],
    tools: ['Apache JMeter', 'Burp Suite']
  }
];

export const TIMELINE = [
  {
    date: '14 October 2024 – Present',
    role: 'QA Engineer / Quality Analyst',
    org: 'Wibits',
    featured: true,
    items: [
      'Performed functional, UI, regression, and cross-platform testing.',
      'Conducted API testing using Postman, including positive, negative, and role-based scenarios.',
      'Automated test cases using Playwright with JavaScript.',
      'Performed performance and load testing using JMeter.',
      'Conducted basic security testing using Burp Suite.',
      'Reported, tracked, retested, and verified defects using GitLab.',
      'Tested web applications and Android/iOS mobile applications.'
    ]
  },
  {
    date: '2022',
    role: 'Bachelor of Computer Applications (BCA)',
    org: 'Nesamony Memorial Christian College, Marthandam',
    items: ['Completed undergraduate degree in Computer Applications.']
  },
  {
    date: 'Certification',
    role: 'Software Tester Trainee Certification',
    org: 'Srishti Innovative — Technopark, Trivandrum',
    items: ['Completed hands-on software testing training.']
  }
];
