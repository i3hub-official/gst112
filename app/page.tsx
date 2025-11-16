"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import FeatureCard from "./components/FeatureCard";
import {
  FileText,
  CheckCircle,
  Users,
  Calendar,
  AlertTriangle,
  ArrowRight,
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
      icon: <FileText className="w-6 h-6 text-primary" />,
      title: "Class List Collection",
      description:
        "Comprehensive student data collection with auto-fill capabilities for efficient class list management.",
    },
    {
      icon: <CheckCircle className="w-6 h-6 text-primary" />,
      title: "Instant Validation",
      description:
        "Real-time data validation and confirmation to ensure accurate student information records.",
    },
    {
      icon: <Users className="w-6 h-6 text-primary" />,
      title: "Student Database",
      description:
        "Centralized database for all GST 112 students with easy access to registration records.",
    },
  ];

  const courseInfo = {
    code: "GST 112",
    title: "Nigerian People and Culture",
    description:
      "This course introduces students to the fundamental concepts of Nigerian people, culture, and its relevance to national development and unity.",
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

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col bg-background text-foreground">
        <div className="flex flex-1 items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-muted-foreground">Loading...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      {/* Main Content */}
      <main className="flex-1 w-full px-4 sm:px-6 lg:px-12 py-8">
        <section className="max-w-7xl mx-auto rounded-2xl p-8 mb-12 shadow-md border bg-card border-border">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold mb-4 text-foreground">
              GST 112 Course Management Portal
            </h1>
            <p className="text-xl mb-6 text-muted-foreground">
              Michael Okpara University of Agriculture, Umudike
            </p>
          </div>

          {/* Course Info */}
          <div className="bg-card rounded-xl p-6 mb-8 shadow-sm border border-border">
            <h2 className="text-2xl font-bold mb-4 flex items-center gap-2 text-primary">
              <FileText className="w-5 h-5 text-primary" /> Course Information
            </h2>
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <p className="mb-2 text-foreground">
                  <span className="font-semibold">Course Code:</span>{" "}
                  {courseInfo.code}
                </p>
                <p className="mb-2 text-foreground">
                  <span className="font-semibold">Course Title:</span>{" "}
                  {courseInfo.title}
                </p>
              </div>
              <div>
                <p className="leading-relaxed mb-4 text-muted-foreground">
                  {courseInfo.description}
                </p>
              </div>
            </div>

            <div className="mt-4">
              <h3 className="font-semibold mb-2 flex items-center gap-2 text-foreground">
                <CheckCircle className="w-4 h-4 text-primary" /> Course
                Objectives:
              </h3>
              <ul className="list-disc pl-5 space-y-1 text-muted-foreground">
                {courseInfo.objectives.map((obj, i) => (
                  <li key={i}>{obj}</li>
                ))}
              </ul>
            </div>
          </div>

          {/* Features */}
          <div className="grid md:grid-cols-3 gap-6 mb-8">
            {features.map((f, i) => (
              <FeatureCard key={i} {...f} />
            ))}
          </div>

          {/* Collection Button */}
          <div className="text-center">
            {isCollectionPeriod ? (
              <button
                onClick={() => router.push("/portal")}
                className="btn btn-primary text-lg px-8 py-4 inline-flex items-center gap-2"
              >
                Fill Class List Form{" "}
                <ArrowRight className="w-5 h-5 text-accent" />
              </button>
            ) : (
              <div className="inline-block px-8 py-4 rounded-lg border-2 border-border bg-muted/10">
                <p className="text-lg font-semibold mb-2 text-foreground">
                  Collection Period Not Active
                </p>
                <p className="text-sm text-muted-foreground">
                  Class list collection will be available from November 17-20,
                  2025
                </p>
              </div>
            )}
          </div>

          {/* Collection Info */}
          <div className="mt-8 card p-6 border rounded-xl shadow-sm border-border bg-card">
            <h3 className="text-xl font-bold mb-4 flex items-center gap-2 text-foreground">
              <Calendar className="w-5 h-5 text-primary" /> Class List
              Collection Period
            </h3>
            <ul className="space-y-2 text-muted-foreground">
              <li className="flex items-start gap-2">
                <span className="text-primary">•</span> Start Date: Sunday, 17th
                November 2025
              </li>
              <li className="flex items-start gap-2">
                <span className="text-primary">•</span> End Date: Thursday, 20th
                November 2025
              </li>
              <li className="flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-warning" /> Ensure all
                information is accurate and complete
              </li>
            </ul>
          </div>
        </section>
      </main>
    </div>
  );
}
