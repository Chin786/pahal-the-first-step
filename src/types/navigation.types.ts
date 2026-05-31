export type AuthStackParamList = {
  login: undefined;
  register: undefined;
  'forgot-password': undefined;
  'otp-verify': { phone: string };
  'role-select': undefined;
};

export type CitizenTabParamList = {
  index: undefined;
  sos: undefined;
  map: undefined;
  incidents: undefined;
  profile: undefined;
};

export type VolunteerTabParamList = {
  index: undefined;
  assignments: undefined;
  map: undefined;
  history: undefined;
  profile: undefined;
};

export type NGOTabParamList = {
  index: undefined;
  resources: undefined;
  reports: undefined;
  map: undefined;
  profile: undefined;
};

export type AdminTabParamList = {
  index: undefined;
  incidents: undefined;
  users: undefined;
  moderation: undefined;
  analytics: undefined;
};

export type RootStackParamList = {
  '(auth)': undefined;
  '(citizen)': undefined;
  '(volunteer)': undefined;
  '(ngo)': undefined;
  '(admin)': undefined;
};
