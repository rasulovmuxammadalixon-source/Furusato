"use client";

import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { AlertCircle, Loader2 } from "lucide-react";
import { login } from "@/lib/adminApi";

// Real authentication: credentials are checked by the backend (bcrypt) and it
// answers with a signed JWT that lib/adminApi.js sends on every admin request.
const errorMessageByCode = {
  INVALID_CREDENTIALS: "Incorrect email or password.",
  RATE_LIMITED: "Too many attempts. Please try again in a few minutes.",
  NETWORK_ERROR: "Can't reach the server. Check your connection.",
  NO_API_URL: "The site isn't connected to the backend (NEXT_PUBLIC_API_URL is not set).",
};

export default function AdminLoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [status, setStatus] = useState("idle"); // idle | loading | error
  const [errorMessage, setErrorMessage] = useState("");
  const router = useRouter();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus("loading");
    try {
      await login(email, password);
      router.replace("/admin/reservations");
    } catch (err) {
      setErrorMessage(errorMessageByCode[err?.code] || "Something went wrong. Please try again.");
      setStatus("error");
    }
  };

  const clearError = () => {
    if (status === "error") setStatus("idle");
  };

  return (
    <div className="min-h-screen bg-ink flex items-center justify-center px-6">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        className="w-full max-w-sm"
      >
        <div className="flex justify-center mb-10">
          <Image
            src="/logo/furusato-logo.png"
            alt="FURUSATO"
            width={714}
            height={615}
            className="h-14 w-auto object-contain"
          />
        </div>

        <p className="text-stone text-sm tracking-[0.06em] text-center mb-8">
          Admin access
        </p>

        <form onSubmit={handleSubmit} className="space-y-6">
          <label className="block">
            <span className="block text-xs tracking-[0.08em] text-stone mb-2">
              Email
            </span>
            <input
              autoFocus
              required
              type="email"
              autoComplete="username"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                clearError();
              }}
              placeholder="admin@furusato.example"
              className="w-full bg-transparent border-b border-white/20 focus:border-accent outline-none py-3 text-bone placeholder:text-stone/50 transition-colors duration-300"
            />
          </label>

          <label className="block">
            <span className="block text-xs tracking-[0.08em] text-stone mb-2">
              Password
            </span>
            <input
              required
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                clearError();
              }}
              placeholder="••••••••"
              className="w-full bg-transparent border-b border-white/20 focus:border-accent outline-none py-3 text-bone placeholder:text-stone/50 transition-colors duration-300"
            />
          </label>

          {status === "error" && (
            <div className="flex items-center gap-2 text-sm text-accent">
              <AlertCircle size={16} />
              {errorMessage}
            </div>
          )}

          <button
            type="submit"
            disabled={status === "loading"}
            className="w-full inline-flex items-center justify-center gap-3 bg-bone text-ink px-8 py-3.5 text-sm tracking-[0.1em] hover:bg-accent transition-colors duration-300 disabled:opacity-60"
          >
            {status === "loading" && <Loader2 size={16} className="animate-spin" />}
            {status === "loading" ? "Signing in…" : "Sign in"}
          </button>
        </form>
      </motion.div>
    </div>
  );
}
