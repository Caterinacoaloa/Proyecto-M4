export interface AuthUser {
  uid: string;
  email: string | null;
  displayName: string | null;
}

export interface AuthCredentials {
  email: string;
  password: string;
}
