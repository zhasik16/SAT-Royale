import { SignIn } from "@clerk/nextjs";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function SignInPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-linear-to-br from-blue-50 to-purple-50">
      <div className="max-w-4xl w-full mx-auto p-6">
        <Link
          href="/"
          className="inline-flex items-center text-blue-600 hover:text-blue-800 mb-8"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Home
        </Link>

        <div className="grid md:grid-cols-2 gap-12 items-center">
          <div>
            <h1 className="text-4xl font-bold mb-4">
              Welcome Back to <span className="text-blue-600">SAT Royale</span>
            </h1>
            <p className="text-gray-600 mb-8">
              Sign in to continue your competitive SAT journey. Track your
              progress, climb leaderboards, and join battles.
            </p>

            <div className="space-y-4">
              <div className="battle-card">
                <h3 className="font-bold mb-2">Why Sign In?</h3>
                <ul className="text-sm text-gray-600 space-y-2">
                  <li className="flex items-center">
                    <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
                    Save your battle history & statistics
                  </li>
                  <li className="flex items-center">
                    <div className="w-2 h-2 bg-blue-500 rounded-full mr-2"></div>
                    Compete on global leaderboards
                  </li>
                  <li className="flex items-center">
                    <div className="w-2 h-2 bg-purple-500 rounded-full mr-2"></div>
                    Unlock achievements & titles
                  </li>
                  <li className="flex items-center">
                    <div className="w-2 h-2 bg-orange-500 rounded-full mr-2"></div>
                    Join clans & participate in tournaments
                  </li>
                </ul>
              </div>

              <div className="text-sm text-gray-500">
                <p>
                  New to SAT Royale?{" "}
                  <Link
                    href="/sign-up"
                    className="text-blue-600 hover:underline"
                  >
                    Create an account
                  </Link>
                </p>
              </div>
            </div>
          </div>

          <div className="battle-card">
            <SignIn
              appearance={{
                elements: {
                  rootBox: "w-full",
                  card: "shadow-none border-none",
                  headerTitle: "text-2xl font-bold text-gray-800",
                  headerSubtitle: "text-gray-600",
                  socialButtonsBlockButton: "border-gray-300 hover:bg-gray-50",
                  dividerLine: "bg-gray-200",
                  dividerText: "text-gray-500",
                  formButtonPrimary:
                    "btn-primary bg-blue-600 hover:bg-blue-700",
                  footerActionLink: "text-blue-600 hover:text-blue-800",
                },
              }}
              routing="path"
              path="/sign-in"
              redirectUrl="/dashboard"
              signUpUrl="/sign-up"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
