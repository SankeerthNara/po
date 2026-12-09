// Hand-written copy. Pull request data lives in prs.json (regenerated on build).

export const projects = [
  {
    id: 'shuttle',
    category: 'Full-stack app, live',
    name: 'Shuttle Court Slot Booking',
    body: 'Residents of a colony sign up, pay a deposit and book badminton court slots, with Razorpay payments verified on the server. Gatekeepers check people in by scanning a QR code, and admins manage bookings, holidays and payments. Runs as a website and an Android app.',
    stack: ['React', 'FastAPI', 'MongoDB', 'Razorpay', 'Capacitor'],
    links: [
      { label: 'Open the live site', href: 'https://www.sdstpscourt.xyz' },
      { label: 'Source code', href: 'https://github.com/SankeerthNara/Shuttle' },
    ],
  },
  {
    id: 'tabby',
    category: 'AI web app, live',
    name: 'Tabby',
    body: 'Snap a receipt and say who had what. Gemini reads the receipt and maps your sentence to line items, the split is worked out in integer cents, and each friend gets an itemised PayPal invoice with reminders until they pay.',
    stack: ['Next.js', 'TypeScript', 'Gemini', 'PayPal API'],
    links: [
      { label: 'Open the live site', href: 'https://tabby-eta-five.vercel.app' },
      { label: 'Source code', href: 'https://github.com/SankeerthNara/Tabby' },
    ],
  },
  {
    id: 'vision',
    category: 'Research, edge AI',
    name: 'GraspBudget',
    body: 'What does a robot gripper need from a phone chip to grab the right thing? Distance from an object\'s known size and its mask beats Depth Anything V2 on all 10 BOP datasets, with up to 16.6x lower median error. On the Snapdragon 8 Gen 3 NPU, INT8 segmentation takes 1.38 ms, and a second NPU workload adds a near-constant 2.9 to 4.0 ms.',
    stack: ['Python', 'C++', 'Kotlin', 'Qualcomm QNN', 'YOLOv8-seg'],
    links: [{ label: 'Pipeline source', href: 'https://github.com/SankeerthNara/ESW-Project' }],
  },
  {
    id: 'poshan',
    category: 'Hackathon, health',
    name: 'Poshan Lens',
    body: 'A child\'s height from a 9-second phone video, for Anganwadi workers who have no measuring board. ARCore camera poses and SAM 3.1 masks give the height, deterministic code computes the WHO z-scores, and the parent gets a message in their own language. Built for the Meta Global AI Developer Hackathon 2026.',
    stack: ['Python', 'ARCore', 'WebXR', 'SAM 3.1'],
    links: [{ label: 'Source code', href: 'https://github.com/SankeerthNara/meta-hackathon-2026' }],
  },
  {
    id: 'cluster',
    category: 'Systems, course project',
    name: 'Distributed Compute Cluster',
    body: 'A three-person project for Operating Systems and Networks. A scheduler hands jobs to workers over TCP, and workers send heartbeats. When a worker dies, its jobs move to another worker and resume from their last checkpoint. Workers cache job binaries and run every job under resource limits. I wrote most of the scheduler.',
    stack: ['C', 'TCP sockets', 'POSIX', 'Checkpointing'],
    note: 'Course code, so the source is not public',
    links: [],
  },
  {
    id: 'shell',
    category: 'Systems, course project',
    name: 'Job-Control Shell and MLFQ Scheduler',
    body: 'A Linux shell in C with pipes, redirection, background jobs and job control through process groups and signals, plus spy, which inspects processes through /proc, and snoop, which traces system calls with ptrace. In xv6 it adds an MLFQ scheduler with four queues (1, 4, 8 and 16-tick slices) and a 48-tick priority boost, compared against FIFO and round robin.',
    stack: ['C', 'POSIX', 'ptrace', 'xv6 (RISC-V)'],
    links: [{ label: 'Source code', href: 'https://github.com/SankeerthNara/mini-project1' }],
  },
  {
    id: 'mastermind',
    category: 'Networking, course project',
    name: 'Networked Mastermind and Copy-on-Write Fork',
    body: 'Two-player Mastermind over the network. Players discover each other and play inside one select() loop on non-blocking sockets. With --cost-cutting the game runs over UDP, with its own reliable delivery: an 18-byte header, acknowledgements and re-sends. In the xv6 kernel, fork shares pages copy-on-write with per-page reference counts, and processes can set timer alarms.',
    stack: ['C', 'UDP and TCP', 'select()', 'xv6 (RISC-V)'],
    note: 'Course code, so the source is not public',
    links: [],
  },
  {
    id: 'bellman',
    category: 'Concurrency, course project',
    name: 'Parallel Bellman-Ford',
    body: 'Bellman-Ford with pthreads, measured properly. It runs 4.41x faster on 6 threads, then slows down at 8, because threads that land on efficiency cores hold up every round. Pinning threads with taskset confirmed it. The same project has an airport simulation with one thread per actor, and symbolic links in xv6.',
    stack: ['C', 'pthreads', 'taskset', 'xv6 (RISC-V)'],
    note: 'Course code, so the source is not public',
    links: [],
  },
  {
    id: 'tracker',
    category: 'Web and Android app, live',
    name: 'Code Track',
    body: 'One dashboard for coding progress across LeetCode, Codeforces and GitHub: problems by difficulty, contest ratings and merged pull requests, with an Android app from the same code.',
    stack: ['Next.js', 'TypeScript', 'Capacitor'],
    links: [
      { label: 'Open the live site', href: 'https://www.progresstracker.online/' },
      { label: 'Source code', href: 'https://github.com/SankeerthNara/codetrack' },
    ],
  },
  {
    id: 'jam',
    category: 'Game, playable on itch.io',
    name: 'Glitched Out',
    body: 'Keep your torch on the vampire to catch him, clear task consoles along the way, then decide whether to reveal him or kill him. Built solo in Godot for the TGC Game Jam.',
    stack: ['Godot', 'GDScript'],
    links: [
      { label: 'Play on itch.io', href: 'https://sankeerth-nara.itch.io/glitched-out' },
      { label: 'Source code', href: 'https://github.com/SankeerthNara/TGC-Game-Jam' },
    ],
  },
  {
    id: 'site',
    category: 'Web, motion',
    name: 'This website',
    body: 'The site you are on. Built with Vite and GSAP, and the open-source list rebuilds from the GitHub API on every deploy.',
    stack: ['JavaScript', 'GSAP', 'Lenis'],
    links: [{ label: 'Source code', href: 'https://github.com/SankeerthNara/po' }],
  },
];

