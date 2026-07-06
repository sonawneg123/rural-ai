// backend/src/config/seed.js
// ─────────────────────────────────────────────────────────────────
// Database seeder — populates all tables with realistic data
// Run: node src/config/seed.js
// ─────────────────────────────────────────────────────────────────
require('dotenv').config();
const bcrypt   = require('bcryptjs');
const { pool, testConnection } = require('./database');
const { generateProblemAnalysis } = require('./groq');

// ── Colour helpers ────────────────────────────────────────────────
const RESET  = '\x1b[0m';
const GREEN  = '\x1b[32m';
const YELLOW = '\x1b[33m';
const RED    = '\x1b[31m';
const CYAN   = '\x1b[36m';
const BOLD   = '\x1b[1m';

const log  = (msg) => console.log(`${GREEN}✓${RESET} ${msg}`);
const info = (msg) => console.log(`${CYAN}→${RESET} ${msg}`);
const warn = (msg) => console.log(`${YELLOW}⚠${RESET}  ${msg}`);
const err  = (msg) => console.log(`${RED}✗${RESET} ${msg}`);
const head = (msg) => console.log(`\n${BOLD}${CYAN}── ${msg} ──${RESET}`);

// ── Seed data ─────────────────────────────────────────────────────

const USERS = [
  { name: 'Ravi Kumar',       email: 'ravi@example.com',    password: 'Test@1234', phone: '+919876543210', state: 'Uttar Pradesh',  district: 'Varanasi',   village: 'Rampur',      role: 'user'  },
  { name: 'Priya Singh',      email: 'priya@example.com',   password: 'Test@1234', phone: '+919876543211', state: 'Uttar Pradesh',  district: 'Mirzapur',   village: 'Tilak Nagar', role: 'user'  },
  { name: 'Mohan Yadav',      email: 'mohan@example.com',   password: 'Test@1234', phone: '+919876543212', state: 'Bihar',          district: 'Patna',      village: 'Sonepur',     role: 'user'  },
  { name: 'Sunita Devi',      email: 'sunita@example.com',  password: 'Test@1234', phone: '+919876543213', state: 'Rajasthan',      district: 'Jaipur',     village: 'Bassi',       role: 'user'  },
  { name: 'Arjun Patel',      email: 'arjun@example.com',   password: 'Test@1234', phone: '+919876543214', state: 'Madhya Pradesh', district: 'Bhopal',     village: 'Mandideep',   role: 'user'  },
  { name: 'Kavitha Reddy',    email: 'kavitha@example.com', password: 'Test@1234', phone: '+919876543215', state: 'Telangana',      district: 'Hyderabad',  village: 'Shamshabad',  role: 'user'  },
  { name: 'Ramesh Gupta',     email: 'ramesh@example.com',  password: 'Test@1234', phone: '+919876543216', state: 'West Bengal',    district: 'Murshidabad',village: 'Berhampore',  role: 'user'  },
  { name: 'Lakshmi Nair',     email: 'lakshmi@example.com', password: 'Test@1234', phone: '+919876543217', state: 'Kerala',         district: 'Ernakulam', village: 'Aluva',       role: 'user'  },
  { name: 'Vikram Tomar',     email: 'vikram@example.com',  password: 'Test@1234', phone: '+919876543218', state: 'Haryana',        district: 'Rohtak',     village: 'Sanghi',      role: 'user'  },
  { name: 'Anita Kumari',     email: 'anita@example.com',   password: 'Test@1234', phone: '+919876543219', state: 'Jharkhand',      district: 'Ranchi',     village: 'Bero',        role: 'user',  anonymous_mode: true },
  { name: 'Portal Admin',     email: 'admin@ruralportal.in',password: 'Admin@1234',phone: '+910000000000', state: 'Delhi',          district: 'New Delhi',  village: 'Admin Office',role: 'admin' },
];

