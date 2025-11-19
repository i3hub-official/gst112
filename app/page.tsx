"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  FileText,
  CheckCircle,
  Users,
  Calendar,
  AlertTriangle,
  ArrowRight,
  BookOpen,
  LogIn,
  UserPlus,
  Zap,
  Shield,
  Clock,
  Award,
  Sparkles,
} from "lucide-react";

interface Student {
  matricNumber?: string;
  jambNumber: string;
  surname: string;
  otherName: string;
  college: string;
  department: string;
  phoneNumber: string;
  gender: string;
}

export default function Home() {
  const router = useRouter();
  const [registeredStudents, setRegisteredStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 1000);
    const stored = localStorage.getItem("gst112_registrations");
    if (stored) setRegisteredStudents(JSON.parse(stored));
    return () => clearTimeout(timer);
  }, []);

  const features = [
    {
      icon: <FileText className="h-6 w-6 text-primary" />,
      title: "Class List Collection",
      description:
        "Comprehensive student data collection with auto-fill capabilities for efficient class list management.",
      highlight: "Streamlined Process",
    },
    {
      icon: <CheckCircle className="h-6 w-6 text-primary" />,
      title: "Instant Validation",
      description:
        "Real-time data validation and confirmation to ensure accurate student information records.",
      highlight: "Error-Free",
    },
    {
      icon: <Users className="h-6 w-6 text-primary" />,
      title: "Student Database",
      description:
        "Centralized database for all GST 112 students with easy access to registration records.",
      highlight: "Secure Storage",
    },
  ];

  const courseInfo = {
    code: "GST 112",
    title: "Nigerian People and Culture",
    description:
      "This course introduces students to fundamental concepts of Nigerian people, culture, and its relevance to national development and unity.",
    objectives: [
      "To introduce students to Nigerian cultural diversity",
      "To develop cultural awareness and sensitivity",
      "To understand the relationship between culture and national development",
      "To apply cultural concepts to contemporary issues",
    ],
  };

  const collectionStartDate = new Date("2025-11-11T00:00:00");
  const collectionEndDate = new Date("2025-11-20T23:59:59");
  const currentDate = new Date();
  const isCollectionPeriod =
    currentDate >= collectionStartDate && currentDate <= collectionEndDate;

  // Navigation handlers
  const handleRegisterClick = () => {
    router.push("/portal/gst112/signup");
  };

  const handleSignInClick = () => {
    router.push("/auth/signin");
  };

  const handleGetStartedClick = () => {
    router.push("/portal/student/signup");
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <div className="flex flex-1 items-center justify-center">
          <div className="text-center">
            <div className="relative">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
              <div className="absolute inset-0 animate-ping rounded-full h-12 w-12 bg-primary/20 mx-auto"></div>
            </div>
            <p className="text-sm text-muted-foreground">
              Loading GST 112 Portal...
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Main Content with generous spacing */}
      <main className="flex-1 w-full px-6 sm:px-8 lg:px-16 py-16 sm:py-20 lg:py-28">
        <div className="max-w-7xl mx-auto space-y-20 lg:space-y-32">
          {/* Hero Section */}
          <section className="text-center space-y-12">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-primary/10 border border-primary/20 rounded-full">
              <Sparkles className="h-4 w-4 text-primary" />
              <span className="text-sm font-medium text-primary">
                GST 112 Course Management
              </span>
            </div>

            <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold text-foreground tracking-tight">
              GST 112 Course
              <span className="text-primary"> Management</span>
              <br />
              Portal
            </h1>

            <p className="text-lg sm:text-xl text-muted-foreground max-w-3xl mx-auto leading-relaxed">
              Nigerian People and Culture - Streamlined class list management
              for Michael Okpara University of Agriculture, Umudike
            </p>

            <div className="flex flex-col sm:flex-row gap-6 justify-center">
              {isCollectionPeriod ? (
                <button
                  onClick={handleRegisterClick}
                  className="px-8 py-4 bg-primary text-primary-foreground font-semibold rounded-xl hover:bg-primary/90 transition-colors flex items-center justify-center gap-3 text-lg"
                >
                  Fill Class List Form
                  <ArrowRight className="w-5 h-5" />
                </button>
              ) : (
                <div className="inline-flex flex-col items-center px-8 py-6 rounded-xl border-2 border-border bg-card">
                  <div className="flex items-center gap-2 mb-2">
                    <Calendar className="w-5 h-5 text-muted-foreground" />
                    <p className="text-lg font-semibold text-foreground">
                      Collection Period Not Active
                    </p>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Class list collection will be available from November 11-20,
                    2025
                  </p>
                </div>
              )}
            </div>

            {/* Stats */}
            <div className="flex flex-wrap justify-center gap-12 sm:gap-16">
              <div className="text-center">
                <div className="text-3xl sm:text-4xl font-bold text-primary mb-2">
                  {registeredStudents.length}+
                </div>
                <div className="text-sm text-muted-foreground font-medium">
                  Registered Students
                </div>
              </div>
              <div className="text-center">
                <div className="text-3xl sm:text-4xl font-bold text-primary mb-2">
                  {courseInfo.code}
                </div>
                <div className="text-sm text-muted-foreground font-medium">
                  Course Code
                </div>
              </div>
              <div className="text-center">
                <div className="text-3xl sm:text-4xl font-bold text-primary mb-2">
                  10 Days
                </div>
                <div className="text-sm text-muted-foreground font-medium">
                  Collection Period
                </div>
              </div>
            </div>
          </section>

          {/* Course Information */}
          <section className="space-y-12">
            <div className="text-center space-y-4">
              <h2 className="text-3xl sm:text-4xl font-bold text-foreground">
                Course Information
              </h2>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                Everything you need to know about GST 112 - Nigerian People and
                Culture
              </p>
            </div>

            <div className="bg-card rounded-2xl p-10 shadow-lg border border-border">
              <div className="grid lg:grid-cols-2 gap-12">
                <div className="space-y-6">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-primary/10 rounded-lg">
                      <BookOpen className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <p className="text-foreground">
                        <span className="font-semibold">Course Code:</span>{" "}
                        {courseInfo.code}
                      </p>
                      <p className="text-foreground">
                        <span className="font-semibold">Course Title:</span>{" "}
                        {courseInfo.title}
                      </p>
                    </div>
                  </div>
                  <p className="text-muted-foreground leading-relaxed">
                    {courseInfo.description}
                  </p>
                </div>

                <div>
                  <h3 className="font-semibold mb-4 flex items-center gap-2 text-foreground text-lg">
                    <div className="p-1 bg-primary/10 rounded-lg">
                      <CheckCircle className="w-4 h-4 text-primary" />
                    </div>
                    Course Objectives
                  </h3>
                  <ul className="space-y-3 text-muted-foreground">
                    {courseInfo.objectives.map((objective, index) => (
                      <li key={index} className="flex items-start gap-3">
                        <div className="w-2 h-2 bg-primary rounded-full mt-2 flex-shrink-0"></div>
                        <span>{objective}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </section>

          {/* Features */}
          <section className="space-y-12">
            <div className="text-center space-y-4">
              <h2 className="text-3xl sm:text-4xl font-bold text-foreground">
                Portal Features
              </h2>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                Powerful features designed to streamline the registration
                process
              </p>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {features.map((feature, index) => (
                <div
                  key={index}
                  className="p-8 bg-card rounded-2xl border border-border"
                >
                  <div className="p-3 bg-primary/10 rounded-xl w-fit mb-4">
                    {feature.icon}
                  </div>
                  <h3 className="font-semibold text-foreground mb-2 text-lg">
                    {feature.title}
                  </h3>
                  <p className="text-sm text-muted-foreground leading-relaxed mb-3">
                    {feature.description}
                  </p>
                  <div className="inline-flex items-center gap-1 px-3 py-1 bg-primary/10 rounded-full text-xs font-medium text-primary">
                    {feature.highlight}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Collection Period */}
          <section className="space-y-12">
            <div className="text-center space-y-4">
              <h2 className="text-3xl sm:text-4xl font-bold text-foreground">
                Collection Period
              </h2>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                Important dates and information for class list collection
              </p>
            </div>

            <div className="bg-card rounded-2xl p-10 shadow-lg border border-border">
              <div className="grid md:grid-cols-2 gap-12">
                <div className="space-y-8">
                  <div className="flex items-start gap-4">
                    <div className="p-3 bg-green-100 dark:bg-green-900/20 rounded-lg">
                      <Calendar className="w-5 h-5 text-green-600 dark:text-green-400" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-foreground mb-1">
                        Start Date
                      </h4>
                      <p className="text-muted-foreground">
                        Sunday, 11th November 2025
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-4">
                    <div className="p-3 bg-red-100 dark:bg-red-900/20 rounded-lg">
                      <Calendar className="w-5 h-5 text-red-600 dark:text-red-400" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-foreground mb-1">
                        End Date
                      </h4>
                      <p className="text-muted-foreground">
                        Thursday, 20th November 2025
                      </p>
                    </div>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <div className="p-3 bg-yellow-100 dark:bg-yellow-900/20 rounded-lg">
                    <AlertTriangle className="w-5 h-5 text-yellow-600 dark:text-yellow-400" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-foreground mb-1">
                      Important Notice
                    </h4>
                    <p className="text-muted-foreground">
                      Ensure all information is accurate and complete before
                      submission. Late submissions will not be accepted after
                      the collection period ends.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Final CTA */}
          <section className="bg-primary/10 rounded-3xl p-12 text-center border border-primary/20 space-y-8">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-primary/20 border border-primary/30 rounded-full">
              <Award className="h-4 w-4 text-primary" />
              <span className="text-sm font-medium text-primary">
                Limited Time Registration
              </span>
            </div>

            <h2 className="text-3xl sm:text-4xl font-bold text-foreground">
              Ready to Register for GST 112?
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Join hundreds of MOUAU students who have already registered for
              Nigerian People and Culture
            </p>
            {isCollectionPeriod ? (
              <button
                onClick={handleRegisterClick}
                className="px-8 py-4 bg-primary text-primary-foreground font-semibold rounded-xl hover:bg-primary/90 transition-colors flex items-center justify-center gap-3 text-lg mx-auto"
              >
                Register Now
                <ArrowRight className="w-5 h-5" />
              </button>
            ) : (
              <div className="inline-flex flex-col items-center px-8 py-6 rounded-xl border-2 border-border bg-card">
                <div className="flex items-center gap-2 mb-2">
                  <Clock className="w-5 h-5 text-muted-foreground" />
                  <p className="text-lg font-semibold text-foreground">
                    Registration Currently Closed
                  </p>
                </div>
                <p className="text-sm text-muted-foreground">
                  Check back during collection period (November 11-20, 2025)
                </p>
              </div>
            )}
          </section>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-border bg-card">
        <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-16 py-8">
          <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
            <div className="text-center sm:text-left">
              <p className="text-sm text-muted-foreground">
                © 2025 Michael Okpara University of Agriculture, Umudike. GST
                112 Course Management System.
              </p>
            </div>
            <div className="flex items-center gap-6">
              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                <Shield className="h-3 w-3" />
                <span>Secure</span>
              </div>
              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                <Zap className="h-3 w-3" />
                <span>Fast</span>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
