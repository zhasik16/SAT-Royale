import Link from "next/link";
import {
  ArrowRight,
  Trophy,
  Users,
  Zap,
  Target,
  Swords,
  Flame,
  Shield,
  Brain,
  Clock,
  Award,
} from "lucide-react";

export default function HomePage() {
  const features = [
    {
      icon: <Trophy className="h-8 w-8" />,
      title: "Competitive Battles",
      description:
        "Face off against real opponents in timed SAT question duels.",
    },
    {
      icon: <Users className="h-8 w-8" />,
      title: "Live Leaderboards",
      description: "Climb the ranks and prove you're the best SAT battler.",
    },
    {
      icon: <Zap className="h-8 w-8" />,
      title: "Fast Improvement",
      description: "Learn from mistakes instantly with detailed explanations.",
    },
    {
      icon: <Target className="h-8 w-8" />,
      title: "Personalized Practice",
      description: "AI identifies your weak areas for targeted improvement.",
    },
  ];

  const howItWorks = [
    {
      step: "1",
      title: "Sign Up & Create Profile",
      description: "Join in 30 seconds with Google or email",
      icon: <Shield className="h-6 w-6" />,
      color: "from-blue-500 to-blue-600",
    },
    {
      step: "2",
      title: "Find Your First Battle",
      description: "Match with students at your skill level",
      icon: <Swords className="h-6 w-6" />,
      color: "from-purple-500 to-purple-600",
    },
    {
      step: "3",
      title: "Test Your Skills",
      description: "Answer SAT questions under time pressure",
      icon: <Brain className="h-6 w-6" />,
      color: "from-green-500 to-teal-600",
    },
    {
      step: "4",
      title: "Track Your Progress",
      description: "Watch your rating climb on leaderboards",
      icon: <Trophy className="h-6 w-6" />,
      color: "from-orange-500 to-red-600",
    },
  ];

  const testimonialQuotes = [
    {
      quote:
        "I improved my SAT score by 150 points in 2 months! The competitive aspect kept me motivated.",
      author: "Sarah, 17",
      score: "1520 SAT",
      color: "bg-blue-50",
    },
    {
      quote:
        "Finally, an SAT prep that doesn't feel like studying. Battling friends made learning fun.",
      author: "Alex, 16",
      score: "1470 SAT",
      color: "bg-purple-50",
    },
    {
      quote:
        "The leaderboard competition pushed me to practice daily. Went from 1300 to 1450!",
      author: "Michael, 18",
      score: "1450 SAT",
      color: "bg-green-50",
    },
  ];

  return (
    <div className="space-y-16">
      {/* Hero Section */}
      <section className="text-center py-12 md:py-20">
        <div className="max-w-5xl mx-auto">
          <div className="inline-block mb-6">
            <span className="inline-flex items-center px-4 py-2 bg-blue-100 text-blue-700 rounded-full text-sm font-bold mb-4">
              <Flame className="h-4 w-4 mr-2" />
              #1 Gamified SAT Platform
            </span>
          </div>
          <h1 className="text-5xl md:text-7xl font-bold mb-6">
            <span className="bg-linear-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
              SAT Prep
            </span>
            <br />
            <span className="text-gray-800">Meets</span>{" "}
            <span className="bg-linear-to-r from-red-600 to-orange-600 bg-clip-text text-transparent">
              Battle Royale
            </span>
          </h1>
          <p className="text-xl text-gray-600 mb-10 max-w-3xl mx-auto">
            Transform boring SAT practice into exciting 1v1 battles. Compete in
            real-time duels, climb competitive ranks, and improve your score
            faster than traditional study methods.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/sign-up"
              className="btn-primary text-lg px-8 py-4 inline-flex items-center justify-center group"
            >
              <Swords className="mr-2 h-5 w-5" />
              Start Battling Free
              <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
            </Link>
            <Link
              href="/battle"
              className="bg-white text-gray-800 border-2 border-gray-200 hover:border-blue-300 font-bold py-4 px-8 rounded-lg text-lg transition-all inline-flex items-center justify-center"
            >
              <Clock className="mr-2 h-5 w-5" />
              Try Demo Battle
            </Link>
          </div>
          <div className="mt-6 text-sm text-gray-500">
            <p>
              No credit card required • First 10 battles free • 5,000+ students
              already battling
            </p>
          </div>
        </div>
      </section>

      {/* Stats Banner */}
      <section className="bg-linear-to-r from-blue-50 via-purple-50 to-pink-50 py-8">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <div className="text-center">
              <div className="text-3xl font-bold text-blue-600">5,000+</div>
              <div className="text-gray-600">Active Students</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-purple-600">50+</div>
              <div className="text-gray-600">Avg. Score Increase</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-pink-600">98%</div>
              <div className="text-gray-600">Would Recommend</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-green-600">24/7</div>
              <div className="text-gray-600">Live Matchmaking</div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section>
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-12">
            How <span className="text-blue-600">SAT Royale</span> Works
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {howItWorks.map((step, index) => (
              <div
                key={index}
                className="battle-card hover:shadow-xl transition-shadow group"
              >
                <div
                  className={`w-12 h-12 bg-linear-to-br ${step.color} rounded-xl flex items-center justify-center text-white mb-4 group-hover:scale-110 transition-transform`}
                >
                  <span className="text-xl font-bold">{step.step}</span>
                </div>
                <h3 className="text-lg font-bold mb-2">{step.title}</h3>
                <p className="text-gray-600 text-sm">{step.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section>
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-12">
            Why Students <span className="text-blue-600">Love</span> SAT Royale
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, index) => (
              <div
                key={index}
                className="battle-card hover:shadow-2xl transition-shadow group"
              >
                <div className="text-blue-600 mb-4 group-hover:scale-110 transition-transform">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-bold mb-2">{feature.title}</h3>
                <p className="text-gray-600">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="bg-linear-to-r from-blue-50 to-purple-50 rounded-3xl p-8 md:p-12">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-12">
            Real Students, <span className="text-purple-600">Real Results</span>
          </h2>
          <div className="grid md:grid-cols-3 gap-8">
            {testimonialQuotes.map((testimonial, index) => (
              <div
                key={index}
                className={`${testimonial.color} rounded-2xl p-6`}
              >
                <div className="mb-4">
                  <Award className="h-8 w-8 text-yellow-500" />
                </div>
                <p className="text-gray-700 italic mb-6">
                  "{testimonial.quote}"
                </p>
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-bold">{testimonial.author}</div>
                    <div className="text-sm text-gray-500">
                      SAT Royale Student
                    </div>
                  </div>
                  <div className="bg-white px-3 py-1 rounded-full font-bold text-blue-600">
                    {testimonial.score}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Battle Experience Preview */}
      <section>
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">
              Experience the <span className="text-blue-600">Thrill</span> of
              Battle
            </h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Real-time 1v1 SAT duels with live scoring, competitive rankings,
              and instant feedback.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8 mb-12">
            <div className="battle-card">
              <div className="flex items-center mb-6">
                <div className="p-3 bg-blue-100 rounded-xl mr-4">
                  <Swords className="h-8 w-8 text-blue-600" />
                </div>
                <div>
                  <h3 className="text-xl font-bold">Live 1v1 Battles</h3>
                  <p className="text-gray-600">
                    Compete against real opponents
                  </p>
                </div>
              </div>
              <ul className="space-y-3">
                <li className="flex items-center">
                  <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center mr-3">
                    <Clock className="h-4 w-4 text-blue-600" />
                  </div>
                  <div>
                    <div className="font-medium">30 seconds per question</div>
                    <div className="text-sm text-gray-500">
                      Time pressure adds excitement
                    </div>
                  </div>
                </li>
                <li className="flex items-center">
                  <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center mr-3">
                    <Zap className="h-4 w-4 text-purple-600" />
                  </div>
                  <div>
                    <div className="font-medium">Speed & accuracy scoring</div>
                    <div className="text-sm text-gray-500">
                      Faster answers earn more points
                    </div>
                  </div>
                </li>
                <li className="flex items-center">
                  <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center mr-3">
                    <Brain className="h-4 w-4 text-green-600" />
                  </div>
                  <div>
                    <div className="font-medium">Detailed explanations</div>
                    <div className="text-sm text-gray-500">
                      Learn from every answer
                    </div>
                  </div>
                </li>
              </ul>
            </div>

            <div className="battle-card">
              <div className="flex items-center mb-6">
                <div className="p-3 bg-purple-100 rounded-xl mr-4">
                  <Flame className="h-8 w-8 text-purple-600" />
                </div>
                <div>
                  <h3 className="text-xl font-bold">Climb the Ranks</h3>
                  <p className="text-gray-600">Prove you're the best</p>
                </div>
              </div>
              <ul className="space-y-3">
                <li className="flex items-center">
                  <div className="w-8 h-8 bg-yellow-100 rounded-lg flex items-center justify-center mr-3">
                    <span className="font-bold text-yellow-600">6</span>
                  </div>
                  <div>
                    <div className="font-medium">Competitive leagues</div>
                    <div className="text-sm text-gray-500">
                      Bronze to SAT Royale tier
                    </div>
                  </div>
                </li>
                <li className="flex items-center">
                  <div className="w-8 h-8 bg-red-100 rounded-lg flex items-center justify-center mr-3">
                    <Flame className="h-4 w-4 text-red-600" />
                  </div>
                  <div>
                    <div className="font-medium">Win streaks & bonuses</div>
                    <div className="text-sm text-gray-500">
                      Bonus XP for consecutive wins
                    </div>
                  </div>
                </li>
                <li className="flex items-center">
                  <div className="w-8 h-8 bg-pink-100 rounded-lg flex items-center justify-center mr-3">
                    <Award className="h-4 w-4 text-pink-600" />
                  </div>
                  <div>
                    <div className="font-medium">Exclusive rewards</div>
                    <div className="text-sm text-gray-500">
                      Titles, badges & achievements
                    </div>
                  </div>
                </li>
              </ul>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/sign-up"
              className="btn-primary text-lg px-10 py-4 inline-flex items-center justify-center group"
            >
              <Swords className="mr-2 h-5 w-5" />
              Start Free Today
              <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
            </Link>
            <Link
              href="/leaderboard"
              className="bg-white text-gray-800 border-2 border-gray-200 hover:border-purple-300 font-bold py-4 px-8 rounded-lg text-lg transition-all inline-flex items-center justify-center"
            >
              <Trophy className="mr-2 h-5 w-5" />
              View Top Players
            </Link>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="bg-linear-to-r from-blue-600 via-purple-600 to-pink-600 rounded-3xl p-8 md:p-12 text-white">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl font-bold mb-6">
            Ready to <span className="text-yellow-300">Dominate</span> the SAT?
          </h2>
          <p className="text-blue-100 mb-10 max-w-2xl mx-auto">
            Join thousands of students who turned test prep into a competitive
            game and saw real score improvements.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-8">
            <Link
              href="/sign-up"
              className="bg-white text-blue-600 hover:bg-gray-100 font-bold py-4 px-10 rounded-lg text-lg transition-all inline-flex items-center justify-center group"
            >
              <Shield className="mr-2 h-5 w-5" />
              Sign Up Free
              <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
            </Link>
            <Link
              href="/battle"
              className="bg-transparent text-white border-2 border-white hover:bg-white/10 font-bold py-4 px-8 rounded-lg text-lg transition-all inline-flex items-center justify-center"
            >
              <Swords className="mr-2 h-5 w-5" />
              Try Demo First
            </Link>
          </div>

          <div className="grid grid-cols-3 gap-4 text-sm">
            <div className="flex items-center justify-center">
              <div className="w-2 h-2 bg-green-400 rounded-full mr-2"></div>
              <span className="text-blue-100">No credit card</span>
            </div>
            <div className="flex items-center justify-center">
              <div className="w-2 h-2 bg-green-400 rounded-full mr-2"></div>
              <span className="text-blue-100">10 free battles</span>
            </div>
            <div className="flex items-center justify-center">
              <div className="w-2 h-2 bg-green-400 rounded-full mr-2"></div>
              <span className="text-blue-100">Cancel anytime</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
