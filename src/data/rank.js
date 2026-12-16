/**
 * The order projects appear in, read from a recruiter's side: a win or a hard
 * number first, then something they can open and check, then how much AI
 * engineering it shows. The first four are featured; the rest sit behind
 * "See all projects". Any project not listed here goes to the end.
 */
export const PROJECT_RANK = [
  'forge',        // winner, live, agent swarm
  'fincognia',    // winner, 85% liquidity-risk accuracy, live
  'lawtune',      // sole engineer, on-device fine-tuning, code
  'litagent',     // podium, multi-agent RAG, live
  'cybersecure',  // >99% recall on 1M+ logs, live + code
  'equilibrium',  // runner-up, 200+ users
  'ecosort',      // winner
  'easyoffroad',  // winner
  'jigyasa',      // live + code
  'oopsi',
  'potato',
];

export const FEATURED = 4;
