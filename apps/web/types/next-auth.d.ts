import 'next-auth';
import 'next-auth/jwt';

declare module 'next-auth' {
  interface Session {
    token: string;
    user: {
      id: string;
      email?: string | null;
      name?: string | null;
    };
  }

  interface User {
    id: string;
    token: string;
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    id: string;
    token: string;
  }
}
