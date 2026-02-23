declare global {
  namespace Express {
    interface Request {
      user?: {
        id: string;
        email: string;
        role: string;
        type?: string;
      };
    }
  }
}

export {};