const PROBLEMS_RAW = [
  {
    user_idx: 0, cat_name: 'Water Supply',
    title: 'No drinking water supply for 3 consecutive days in Rampur village',
    description: 'Our entire village has had no piped water for the past 3 days. The main supply pipe near Shiva temple reportedly burst on 12 June and no repair team has been dispatched despite multiple complaints to the ward councillor. We are 340 families. Women and children are walking 4 km to the nearest well. Two elderly residents have fallen ill. We have complained to the gram panchayat office twice and also called the helpline — no response.',
    status: 'in_progress', priority: 'critical', upvotes: 47, views: 312,
    budget_estimate: 85000, anonymous: false,
    pincode: '221001',
  },
  {
    user_idx: 1, cat_name: 'Electricity',
    title: 'Transformer fault leaving 5 villages without power since Monday',
    description: 'A transformer failure has cut electricity to Tilak Nagar, Rajpur, Keshavpur, Shivnagar and Bhimpur since Monday morning. This has disrupted irrigation pumps during the critical Kharif sowing season, shut down the primary health centre (which runs on electricity), and caused food stored in coolers to spoil. The lineman visited on Tuesday but said he does not have the replacement part. UPPCL has not responded to our written complaint.',
    status: 'in_review', priority: 'high', upvotes: 41, views: 289,
    budget_estimate: 220000, anonymous: false,
    pincode: '231001',
  },
  {
    user_idx: 2, cat_name: 'Roads & Transport',
    title: 'Dangerous 2-metre pothole on NH-233 causing accidents near Sonepur',
    description: 'A massive pothole approximately 2 metres wide and 30 cm deep has formed on National Highway 233 near Sonepur bus stand. In the last 15 days, 3 motorcyclists and 1 auto-rickshaw have overturned. One motorcyclist suffered a fractured arm. Trucks try to swerve and have hit pedestrians on the roadside. We have made a video and reported it to the NHAI helpline twice. No temporary barricades or warning signs have been placed.',
    status: 'resolved', priority: 'high', upvotes: 63, views: 445,
    budget_estimate: 150000, anonymous: false,
    pincode: '803213',
  },
  {
    user_idx: 3, cat_name: 'Healthcare',
    title: 'Primary health centre in Bassi without doctor for 6 months',
    description: 'The government Primary Health Centre (PHC) serving Bassi and 8 surrounding villages has had no resident doctor for over 6 months. The only nurse available cannot prescribe medicines. Pregnant women have to travel 45 km to the district hospital in Jaipur for antenatal checkups. Two women have had to deliver at home due to lack of transport. The ANM visits only twice a week. We request immediate posting of a doctor.',
    status: 'pending', priority: 'critical', upvotes: 89, views: 612,
    budget_estimate: null, anonymous: false,
    pincode: '303301',
  },
  {
    user_idx: 4, cat_name: 'Education',
    title: 'Government school in Mandideep has no toilets for 380 girl students',
    description: 'The Government Girls Higher Secondary School in Mandideep has not had functional toilets for 2 years following a sewage pipe collapse. 380 girl students are forced to use open fields behind the school. This has led to many girls dropping out — enrollment has fallen from 380 to 294. The school principal has written to the block education officer 4 times. No action has been taken. We request urgent construction of at least 8 toilet blocks.',
    status: 'in_review', priority: 'critical', upvotes: 112, views: 789,
    budget_estimate: 350000, anonymous: false,
    pincode: '462046',
  },
  {
    user_idx: 5, cat_name: 'Agriculture',
    title: 'Canal irrigation gate broken — 200 acres of crops failing in Shamshabad',
    description: 'The irrigation canal gate (HMDA Canal No. 4) serving 200 acres of farmland in Shamshabad has been broken since April. Without controlled irrigation, crops are either waterlogged or dying of drought depending on the rainfall. 47 farmer families depend on this canal. The Kharif season paddy crop is failing. We have filed grievances at the mandal office and district collector office. This is directly affecting our livelihoods and food security.',
    status: 'pending', priority: 'high', upvotes: 34, views: 198,
    budget_estimate: 95000, anonymous: false,
    pincode: '501218',
  },
  {
    user_idx: 6, cat_name: 'Sanitation',
    title: 'Open sewage overflowing onto main road in Berhampore for 2 weeks',
    description: 'The main sewage drain on MG Road, Berhampore has been overflowing for the past 14 days due to a collapsed manhole cover and blocked drain. Raw sewage is flowing onto the road, entering shops and homes. The stench is unbearable. Mosquito breeding has increased significantly and 12 residents have been diagnosed with diarrhoea in the past week. The municipality was notified on Day 1 but only placed one barricade without any cleaning or repair.',
    status: 'in_progress', priority: 'high', upvotes: 28, views: 176,
    budget_estimate: 45000, anonymous: false,
    pincode: '742101',
  },
  {
    user_idx: 7, cat_name: 'Connectivity',
    title: 'No mobile network in Aluva panchayat — 3,000 residents cut off',
    description: 'The BSNL mobile tower serving Aluva panchayat has been non-functional for 3 months after it was damaged in a storm. Approximately 3,000 residents have no mobile connectivity. Students cannot attend online classes. Elderly residents cannot contact family members. Emergency calls cannot be made. The nearest working signal is 8 km away at Perumbavoor junction. We have filed complaints with BSNL, the district collector, and the local MLA office — no action.',
    status: 'pending', priority: 'high', upvotes: 56, views: 334,
    budget_estimate: 500000, anonymous: false,
    pincode: '683101',
  },
  {
    user_idx: 8, cat_name: 'Public Safety',
    title: 'Street lights non-functional for 4 months on NH-10 stretch in Sanghi',
    description: 'All 23 street lights on the 2-km NH-10 stretch passing through Sanghi village have been non-functional since February. This has created a dangerous situation — 4 road accidents have occurred in darkness since then, including one fatality. Women feel unsafe walking home after dark. Farmers returning from mandis have been robbed twice. We have submitted written complaints to the HSVP office and the gram panchayat. One team came, inspected, and left without doing any work.',
    status: 'in_review', priority: 'high', upvotes: 22, views: 143,
    budget_estimate: 180000, anonymous: false,
    pincode: '124001',
  },
  {
    user_idx: 9, cat_name: 'Govt Schemes',
    title: 'PM Awas Yojana houses not delivered — 45 beneficiaries still waiting after 2 years',
    description: 'Under the Pradhan Mantri Awas Yojana (Gramin), 45 households in Bero block were approved and sanctioned houses in 2022. Two years have passed. Only the first tranche payment was released. Construction has not started for any of the 45 houses. We have evidence that the funds were diverted by a contractor in connivance with a local official. We are filing this complaint anonymously to avoid retaliation but request an urgent inquiry.',
    status: 'pending', priority: 'critical', upvotes: 78, views: 521,
    budget_estimate: null, anonymous: true,
    pincode: '835204',
  },
  {
    user_idx: 0, cat_name: 'Water Supply',
    title: 'Hand pump at Rampur primary school non-functional since January',
    description: 'The only hand pump at Rampur Primary School (enrollment: 287 students) has been broken since January. Students are sharing water brought in private water pouches or going without. The school has no alternative water source. In summer temperatures exceeding 45°C, this is a health emergency. Despite 3 written requests from the headmaster to the block development officer, no repair team has visited.',
    status: 'resolved', priority: 'medium', upvotes: 15, views: 98,
    budget_estimate: 8000, anonymous: false,
    pincode: '221001',
  },
  {
    user_idx: 2, cat_name: 'Roads & Transport',
    title: 'Village road to Sonepur market completely washed away in monsoon',
    description: 'The 3-km pucca road connecting Dharampur hamlet to Sonepur weekly market was completely washed away in July monsoon floods. Approximately 800 residents are now cut off. Agricultural produce cannot reach markets. School children cannot attend school. An elderly diabetic resident had to be carried on a cot for 4 km to reach the road. We request emergency repair using MGNREGA or PMGSY funds.',
    status: 'in_progress', priority: 'high', upvotes: 37, views: 224,
    budget_estimate: 420000, anonymous: false,
    pincode: '803213',
  },
];

