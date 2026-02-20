import { clerkMiddleware } from '@clerk/nextjs/server';

// DEMO MODE: All routes are public, no auth redirect.
// Clerk context is still available (userId will just be null for guests).
export default clerkMiddleware();

export const config = {
    matcher: ["/((?!.+\\.[\\w]+$|_next).*)", "/", "/(api|trpc)(.*)"],
};
