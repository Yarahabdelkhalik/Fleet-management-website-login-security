// MOCK LAYER — Replace with .NET Auth API integration
// ---------------------------------------------------------------------------
// All mock credentials and simulated authentication logic are isolated here.
// When the .NET Auth endpoints are ready, swap callers to the real API service
// without modifying any UI components.
// ---------------------------------------------------------------------------

export interface MockUser {
  id: string;
  email: string;
  name: string;
  company: string;
  role: string;
}

export interface MockUserRecord {
  email: string;
  password: string;
  user: MockUser;
}

export type MockLoginResponse = { user: MockUser } | { error: string };

const MIN_AUTH_DELAY_MS = 800;
const MAX_AUTH_DELAY_MS = 1200;

export const INVALID_CREDENTIALS_ERROR = "Invalid email or password";

/**
 * Predefined test accounts for frontend verification:
 * - admin@awafleet.com / admin123 -> Subscribed to Real-Time GPS Tracking & Intelligent Fuel Monitoring
 * - demo@awafleet.com  / demo123  -> Unsubscribed (neither available service subscribed)
 */
export const MOCK_USERS: readonly MockUserRecord[] = [
  {
    email: "admin@awafleet.com",
    password: "admin123",
    user: {
      id: "usr_001",
      email: "admin@awafleet.com",
      name: "Ahmed Hassan",
      company: "AWA Fleet Guards",
      role: "Fleet Manager",
    },
  },
  {
    email: "demo@awafleet.com",
    password: "demo123",
    user: {
      id: "usr_002",
      email: "demo@awafleet.com",
      name: "Sara Ibrahim",
      company: "Demo Transport Co.",
      role: "Operations Lead",
    },
  },
] as const;

function simulateNetworkDelay(minMs: number, maxMs: number): Promise<void> {
  const duration = minMs + Math.floor(Math.random() * (maxMs - minMs + 1));
  return new Promise((resolve) => {
    setTimeout(resolve, duration);
  });
}

/**
 * Simulates a POST /api/auth/login request against the mock user directory.
 * Never persists credentials or tokens to browser storage.
 */
export async function mockLogin(email: string, password: string): Promise<MockLoginResponse> {
  await simulateNetworkDelay(MIN_AUTH_DELAY_MS, MAX_AUTH_DELAY_MS);

  const normalizedEmail = email.trim().toLowerCase();
  const matchedRecord = MOCK_USERS.find(
    (entry) => entry.email.toLowerCase() === normalizedEmail && entry.password === password
  );

  if (!matchedRecord) {
    return { error: INVALID_CREDENTIALS_ERROR };
  }

  return {
    user: { ...matchedRecord.user },
  };
}