const COMMENTS_DATA = [
  {
    problem_idx: 0, user_idx: 10, is_official: true,
    content: 'We have dispatched Jal Nigam repair team to Rampur. Work will begin tomorrow morning at 8 AM. Water tankers will be arranged at the village panchayat ground twice daily in the interim. We apologise for the delay.',
  },
  {
    problem_idx: 0, user_idx: 1, is_official: false,
    content: 'Same problem in our neighbouring hamlet Tilak Nagar too. Please include us in the repair work. We also have about 120 families without water.',
  },
  {
    problem_idx: 1, user_idx: 10, is_official: true,
    content: 'UPPCL has been directed to prioritise this repair. A replacement transformer is being transported from Lucknow. Expected restoration: within 48 hours. Agriculture department has been notified to provide emergency diesel pump support for irrigation.',
  },
  {
    problem_idx: 2, user_idx: 10, is_official: true,
    content: 'NHAI has completed pothole repair on NH-233 near Sonepur. The stretch has been resurfaced with bituminous concrete. Road safety markers and speed calming measures have also been added. Marking this as resolved.',
  },
  {
    problem_idx: 3, user_idx: 5, is_official: false,
    content: 'This is extremely serious. We in the neighbouring village also use this PHC. The government must post a doctor immediately. This is a violation of our right to health.',
  },
  {
    problem_idx: 4, user_idx: 3, is_official: false,
    content: 'Girls dropping out because of no toilets is absolutely unacceptable. We stand in solidarity with the students and parents of Mandideep. The state government must act.',
  },
  {
    problem_idx: 9, user_idx: 8, is_official: false,
    content: 'This is happening in our block too. PMAY funds are being embezzled systematically. More people need to come forward and report. I am also submitting a complaint to the vigilance department.',
  },
];