// Plain-English summaries for the repos worth explaining; others show raw PR titles.
export const repoNotes = {
  'opencv/opencv': 'Wrote the depth-map tutorial: StereoBM against StereoSGBM, and how to turn disparity into metric depth.',
  'kornia/kornia': 'Kept the Resize augmentation finite when an image axis is one pixel wide.',
  'gazebosim/gz-sensors': 'Made the wide-angle camera publish camera_info that matches its actual lens.',
  'gazebosim/gz-physics': 'Made the DART plugin return nullptr instead of crashing when asked for a world that does not exist.',
  'Termix-SSH/Termix': 'Added an "Open File Manager" action to terminal tabs and fixed autocomplete contrast across themes.',
  'mozilla-mobile/firefox-ios': 'Moved Microsurvey state to the @Copyable macro and removed dead translation, notification and telemetry code.',
  'microsoft/aspire': 'Brought deploy, publish and project-creation workflows into the Aspire editor pane, plus a fast path for release PRs.',
  'microsoft/hve-core': 'Corrected a stale marketplace description in the shared AI artifact docs.',
  'google/xrblocks': 'Fixed read-buffer composition in the occlusion pass of the WebXR renderer.',
  'OpenRailAssociation/netzgrafik-editor-frontend': 'Made the language selector available when the timetable editor runs standalone.',
  '7-Blocks/Kepler': 'Built a satellite spotlight effect, a global keyboard shortcut system and an animated 404 page.',
  'Devlaner/loomy': 'Patched an IDOR that exposed user emails to any signed-in user.',
  'nbkdoesntknowcoding/mnema': 'Reworked empty states and added absolute timestamps on hover.',
  'IN3PIRE/db': 'Added --json output across the CLI and spinners for long-running queries.',
};

// Rewrites for terse PR titles, keyed by PR URL.
export const titleOverrides = {
  'https://github.com/Termix-SSH/Termix/pull/1061': 'Fix autocomplete contrast and legibility across themes',
  'https://github.com/mozilla-mobile/firefox-ios/pull/35109': 'Use the @Copyable macro for MicrosurveyState',
  'https://github.com/mozilla-mobile/firefox-ios/pull/34812': 'Remove dead engine and service methods in Translations',
  'https://github.com/mozilla-mobile/firefox-ios/pull/34830': 'Remove unused NotificationManager methods',
  'https://github.com/mozilla-mobile/firefox-ios/pull/34822': 'Remove unused GleanWrapper telemetry functions',
  'https://github.com/microsoft/hve-core/pull/2777': 'Fix stale marketplace locator description in AI artifact docs',
  'https://github.com/Elladriel80/Aratea/pull/205': 'Fix stale structure block and document production endpoints',
  'https://github.com/nbkdoesntknowcoding/mnema/pull/80': 'Improve empty states',
  'https://github.com/nbkdoesntknowcoding/mnema/pull/88': 'Fix the sessions empty state',
};

export const skills = {
  'Languages I write': ['C', 'C++', 'Python', 'JavaScript', 'SQL', 'HTML', 'CSS', 'Bash'],
  'Tools I use': ['Git', 'GitHub', 'GitHub Actions', 'React', 'FastAPI', 'DeepFace', 'OpenCV'],
  'Working on now': ['On-device inference', 'NPU latency measurement', 'ONNX runtimes', 'Computer vision'],
};
