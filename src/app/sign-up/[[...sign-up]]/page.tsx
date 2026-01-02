import { SignUp } from "@clerk/nextjs";
import Link from "next/link";
import { ArrowLeft, Trophy, Users, Zap } from "lucide-react";

export default function SignUpPage() {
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
              Join <span className="text-blue-600">SAT Royale</span>
            </h1>
            <p className="text-gray-600 mb-8">
              The competitive platform where SAT prep meets esports. Sign up to
              start battling, climbing ranks, and improving your scores.
            </p>

            <div className="grid grid-cols-2 gap-4 mb-8">
              <div className="text-center p-4 battle-card">
                <Trophy className="h-8 w-8 text-yellow-500 mx-auto mb-2" />
                <div className="font-bold">Free</div>
                <div className="text-sm text-gray-500">Forever</div>
              </div>

              <div className="text-center p-4 battle-card">
                <Users className="h-8 w-8 text-blue-500 mx-auto mb-2" />
                <div className="font-bold">10,000+</div>
                <div className="text-sm text-gray-500">Students</div>
              </div>

              <div className="text-center p-4 battle-card">
                <Zap className="h-8 w-8 text-green-500 mx-auto mb-2" />
                <div className="font-bold">50+</div>
                <div className="text-sm text-gray-500">Avg Score Boost</div>
              </div>

              <div className="text-center p-4 battle-card">
                <div className="h-8 w-8 bg-linear-to-r from-blue-500 to-purple-500 rounded-full mx-auto mb-2 flex items-center justify-center">
                  <span className="text-white font-bold">24</span>
                </div>
                <div className="font-bold">24/7</div>
                <div className="text-sm text-gray-500">Battles</div>
              </div>
            </div>

            <div className="text-sm text-gray-500">
              <p>
                Already have an account?{" "}
                <Link href="/sign-in" className="text-blue-600 hover:underline">
                  Sign in here
                </Link>
              </p>
            </div>
          </div>

          <div className="battle-card">
            <SignUp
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
              path="/sign-up"
              redirectUrl="/dashboard"
              signInUrl="/sign-in"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
