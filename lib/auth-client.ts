"use client"

import { createAuthClient } from "better-auth/react"
import { adminClient, inferAdditionalFields } from "better-auth/client/plugins"

export const authClient = createAuthClient({
  baseURL: process.env.NEXT_PUBLIC_BETTER_AUTH_URL,
  plugins: [
    inferAdditionalFields({
      user: {
        accountType: { type: ["user", "seller"], required: false },
        role: { type: ["admin", "user", "seller"], required: false },
        sellerStatus: {
          type: ["pending", "approved", "rejected", "suspended"],
          required: false,
        },
      },
    }),
    adminClient(),
  ],
})

export const { signIn, signUp, signOut, useSession } = authClient