const WORK_UPDATES_DATA = [
  {
    problem_idx: 0, user_idx: 9, // anonymous user
    description: 'Officials came to survey the burst pipe location this morning. They took measurements and photographs. A contractor vehicle was also seen. No work started yet but they said the repair team will return tomorrow with the required materials.',
    location_name: 'Near Shiva temple, Rampur',
    ai_work_completion_pct: 10,
    ai_analysis: 'Pre-work survey phase only. No physical repairs are evident from the description. Site assessment appears complete and materials procurement may be underway. Estimated overall completion at 10%.',
    quality_assessment: 'Survey conducted, next steps communicated to residents.',
    status: 'approved',
  },
  {
    problem_idx: 0, user_idx: 0,
    description: 'Repair team arrived at 7am with a tanker truck and excavation equipment. They have dug up the road near Shiva temple — approximately 4 metres of road cut open. The burst section of the pipe (about 1.2 metres) has been identified. New pipe sections are being measured and cut on site. Work is actively ongoing.',
    location_name: 'Main road near Shiva temple junction',
    ai_work_completion_pct: 45,
    ai_analysis: 'Active repair work is clearly underway with excavation confirmed and damaged pipe section identified. Physical infrastructure repair is in the mid-stage. Work quality appears consistent with standard municipal pipe repair procedures.',
    quality_assessment: 'Work progressing at expected pace. Excavation thorough and pipe section correctly identified.',
    status: 'ai_verified',
  },
  {
    problem_idx: 2, user_idx: 2,
    description: 'NHAI contractors arrived with a road patching machine and bituminous material. The pothole has been filled and compacted. Road is open to traffic. New white line markings and a speed limit signboard (40 km/h) have also been installed near the bus stand. Looks like proper work this time!',
    location_name: 'NH-233, near Sonepur bus stand',
    ai_work_completion_pct: 100,
    ai_analysis: 'Repair work appears fully complete. Bituminous patching, compaction, road markings, and safety signage have all been installed. No further intervention appears needed based on this description.',
    quality_assessment: 'High quality repair with added safety improvements. Road markings and signage exceed minimum requirements.',
    status: 'approved',
  },
  {
    problem_idx: 6, user_idx: 6,
    description: 'Municipal workers came with a JCB. They unclogged the main drain by removing debris and a large piece of concrete that had collapsed inside. The overflowing has stopped. However, the broken manhole cover has not been replaced yet — just a temporary barricade placed. Request follow-up for permanent cover.',
    location_name: 'MG Road main drain, near Berhampore post office',
    ai_work_completion_pct: 65,
    ai_analysis: 'Primary drainage issue resolved with debris removal. Overflow has stopped. However, manhole cover replacement is pending which represents a continued safety risk. Work is approximately 65% complete.',
    quality_assessment: 'Good progress on primary issue. Permanent manhole cover replacement still outstanding.',
    status: 'ai_verified',
  },
];

