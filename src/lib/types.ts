export const EVENT_TYPES = [
  "Winter Clothes",
  "Food Distribution",
  "Flood Relief",
  "Cleanup",
  "Plantation",
  "Health Camp",
  "Education",
  "Blood Donation Camp",
  "Other",
] as const;

export const TRAVEL_MODES = ["Walking", "Rickshaw", "Bus", "CNG", "Car", "Motorbike", "Bicycle"] as const;

export type EventType = (typeof EVENT_TYPES)[number];

export type Person = { id: string; name: string; image?: string | null; email?: string };

export type EventLocation = {
  division: string;
  district: string;
  area: string;
  meetingPoint?: string;
  geo: { type: "Point"; coordinates: [number, number] };
};

export type EventReport = {
  itemsDistributed: { item: string; quantity: number }[];
  peopleReached: number;
  volunteersPresent: number;
  notes: string;
  photos: string[];
  photoConsent: boolean;
  submittedAt: string;
};

export type PhotoCredit = { author: string; license: string; source: string };

export type UthonEvent = {
  _id: string;
  title: string;
  description: string;
  type: EventType;
  customType?: string | null;
  thumbnail: string;
  location: EventLocation;
  eventDate: string;
  durationHours: number;
  capacity: number | null;
  itemsToBring: string[];
  organizer: Person;
  counts: { going: number; waitlisted: number; attended: number };
  report: EventReport | null;
  createdAt: string;
  updatedAt: string;
  distanceMeters?: number;
  seed?: boolean;
  photoCredits?: PhotoCredit[];
};

export type PastSummary = {
  eventsHeld: number;
  reportsPublished: number;
  peopleReached: number;
  checkedIn: number;
  attendanceRate: number | null;
  verifiedHours: number;
  districts: number;
  topItems: { item: string; quantity: number }[];
};

export type PastEvents = { events: UthonEvent[]; summary: PastSummary };

export type ParticipantStatus = "going" | "waitlisted" | "cancelled" | "released";

export type Participant = {
  _id: string;
  user: Person;
  status: ParticipantStatus;
  plan: { travel: string; leaveAt: string };
  statusAt: string;
  confirmedAt: string | null;
  checkedInAt: string | null;
  attended: boolean;
  certificateCode: string | null;
  joinedAt: string;
  waitlistPosition?: number | null;
};

export type ViewerStatus = {
  isOrganizer: boolean;
  participant: Participant | null;
  meetingPoint: string | null;
  confirmWindow: { opensAt: string; releaseAt: string };
};

export type JoinedItem = Omit<Participant, "user" | "statusAt" | "checkedInAt"> & { event: UthonEvent };

export type CoverageDistrict = {
  name: string;
  division: string;
  lat: number;
  lng: number;
  count: number;
  byType: Record<string, number>;
};

export type Coverage = {
  districts: CoverageDistrict[];
  summary: {
    totalEvents: number;
    districtsCovered: number;
    districtsUncovered: number;
    top3Share: number;
    top3: { name: string; count: number }[];
  };
};

export type NearbyResult = {
  radiusKm: number;
  days: number;
  nearby: UthonEvent[];
  suggestions: { name: string; division: string; distanceKm: number }[];
};

export type Stats = {
  totalEvents: number;
  upcomingEvents: number;
  volunteers: number;
  districtsReached: number;
  verifiedHours: number;
};

export type CertificateRole = "volunteer" | "organiser";

export type Impact = {
  eventsAttended: number;
  eventsOrganised: number;
  verifiedHours: number;
  hoursByType: Record<string, number>;
  districts: string[];
  badges: { id: string; label: string; earned: boolean }[];
  certificates: {
    code: string;
    role: CertificateRole;
    eventId: string;
    title: string;
    type: EventType;
    customType?: string | null;
    district: string;
    eventDate: string;
    hours: number;
  }[];
};

export type Certificate = {
  code: string;
  role: CertificateRole;
  volunteer: string;
  checkedInAt: string | null;
  volunteersCheckedIn: number | null;
  event: {
    id: string;
    title: string;
    type: EventType;
    customType?: string | null;
    eventDate: string;
    hours: number;
    district: string;
    area: string;
    organizer: string;
    organizerId: string;
  };
};

export type OrganizerProfile = {
  organizer: Person;
  memberSince: string;
  stats: {
    eventsHeld: number;
    upcoming: number;
    volunteersHosted: number;
    attendanceRate: number | null;
    reportRate: number | null;
    districts: string[];
  };
  events: UthonEvent[];
};

export type Attendees = {
  event: { _id: string; title: string; eventDate: string; durationHours: number; capacity: number | null };
  summary: { going: number; waitlisted: number; cancelled: number; attended: number; noShowRate: number | null };
  attendees: Participant[];
};