// ── Helper: delay ──────────────────────────────────────────────────
const delay = (ms) => new Promise(r => setTimeout(r, ms));

// ── Main seeder function ───────────────────────────────────────────
async function seed() {
  console.log(`\n${BOLD}${GREEN}╔══════════════════════════════════════════╗`);
  console.log(`║   ग्रामीण पोर्टल — Database Seeder v2    ║`);
  console.log(`╚══════════════════════════════════════════╝${RESET}\n`);

  await testConnection();

  // ── Wipe existing data (order matters for FK constraints) ──────
  head('Clearing existing data');
  const tables = [
    'work_update_photos','work_updates','notifications',
    'status_history','comments','upvotes',
    'problem_photos','problems','users',
  ];
  for (const t of tables) {
    await pool.query(`DELETE FROM ${t}`);
    await pool.query(`ALTER TABLE ${t} AUTO_INCREMENT = 1`);
    log(`Cleared ${t}`);
  }

  // ── Users ──────────────────────────────────────────────────────
  head('Seeding users');
  const userIds = [];
  for (const u of USERS) {
    const hashed = await bcrypt.hash(u.password, 10);
    const [r] = await pool.query(
      `INSERT INTO users (name, email, password, phone, state, district, village, role, anonymous_mode)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [u.name, u.email, hashed, u.phone, u.state, u.district, u.village, u.role, u.anonymous_mode ? 1 : 0]
    );
    userIds.push(r.insertId);
    log(`User: ${u.name} (${u.role}) — ID ${r.insertId}`);
  }

  // ── Fetch category IDs ─────────────────────────────────────────
  head('Loading categories');
  const [cats] = await pool.query('SELECT id, name FROM categories');
  const catMap = {};
  cats.forEach(c => { catMap[c.name] = c.id; });
  log(`Found ${cats.length} categories`);

  // ── Problems with Groq AI analysis ────────────────────────────
  head('Seeding problems (calling Groq AI for each…)');
  const problemIds = [];

  for (let i = 0; i < PROBLEMS_RAW.length; i++) {
    const p  = PROBLEMS_RAW[i];
    const uid = userIds[p.user_idx];
    const cid = catMap[p.cat_name];
    const location = `${USERS[p.user_idx].village}, ${USERS[p.user_idx].district}, ${USERS[p.user_idx].state}`;

    info(`Processing problem ${i + 1}/${PROBLEMS_RAW.length}: "${p.title.slice(0, 55)}…"`);

    // Call Groq AI
    let ai = { summary: null, severity_score: null, tags: '', responsible_dept: null, estimated_resolution_days: null };
    try {
      ai = await generateProblemAnalysis(p.title, p.description, p.cat_name, location);
      log(`  Groq: severity ${ai.severity_score}/10 | tags: ${ai.tags}`);
    } catch (e) {
      warn(`  Groq failed for problem ${i + 1}: ${e.message}`);
    }

    // Stagger requests to avoid Groq rate limits
    await delay(600);

    const [r] = await pool.query(
      `INSERT INTO problems
         (user_id, category_id, title, description, anonymous,
          ai_summary, ai_severity_score, ai_tags, ai_responsible_dept, ai_resolution_days,
          budget_estimate, state, district, village, pincode, status, priority, upvotes, views)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [uid, cid, p.title, p.description, p.anonymous ? 1 : 0,
       ai.summary, ai.severity_score, ai.tags, ai.responsible_dept, ai.estimated_resolution_days,
       p.budget_estimate || null,
       USERS[p.user_idx].state, USERS[p.user_idx].district, USERS[p.user_idx].village,
       p.pincode, p.status, p.priority, p.upvotes, p.views]
    );
    problemIds.push(r.insertId);
    log(`  Problem #${r.insertId} created`);
  }

  // ── Upvotes ────────────────────────────────────────────────────
  head('Seeding upvotes');
  let upvoteCount = 0;
  for (let pi = 0; pi < problemIds.length; pi++) {
    const prob     = PROBLEMS_RAW[pi];
    const pid      = problemIds[pi];
    const numVotes = Math.min(prob.upvotes, USERS.length - 1);
    const shuffled = userIds.filter((_, idx) => idx !== prob.user_idx).slice(0, numVotes);
    for (const uid of shuffled) {
      try {
        await pool.query('INSERT IGNORE INTO upvotes (problem_id, user_id) VALUES (?, ?)', [pid, uid]);
        upvoteCount++;
      } catch { /* duplicate protection */ }
    }
  }
  log(`Created ${upvoteCount} upvotes across ${problemIds.length} problems`);

  // ── Comments ───────────────────────────────────────────────────
  head('Seeding comments');
  for (const c of COMMENTS_DATA) {
    const pid = problemIds[c.problem_idx];
    const uid = userIds[c.user_idx];
    await pool.query(
      'INSERT INTO comments (problem_id, user_id, content, is_official) VALUES (?, ?, ?, ?)',
      [pid, uid, c.content, c.is_official ? 1 : 0]
    );
    log(`Comment on problem #${pid} by ${c.is_official ? '🏛️ Admin' : USERS[c.user_idx].name}`);
  }

  // ── Work updates ───────────────────────────────────────────────
  head('Seeding work progress updates');
  for (const wu of WORK_UPDATES_DATA) {
    const pid = problemIds[wu.problem_idx];
    const uid = userIds[wu.user_idx];

    const [r] = await pool.query(
      `INSERT INTO work_updates
         (problem_id, user_id, description, location_name,
          ai_analysis, ai_work_completion_pct, quality_assessment, status, helpful_votes)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [pid, uid, wu.description, wu.location_name,
       wu.ai_analysis, wu.ai_work_completion_pct, wu.quality_assessment,
       wu.status, Math.floor(Math.random() * 12)]
    );
    log(`Work update #${r.insertId} on problem #${pid} — ${wu.ai_work_completion_pct}% complete`);
  }

  // Update work_updates_count and avg_work_completion on problems
  await pool.query(`
    UPDATE problems p SET
      work_updates_count = (SELECT COUNT(*) FROM work_updates WHERE problem_id = p.id),
      avg_work_completion = (
        SELECT AVG(ai_work_completion_pct) FROM work_updates
        WHERE problem_id = p.id AND ai_work_completion_pct IS NOT NULL
      )
  `);
  log('Updated work_updates_count and avg_work_completion on all problems');

  // ── Status history ─────────────────────────────────────────────
  head('Seeding status history');
  const adminId = userIds[10]; // admin is last user
  const statusTrails = [
    { prob_idx: 0, trail: [['pending','in_review'],['in_review','in_progress']] },
    { prob_idx: 1, trail: [['pending','in_review']] },
    { prob_idx: 2, trail: [['pending','in_review'],['in_review','in_progress'],['in_progress','resolved']] },
    { prob_idx: 6, trail: [['pending','in_review'],['in_review','in_progress']] },
    { prob_idx: 8, trail: [['pending','in_review']] },
    { prob_idx: 10, trail: [['pending','in_review'],['in_review','resolved']] },
    { prob_idx: 11, trail: [['pending','in_review'],['in_review','in_progress']] },
  ];
  for (const { prob_idx, trail } of statusTrails) {
    const pid = problemIds[prob_idx];
    for (const [old_s, new_s] of trail) {
      await pool.query(
        `INSERT INTO status_history (problem_id, changed_by, old_status, new_status, old_priority, new_priority)
         VALUES (?, ?, ?, ?, 'medium', 'high')`,
        [pid, adminId, old_s, new_s]
      );
    }
    log(`Status trail added for problem #${pid}`);
  }

  // ── Notifications ──────────────────────────────────────────────
  head('Seeding notifications');
  const notifData = [
    {
      user_idx: 0, prob_idx: 0, type: 'status_change',
      title: 'Problem status updated',
      message: 'Your problem "No drinking water supply for 3 days" changed to In Progress.',
    },
    {
      user_idx: 0, prob_idx: 0, type: 'comment',
      title: 'Official comment added',
      message: 'An official response was added to your problem about water supply in Rampur.',
    },
    {
      user_idx: 1, prob_idx: 1, type: 'status_change',
      title: 'Problem status updated',
      message: 'Your problem about the transformer fault has been marked as In Review.',
    },
    {
      user_idx: 2, prob_idx: 2, type: 'status_change',
      title: 'Great news — problem resolved!',
      message: 'Your problem "Dangerous pothole on NH-233" has been marked as Resolved.',
    },
    {
      user_idx: 3, prob_idx: 3, type: 'upvote',
      title: 'Your report is gaining attention',
      message: '89 citizens have upvoted your report about the PHC in Bassi. Officials will notice.',
    },
    {
      user_idx: 4, prob_idx: 4, type: 'upvote',
      title: 'Your report is gaining attention',
      message: '112 citizens have upvoted the toilet issue at Mandideep school.',
    },
    {
      user_idx: 0, prob_idx: 0, type: 'work_update',
      title: 'Work progress update submitted',
      message: 'A new work progress update was added to your water supply problem in Rampur.',
    },
    {
      user_idx: 9, prob_idx: 9, type: 'system',
      title: 'Your anonymous report was received',
      message: 'Your anonymous complaint about PM Awas Yojana funds has been registered. Your identity is protected.',
    },
  ];
  for (const n of notifData) {
    await pool.query(
      `INSERT INTO notifications (user_id, problem_id, type, title, message)
       VALUES (?, ?, ?, ?, ?)`,
      [userIds[n.user_idx], problemIds[n.prob_idx], n.type, n.title, n.message]
    );
  }
  log(`Created ${notifData.length} notifications`);

  // ── Summary ────────────────────────────────────────────────────
  head('Seed complete — summary');
  const [[{ users }]]   = await pool.query('SELECT COUNT(*) AS users FROM users');
  const [[{ problems }]]= await pool.query('SELECT COUNT(*) AS problems FROM problems');
  const [[{ comments }]]= await pool.query('SELECT COUNT(*) AS comments FROM comments');
  const [[{ wu }]]      = await pool.query('SELECT COUNT(*) AS wu FROM work_updates');
  const [[{ upvotes }]] = await pool.query('SELECT COUNT(*) AS upvotes FROM upvotes');
  const [[{ notifs }]]  = await pool.query('SELECT COUNT(*) AS notifs FROM notifications');

  console.log(`
${BOLD}${GREEN}╔══════════════════════════════════════════╗
║           Seed results                   ║
╠══════════════════════════════════════════╣
║  Users:         ${String(users).padEnd(25)}║
║  Problems:      ${String(problems).padEnd(25)}║
║  Comments:      ${String(comments).padEnd(25)}║
║  Work updates:  ${String(wu).padEnd(25)}║
║  Upvotes:       ${String(upvotes).padEnd(25)}║
║  Notifications: ${String(notifs).padEnd(25)}║
╠══════════════════════════════════════════╣
║  Admin login:                            ║
║  admin@ruralportal.in / Admin@1234       ║
║                                          ║
║  Test user:                              ║
║  ravi@example.com / Test@1234            ║
╚══════════════════════════════════════════╝${RESET}
  `);

  await pool.end();
  process.exit(0);
}

// ── Run ───────────────────────────────────────────────────────────
seed().catch((e) => {
  err(`Seed failed: ${e.message}`);
  console.error(e);
  process.exit(1);
});
