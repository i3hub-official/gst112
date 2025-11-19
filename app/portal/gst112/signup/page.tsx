// File: app/portal/gst112/signup/page.tsx
"use client";
import { useState, useEffect, useRef } from "react";
import { mouauColleges, departments } from "@/lib/data";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Loader2,
  User,
  BookOpen,
  Venus,
  GraduationCap,
  Smartphone,
  HelpCircle,
  CheckCircle,
  FileText,
  Upload,
  X,
  ArrowRight,
  ArrowLeft as LeftArrow,
  Info,
  AlertCircle,
} from "lucide-react";
interface FormData {
  hasMatricNumber: string;
  matricNumber: string;
  jambNumber: string;
  surname: string;
  firstName: string;
  otherName: string;
  college: string;
  department: string;
  phoneNumber: string;
  gender: string;
  acceptedTerms: boolean;
  profileImage: string | null;
  profileImageSize?: number;
}
interface Errors {
  [key: string]: string;
}
interface ApiResponse {
  success: boolean;
  message?: string;
  error?: string;
  errors?: Array<{
    field: string;
    message: string;
  }>;
  data?: {
    studentId: string;
    matricNumber: string;
    email: string;
  };
}
interface StatusResponse {
  success: boolean;
  data?: {
    isOpen: boolean;
    startDate?: string;
    endDate?: string;
    totalRegistered: number;
    capacity?: number;
    spotsRemaining?: number;
  };
  error?: string;
}
const RegistrationForm = () => {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState<FormData>({
    hasMatricNumber: "",
    matricNumber: "",
    jambNumber: "",
    surname: "",
    firstName: "",
    otherName: "",
    college: "",
    department: "",
    phoneNumber: "",
    gender: "",
    acceptedTerms: false,
    profileImage: null,
  });
  const [errors, setErrors] = useState<Errors>({});
  const [showNotification, setShowNotification] = useState(false);
  const [notificationMessage, setNotificationMessage] = useState("");
  const [notificationType, setNotificationType] = useState<"success" | "error">(
    "success"
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [registrationStatus, setRegistrationStatus] = useState<{
    isOpen: boolean;
    startDate?: string;
    endDate?: string;
    totalRegistered: number;
    capacity?: number;
    spotsRemaining?: number;
  } | null>(null);
  const [checkingStatus, setCheckingStatus] = useState(true);
  const [statusError, setStatusError] = useState<string | null>(null);
  const totalSteps = 5;
  // Check registration status on component mount
  useEffect(() => {
    const checkRegistrationStatus = async () => {
      try {
        console.log("Checking registration status...");
        const response = await fetch("/portal/api/gst112/status", {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
        });
        console.log("Status response status:", response.status);
        console.log("Status response headers:", response.headers);
        // Check if response is OK
        if (!response.ok) {
          const errorText = await response.text();
          console.error("Status check failed:", errorText);
          throw new Error(
            `HTTP error! status: ${response.status} - ${errorText}`
          );
        }
        // Check content type
        const contentType = response.headers.get("content-type");
        console.log("Content type:", contentType);
        if (!contentType || !contentType.includes("application/json")) {
          const text = await response.text();
          console.error("Non-JSON response:", text);
          throw new Error("Invalid response format from server");
        }
        const data: StatusResponse = await response.json();
        console.log("Status data:", data);
        if (data.success && data.data) {
          setRegistrationStatus(data.data);
          setStatusError(null);
        } else {
          setStatusError(data.error || "Failed to check registration status");
        }
      } catch (error) {
        console.error("Error checking registration status:", error);
        setStatusError(
          error instanceof Error ? error.message : "Unknown error occurred"
        );
      } finally {
        setCheckingStatus(false);
      }
    };
    checkRegistrationStatus();
  }, []);
  // Handle Enter key navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Enter" && currentStep < totalSteps) {
        e.preventDefault();
        nextStep();
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [currentStep]);
  useEffect(() => {
    if (
      formData.hasMatricNumber === "no" &&
      formData.jambNumber &&
      !formData.matricNumber
    ) {
      setFormData((prev) => ({ ...prev, matricNumber: formData.jambNumber }));
    }
  }, [formData.hasMatricNumber, formData.jambNumber, formData.matricNumber]);
  const validateStep = (step: number): boolean => {
    const newErrors: Errors = {};
    const trimmedData = {
      ...formData,
      matricNumber: formData.matricNumber.trim().toUpperCase(),
      jambNumber: formData.jambNumber.trim().toUpperCase(),
      surname: formData.surname.trim(),
      firstName: formData.firstName.trim(),
      otherName: formData.otherName.trim(),
      phoneNumber: formData.phoneNumber.trim(),
    };
    switch (step) {
      case 1:
        if (!formData.acceptedTerms) {
          newErrors.acceptedTerms =
            "You must accept terms and conditions to continue";
        }
        break;
      case 2:
        if (!trimmedData.hasMatricNumber) {
          newErrors.hasMatricNumber =
            "Please indicate if you have a matric number";
        }
        if (trimmedData.hasMatricNumber === "yes") {
          if (!trimmedData.matricNumber) {
            newErrors.matricNumber = "Matric number is required";
          } else if (!/[-\/]/.test(trimmedData.matricNumber)) {
            newErrors.matricNumber = "Matric number must contain / or -";
          }
        }
        if (!trimmedData.jambNumber) {
          newErrors.jambNumber = "JAMB Registration Number is required";
        } else if (!/^\d{12,13}[A-Z]{2}$/.test(trimmedData.jambNumber)) {
          newErrors.jambNumber =
            "Invalid JAMB format (must be 12-13 digits ending with 2 uppercase letters, no special characters)";
        }
        break;
      case 3:
        if (!trimmedData.surname) {
          newErrors.surname = "Surname is required";
        }
        if (!trimmedData.firstName) {
          newErrors.firstName = "First name is required";
        }
        if (!trimmedData.gender) {
          newErrors.gender = "Please select your gender";
        }
        if (formData.profileImage && formData.profileImageSize) {
          const sizeInKB = formData.profileImageSize;
          if (sizeInKB < 7 || sizeInKB > 20) {
            newErrors.profileImage =
              "Profile image must be between 7KB and 20KB";
          }
        }
        break;
      case 4:
        if (!trimmedData.college) {
          newErrors.college = "Please select your college";
        }
        if (!trimmedData.department) {
          newErrors.department = "Department is required";
        }
        if (!trimmedData.phoneNumber) {
          newErrors.phoneNumber = "Phone number is required";
        } else if (!/^[0-9]{11}$/.test(trimmedData.phoneNumber)) {
          newErrors.phoneNumber = "Please enter a valid 11-digit phone number";
        }
        break;
      case 5:
        if (formData.profileImage && formData.profileImageSize) {
          const sizeInKB = formData.profileImageSize;
          if (sizeInKB < 7 || sizeInKB > 20) {
            newErrors.profileImage =
              "Profile image must be between 7KB and 20KB. Please upload a compliant image.";
          }
        }
        break;
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };
  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    let { name, value, type } = e.target;
    if (name === "matricNumber") {
      value = value.toUpperCase();
    }
    if (name === "jambNumber") {
      value = value.toUpperCase().replace(/[^0-9A-Z]/g, "");
    }
    setFormData((prev) => ({
      ...prev,
      [name]:
        type === "checkbox" ? (e.target as HTMLInputElement).checked : value,
    }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
    if (name === "college" && formData.department) {
      setFormData((prev) => ({ ...prev, department: "" }));
    }
    if (name === "hasMatricNumber" && value === "no") {
      setFormData((prev) => ({ ...prev, matricNumber: "" }));
    }
  };
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const fileSizeInKB = file.size / 1024;
      if (fileSizeInKB < 7 || fileSizeInKB > 20) {
        setNotificationMessage(
          `Image size must be between 7KB and 20KB. Your image is ${fileSizeInKB.toFixed(
            2
          )}KB`
        );
        setNotificationType("error");
        setShowNotification(true);
        setTimeout(() => setShowNotification(false), 4000);
        if (fileInputRef.current) {
          fileInputRef.current.value = "";
        }
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData((prev) => ({
          ...prev,
          profileImage: reader.result as string,
          profileImageSize: fileSizeInKB,
        }));
        if (errors.profileImage) {
          setErrors((prev) => ({ ...prev, profileImage: "" }));
        }
      };
      reader.readAsDataURL(file);
    }
  };
  const removeImage = () => {
    setFormData((prev) => ({
      ...prev,
      profileImage: null,
      profileImageSize: undefined,
    }));
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
    if (errors.profileImage) {
      setErrors((prev) => ({ ...prev, profileImage: "" }));
    }
  };
  const nextStep = () => {
    if (validateStep(currentStep)) {
      setCurrentStep((prev) => Math.min(prev + 1, totalSteps));
    }
  };
  const prevStep = () => {
    setCurrentStep((prev) => Math.max(prev - 1, 1));
  };
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateStep(currentStep)) {
      if (errors.profileImage) {
        document
          .getElementById("profile-image-section")
          ?.scrollIntoView({ behavior: "smooth", block: "center" });
      }
      return;
    }
    setIsSubmitting(true);
    try {
      // Prepare data for API
      const apiData = {
        acceptedTerms: formData.acceptedTerms,
        hasMatricNumber: formData.hasMatricNumber as "yes" | "no",
        matricNumber:
          formData.hasMatricNumber === "yes"
            ? formData.matricNumber
            : undefined,
        jambNumber: formData.jambNumber,
        surname: formData.surname,
        firstName: formData.firstName,
        otherName: formData.otherName || undefined,
        gender: formData.gender.toUpperCase() as "MALE" | "FEMALE",
        college: formData.college,
        department: formData.department,
        phoneNumber: formData.phoneNumber,
        profileImage: formData.profileImage || undefined,
        profileImageSize: formData.profileImageSize,
      };
      console.log("Submitting registration with data:", apiData);
      // Call API
      const response = await fetch("/portal/api/gst112/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(apiData),
      });
      console.log("Registration response status:", response.status);
      console.log("Registration response headers:", response.headers);
      // Check if response is OK
      if (!response.ok) {
        const errorText = await response.text();
        console.error("Registration failed:", errorText);
        throw new Error(
          `HTTP error! status: ${response.status} - ${errorText}`
        );
      }
      // Check content type
      const contentType = response.headers.get("content-type");
      console.log("Registration content type:", contentType);
      if (!contentType || !contentType.includes("application/json")) {
        const text = await response.text();
        console.error("Non-JSON response:", text);
        throw new Error("Invalid response format from server");
      }
      const data: ApiResponse = await response.json();
      console.log("Registration response data:", data);
      if (data.success) {
        setNotificationMessage(
          `Registration successful! Welcome ${formData.firstName} ${formData.surname}`
        );
        setNotificationType("success");
        setShowNotification(true);
        setTimeout(() => setShowNotification(false), 5000);
        setTimeout(() => router.push("/"), 2000);
      } else {
        // Handle API errors
        if (data.errors && data.errors.length > 0) {
          // Convert API errors to form errors
          const formErrors: Errors = {};
          data.errors.forEach((error) => {
            formErrors[error.field] = error.message;
          });
          setErrors(formErrors);
          // Find first step with errors and navigate to it
          const firstErrorField = data.errors[0].field;
          if (firstErrorField === "acceptedTerms") {
            setCurrentStep(1);
          } else if (
            ["hasMatricNumber", "matricNumber", "jambNumber"].includes(
              firstErrorField
            )
          ) {
            setCurrentStep(2);
          } else if (
            [
              "surname",
              "firstName",
              "otherName",
              "gender",
              "profileImage",
            ].includes(firstErrorField)
          ) {
            setCurrentStep(3);
          } else if (
            ["college", "department", "phoneNumber"].includes(firstErrorField)
          ) {
            setCurrentStep(4);
          }
        } else {
          // General error message
          setNotificationMessage(
            data.error || "Registration failed. Please try again."
          );
          setNotificationType("error");
          setShowNotification(true);
          setTimeout(() => setShowNotification(false), 5000);
        }
      }
    } catch (error) {
      console.error("Registration error:", error);
      setNotificationMessage(
        error instanceof Error
          ? error.message
          : "Network error. Please check your connection and try again."
      );
      setNotificationType("error");
      setShowNotification(true);
      setTimeout(() => setShowNotification(false), 5000);
    } finally {
      setIsSubmitting(false);
    }
  };
  const availableDepartments = formData.college
    ? departments[formData.college] || []
    : [];
  const steps = [
    { number: 1, title: "Terms", icon: <FileText className="h-4 w-4" /> },
    {
      number: 2,
      title: "Student Info",
      icon: <BookOpen className="h-4 w-4" />,
    },
    { number: 3, title: "Personal", icon: <User className="h-4 w-4" /> },
    {
      number: 4,
      title: "Academic",
      icon: <GraduationCap className="h-4 w-4" />,
    },
    { number: 5, title: "Review", icon: <CheckCircle className="h-4 w-4" /> },
  ];
  // Show loading or registration closed message
  if (checkingStatus) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background via-primary/5 to-green-200/5 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-primary" />
          <p className="text-lg">Checking registration status...</p>
        </div>
      </div>
    );
  }
  if (statusError) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background via-primary/5 to-green-200/5 flex items-center justify-center">
        <div className="max-w-md mx-auto p-6 bg-card rounded-xl shadow-lg border border-border">
          <div className="text-center">
            <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-red-100 mb-4">
              <AlertCircle className="h-6 w-6 text-red-600" />
            </div>
            <h2 className="text-2xl font-bold text-foreground mb-2">Error</h2>
            <p className="text-muted-foreground mb-4">{statusError}</p>
            <button
              onClick={() => window.location.reload()}
              className="mt-6 flex items-center justify-center mx-auto px-6 py-3 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Try Again
            </button>
          </div>
        </div>
      </div>
    );
  }
  if (registrationStatus && !registrationStatus.isOpen) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background via-primary/5 to-green-200/5 flex items-center justify-center">
        <div className="max-w-md mx-auto p-6 bg-card rounded-xl shadow-lg border border-border">
          <div className="text-center">
            <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-red-100 mb-4">
              <AlertCircle className="h-6 w-6 text-red-600" />
            </div>
            <h2 className="text-2xl font-bold text-foreground mb-2">
              Registration Closed
            </h2>
            <p className="text-muted-foreground mb-4">
              Registration for GST 112 is currently closed.
            </p>
            {registrationStatus.startDate && registrationStatus.endDate && (
              <p className="text-sm text-muted-foreground">
                Registration period:{" "}
                {new Date(registrationStatus.startDate).toLocaleDateString()} -{" "}
                {new Date(registrationStatus.endDate).toLocaleDateString()}
              </p>
            )}
            <button
              onClick={() => router.push("/")}
              className="mt-6 flex items-center justify-center mx-auto px-6 py-3 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Home
            </button>
          </div>
        </div>
      </div>
    );
  }
  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-primary/5 to-green-200/5 py-8 px-4 sm:px-6 lg:px-8">
      {/* Notification */}
      {showNotification && (
        <div className="fixed top-4 right-4 left-4 sm:left-auto sm:max-w-md z-50 animate-in slide-in-from-top">
          <div
            className={`rounded-lg p-4 shadow-lg border ${
              notificationType === "success"
                ? "bg-green-50 border-green-200"
                : "bg-red-50 border-red-200"
            }`}
          >
            <div className="flex items-center">
              {notificationType === "success" ? (
                <CheckCircle className="h-5 w-5 text-green-600 mr-3" />
              ) : (
                <AlertCircle className="h-5 w-5 text-red-600 mr-3" />
              )}
              <p
                className={`text-sm font-medium ${
                  notificationType === "success"
                    ? "text-green-800"
                    : "text-red-800"
                }`}
              >
                {notificationMessage}
              </p>
            </div>
          </div>
        </div>
      )}
      <div className="max-w-4xl mx-auto">
        <button
          onClick={() => router.push("/")}
          className="mb-6 flex items-center text-primary hover:text-primary/80 font-medium transition-colors"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Home
        </button>
        <div className="bg-card rounded-xl shadow-lg border border-border p-6 sm:p-8">
          <div className="text-center mb-8">
            <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-primary/10 mb-4">
              <User className="h-6 w-6 text-primary" />
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-foreground mb-2">
              Student Registration Form
            </h2>
            <p className="text-muted-foreground">
              Register for GST 112 - Nigerian People and Culture
            </p>
            {registrationStatus && (
              <div className="mt-4 text-sm">
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-green-100 text-green-800">
                  Registration Open
                </span>
                {registrationStatus.capacity && (
                  <p className="mt-2 text-muted-foreground">
                    {registrationStatus.spotsRemaining !== undefined && (
                      <span>
                        {registrationStatus.spotsRemaining} spots remaining
                      </span>
                    )}
                  </p>
                )}
              </div>
            )}
          </div>
          {/* Progress Steps */}
          <div className="mb-8">
            <div className="flex items-center justify-between mb-4">
              {steps.map((step, index) => (
                <div key={step.number} className="flex items-center flex-1">
                  <div
                    className={`flex flex-col items-center ${
                      currentStep >= step.number
                        ? "text-primary"
                        : "text-muted-foreground"
                    }`}
                  >
                    <div
                      className={`flex items-center justify-center w-10 h-10 rounded-full border-2 ${
                        currentStep > step.number
                          ? "bg-green-600 border-green-600 text-white"
                          : currentStep === step.number
                          ? "bg-primary border-primary text-white"
                          : "border-border text-muted-foreground"
                      }`}
                    >
                      {currentStep > step.number ? (
                        <CheckCircle className="h-5 w-5" />
                      ) : (
                        step.icon
                      )}
                    </div>
                    <span className="text-xs mt-2 font-medium hidden sm:block">
                      {step.title}
                    </span>
                  </div>
                  {index < steps.length - 1 && (
                    <div
                      className={`flex-1 h-1 mx-2 ${
                        currentStep > step.number ? "bg-green-600" : "bg-border"
                      }`}
                    />
                  )}
                </div>
              ))}
            </div>
          </div>
          <form onSubmit={handleSubmit} className="space-y-6" noValidate>
            {/* Step 1: Terms */}
            {currentStep === 1 && (
              <div className="space-y-6">
                <h3 className="text-xl font-bold text-foreground mb-4 flex items-center">
                  <FileText className="h-5 w-5 mr-2 text-primary" />
                  Terms & Conditions
                </h3>
                <div className="bg-muted/30 rounded-lg p-6 border border-border max-h-60 overflow-y-auto">
                  <h4 className="font-semibold text-foreground mb-4">
                    GST 112 Registration Terms
                  </h4>
                  <div className="space-y-4 text-sm text-muted-foreground">
                    <p>
                      <strong>1. Data Collection</strong>
                    </p>
                    <p>
                      By registering for GST 112, you consent to collection and
                      processing of your personal information for academic
                      purposes.
                    </p>
                    <p>
                      <strong>2. Information Accuracy</strong>
                    </p>
                    <p>
                      You are responsible for providing accurate and complete
                      information. False information may lead to disciplinary
                      action.
                    </p>
                    <p>
                      <strong>3. Data Usage</strong>
                    </p>
                    <p>Your information will be used for:</p>
                    <ul className="list-disc pl-5 space-y-1">
                      <li>Class list compilation</li>
                      <li>Academic record keeping</li>
                      <li>University administration</li>
                      <li>Communication regarding the course</li>
                    </ul>
                    <p>
                      <strong>4. Privacy</strong>
                    </p>
                    <p>
                      Your personal information will be handled in accordance
                      with the university's data protection policy.
                    </p>
                    <p>
                      <strong>5. Course Requirements</strong>
                    </p>
                    <p>
                      Registration implies commitment to attend classes and
                      complete all course requirements.
                    </p>
                  </div>
                </div>
                <div className="bg-muted/20 p-6 rounded-xl border border-border">
                  <div className="flex items-start gap-4">
                    <div
                      className={`flex items-center justify-center h-10 w-10 rounded-full border-2 cursor-pointer transition-all ${
                        formData.acceptedTerms
                          ? "bg-green-500 border-green-500"
                          : "bg-background border-border"
                      }`}
                      onClick={() => {
                        setFormData((prev) => ({
                          ...prev,
                          acceptedTerms: !prev.acceptedTerms,
                        }));
                        if (errors.acceptedTerms) {
                          setErrors((prev) => ({ ...prev, acceptedTerms: "" }));
                        }
                      }}
                    >
                      {formData.acceptedTerms ? (
                        <CheckCircle className="h-5 w-5 text-white" />
                      ) : (
                        <div className="h-5 w-5 border-2 border-muted-foreground rounded-full" />
                      )}
                    </div>
                    <div className="flex-1">
                      <label className="block text-sm font-medium text-foreground cursor-pointer">
                        I have read and accept the terms and conditions
                      </label>
                      <p className="text-sm text-muted-foreground mt-1">
                        You must accept the terms to proceed with registration
                      </p>
                    </div>
                  </div>
                  {errors.acceptedTerms && (
                    <div className="flex items-center gap-2 mt-3 text-red-600 dark:text-red-400">
                      <Info className="h-4 w-4" />
                      <p className="text-sm">{errors.acceptedTerms}</p>
                    </div>
                  )}
                </div>
              </div>
            )}
            {/* Step 2: Student Info */}
            {currentStep === 2 && (
              <div className="space-y-6">
                <h3 className="text-xl font-bold text-foreground mb-4 flex items-center">
                  <BookOpen className="h-5 w-5 mr-2 text-primary" />
                  Student Information
                </h3>
                <div className="bg-muted/30 p-4 rounded-lg border border-border">
                  <h4 className="font-semibold text-foreground mb-4 flex items-center">
                    <HelpCircle className="h-5 w-5 mr-2 text-primary" />
                    Do you have a Matriculation Number?
                  </h4>
                  <div className="flex flex-col sm:flex-row gap-4">
                    {["yes", "no"].map((value) => (
                      <label
                        key={value}
                        className={`flex items-center space-x-3 p-3 border rounded-lg cursor-pointer flex-1 transition-colors ${
                          formData.hasMatricNumber === value
                            ? "border-green-500 bg-green-500"
                            : "border-border hover:bg-accent"
                        }`}
                      >
                        <input
                          type="radio"
                          name="hasMatricNumber"
                          value={value}
                          checked={formData.hasMatricNumber === value}
                          onChange={handleInputChange}
                          className="sr-only"
                        />
                        <div className="h-4 w-4 rounded-full border-2 border-muted-foreground flex items-center justify-center">
                          {formData.hasMatricNumber === value && (
                            <div className="h-2 w-2 rounded-full bg-white"></div>
                          )}
                        </div>
                        <span
                          className={
                            formData.hasMatricNumber === value
                              ? "text-white"
                              : "text-foreground"
                          }
                        >
                          {value === "yes"
                            ? "Yes, I have a matric number"
                            : "No, I don't have a matric number yet"}
                        </span>
                      </label>
                    ))}
                  </div>
                  {errors.hasMatricNumber && (
                    <p className="text-red-600 dark:text-red-400 text-sm mt-2 flex items-center">
                      <Info className="h-4 w-4 mr-1" />
                      {errors.hasMatricNumber}
                    </p>
                  )}
                </div>
                {formData.hasMatricNumber === "yes" && (
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2 flex items-center">
                      <GraduationCap className="h-4 w-4 mr-2 text-primary" />
                      Matriculation Number *
                    </label>
                    <input
                      type="text"
                      name="matricNumber"
                      value={formData.matricNumber}
                      onChange={handleInputChange}
                      placeholder="e.g., MOUAU/2023/12345"
                      className={`w-full px-4 py-3 rounded-lg border bg-background transition-colors focus:outline-none focus:ring-2 focus:ring-primary/20 ${
                        errors.matricNumber
                          ? "border-red-500 focus:border-red-500"
                          : "border-border focus:border-primary"
                      }`}
                    />
                    {errors.matricNumber && (
                      <p className="text-red-600 dark:text-red-400 text-sm mt-2 flex items-center">
                        <Info className="h-4 w-4 mr-1" />
                        {errors.matricNumber}
                      </p>
                    )}
                  </div>
                )}
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2 flex items-center">
                    <BookOpen className="h-4 w-4 mr-2 text-primary" />
                    JAMB Registration Number *
                  </label>
                  <input
                    type="text"
                    name="jambNumber"
                    value={formData.jambNumber}
                    onChange={handleInputChange}
                    placeholder="e.g., 12345678901AB"
                    className={`w-full px-4 py-3 rounded-lg border bg-background transition-colors focus:outline-none focus:ring-2 focus:ring-primary/20 ${
                      errors.jambNumber
                        ? "border-red-500 focus:border-red-500"
                        : "border-border focus:border-primary"
                    }`}
                  />
                  {errors.jambNumber && (
                    <p className="text-red-600 dark:text-red-400 text-sm mt-2 flex items-center">
                      <Info className="h-4 w-4 mr-1" />
                      {errors.jambNumber}
                    </p>
                  )}
                  {formData.hasMatricNumber === "no" && (
                    <p className="text-sm text-muted-foreground mt-2">
                      Your JAMB number will be used as your identification
                      number
                    </p>
                  )}
                </div>
              </div>
            )}
            {/* Step 3: Personal */}
            {currentStep === 3 && (
              <div className="space-y-6">
                <h3 className="text-xl font-bold text-foreground mb-4 flex items-center">
                  <User className="h-5 w-5 mr-2 text-primary" />
                  Personal Details
                </h3>
                <div id="profile-image-section">
                  <label className="block text-sm font-medium text-foreground mb-2">
                    Profile Photo (Optional)
                  </label>
                  <div className="flex items-start gap-4">
                    {formData.profileImage ? (
                      <div className="relative">
                        <img
                          src={formData.profileImage}
                          alt="Profile preview"
                          className="w-20 h-20 rounded-full object-cover border-2 border-primary"
                        />
                        <button
                          type="button"
                          onClick={removeImage}
                          className="absolute -top-2 -right-2 bg-red-600 text-white rounded-full p-1 hover:bg-red-700 transition-colors"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    ) : (
                      <div className="w-20 h-20 rounded-full border-2 border-dashed border-border flex items-center justify-center bg-muted/30">
                        <User className="h-8 w-8 text-muted-foreground" />
                      </div>
                    )}
                    <div className="flex-1">
                      <input
                        type="file"
                        ref={fileInputRef}
                        onChange={handleImageUpload}
                        accept="image/*"
                        className="hidden"
                      />
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="flex items-center gap-2 px-4 py-2 border border-border rounded-lg hover:bg-accent transition-colors"
                      >
                        <Upload className="h-4 w-4" />
                        {formData.profileImage
                          ? "Change Photo"
                          : "Upload Photo"}
                      </button>
                      <p className="text-xs text-muted-foreground mt-1 mb-1">
                        <strong>Required size:</strong> 7KB - 20KB
                      </p>
                      <p className="text-xs text-muted-foreground mb-1">
                        <strong>Format:</strong> JPG, PNG, or WebP
                      </p>
                      {formData.profileImageSize && (
                        <p
                          className={`text-xs ${
                            formData.profileImageSize >= 7 &&
                            formData.profileImageSize <= 20
                              ? "text-green-600"
                              : "text-red-600"
                          }`}
                        >
                          <strong>Current size:</strong>{" "}
                          {formData.profileImageSize.toFixed(2)}KB
                        </p>
                      )}
                      <p className="text-xs text-muted-foreground mt-2">
                        Note: Images outside the 7KB-20KB range will be rejected
                      </p>
                    </div>
                  </div>
                  {errors.profileImage && (
                    <div className="flex items-center gap-2 mt-3 text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/20 p-3 rounded-lg">
                      <AlertCircle className="h-4 w-4" />
                      <p className="text-sm">{errors.profileImage}</p>
                    </div>
                  )}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">
                      Surname *
                    </label>
                    <input
                      type="text"
                      name="surname"
                      value={formData.surname}
                      onChange={handleInputChange}
                      placeholder="Enter your surname"
                      className={`w-full px-4 py-3 rounded-lg border bg-background transition-colors focus:outline-none focus:ring-2 focus:ring-primary/20 ${
                        errors.surname
                          ? "border-red-500 focus:border-red-500"
                          : "border-border focus:border-primary"
                      }`}
                    />
                    {errors.surname && (
                      <p className="text-red-600 dark:text-red-400 text-sm mt-2 flex items-center">
                        <Info className="h-4 w-4 mr-1" />
                        {errors.surname}
                      </p>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">
                      First Name *
                    </label>
                    <input
                      type="text"
                      name="firstName"
                      value={formData.firstName}
                      onChange={handleInputChange}
                      placeholder="Enter your first name"
                      className={`w-full px-4 py-3 rounded-lg border bg-background transition-colors focus:outline-none focus:ring-2 focus:ring-primary/20 ${
                        errors.firstName
                          ? "border-red-500 focus:border-red-500"
                          : "border-border focus:border-primary"
                      }`}
                    />
                    {errors.firstName && (
                      <p className="text-red-600 dark:text-red-400 text-sm mt-2 flex items-center">
                        <Info className="h-4 w-4 mr-1" />
                        {errors.firstName}
                      </p>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">
                      Other Names
                    </label>
                    <input
                      type="text"
                      name="otherName"
                      value={formData.otherName}
                      onChange={handleInputChange}
                      placeholder="Enter other names (optional)"
                      className="w-full px-4 py-3 rounded-lg border bg-background border-border focus:border-primary transition-colors focus:outline-none focus:ring-2 focus:ring-primary/20"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2 flex items-center">
                    <Venus className="h-4 w-4 mr-2 text-primary" />
                    Gender *
                  </label>
                  <select
                    name="gender"
                    value={formData.gender}
                    onChange={handleInputChange}
                    className={`w-full px-4 py-3 rounded-lg border bg-background transition-colors focus:outline-none focus:ring-2 focus:ring-primary/20 ${
                      errors.gender
                        ? "border-red-500 focus:border-red-500"
                        : "border-border focus:border-primary"
                    }`}
                  >
                    <option value="">Select gender</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                  </select>
                  {errors.gender && (
                    <p className="text-red-600 dark:text-red-400 text-sm mt-2 flex items-center">
                      <Info className="h-4 w-4 mr-1" />
                      {errors.gender}
                    </p>
                  )}
                </div>
              </div>
            )}
            {/* Step 4: Academic */}
            {currentStep === 4 && (
              <div className="space-y-6">
                <h3 className="text-xl font-bold text-foreground mb-4 flex items-center">
                  <GraduationCap className="h-5 w-5 mr-2 text-primary" />
                  Academic Information
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">
                      College *
                    </label>
                    <select
                      name="college"
                      value={formData.college}
                      onChange={handleInputChange}
                      className={`w-full px-4 py-3 rounded-lg border bg-background transition-colors focus:outline-none focus:ring-2 focus:ring-primary/20 ${
                        errors.college
                          ? "border-red-500 focus:border-red-500"
                          : "border-border focus:border-primary"
                      }`}
                    >
                      <option value="">Select your college</option>
                      {mouauColleges.map((college, index) => (
                        <option key={index} value={college}>
                          {college}
                        </option>
                      ))}
                    </select>
                    {errors.college && (
                      <p className="text-red-600 dark:text-red-400 text-sm mt-2 flex items-center">
                        <Info className="h-4 w-4 mr-1" />
                        {errors.college}
                      </p>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">
                      Department *
                    </label>
                    <select
                      name="department"
                      value={formData.department}
                      onChange={handleInputChange}
                      className={`w-full px-4 py-3 rounded-lg border bg-background transition-colors focus:outline-none focus:ring-2 focus:ring-primary/20 ${
                        errors.department
                          ? "border-red-500 focus:border-red-500"
                          : "border-border focus:border-primary"
                      } ${
                        !formData.college ? "opacity-50 cursor-not-allowed" : ""
                      }`}
                      disabled={!formData.college}
                    >
                      <option value="">
                        {formData.college
                          ? "Select your department"
                          : "Select college first"}
                      </option>
                      {availableDepartments.map((dept, index) => (
                        <option key={index} value={dept}>
                          {dept}
                        </option>
                      ))}
                    </select>
                    {errors.department && (
                      <p className="text-red-600 dark:text-red-400 text-sm mt-2 flex items-center">
                        <Info className="h-4 w-4 mr-1" />
                        {errors.department}
                      </p>
                    )}
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2 flex items-center">
                    <Smartphone className="h-4 w-4 mr-2 text-primary" />
                    Phone Number *
                  </label>
                  <input
                    type="tel"
                    name="phoneNumber"
                    value={formData.phoneNumber}
                    onChange={handleInputChange}
                    placeholder="08012345678"
                    className={`w-full px-4 py-3 rounded-lg border bg-background transition-colors focus:outline-none focus:ring-2 focus:ring-primary/20 ${
                      errors.phoneNumber
                        ? "border-red-500 focus:border-red-500"
                        : "border-border focus:border-primary"
                    }`}
                  />
                  {errors.phoneNumber && (
                    <p className="text-red-600 dark:text-red-400 text-sm mt-2 flex items-center">
                      <Info className="h-4 w-4 mr-1" />
                      {errors.phoneNumber}
                    </p>
                  )}
                </div>
              </div>
            )}
            {/* Step 5: Review */}
            {currentStep === 5 && (
              <div className="space-y-6">
                <h3 className="text-xl font-bold text-foreground mb-4 flex items-center">
                  <CheckCircle className="h-5 w-5 mr-2 text-primary" />
                  Review & Submit
                </h3>
                <div className="bg-muted/30 p-6 rounded-lg border border-border space-y-4">
                  {/* Profile Image */}
                  <div className="text-center mb-6">
                    {formData.profileImage ? (
                      <div className="relative inline-block">
                        <img
                          src={formData.profileImage}
                          alt="Profile"
                          className="w-24 h-24 rounded-full object-cover border mx-auto"
                        />
                        {formData.profileImageSize && (
                          <p
                            className={`text-xs mt-2 ${
                              formData.profileImageSize >= 7 &&
                              formData.profileImageSize <= 20
                                ? "text-green-600"
                                : "text-red-600"
                            }`}
                          >
                            Size: {formData.profileImageSize.toFixed(2)}KB
                          </p>
                        )}
                      </div>
                    ) : (
                      <div className="w-24 h-24 rounded-full bg-muted/30 flex items-center justify-center mx-auto border-2 border-dashed border-border">
                        <User className="h-12 w-12 text-muted-foreground" />
                      </div>
                    )}
                  </div>
                  <h4 className="font-semibold text-foreground mb-4">
                    Please review your information:
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <h5 className="font-medium text-foreground mb-2">
                        Personal Information
                      </h5>
                      <div className="space-y-2 text-sm">
                        <p>
                          <span className="text-muted-foreground">Name:</span>{" "}
                          {formData.firstName} {formData.otherName}{" "}
                          {formData.surname}
                        </p>
                        <p>
                          <span className="text-muted-foreground">Gender:</span>{" "}
                          {formData.gender}
                        </p>
                        <p>
                          <span className="text-muted-foreground">Phone:</span>{" "}
                          {formData.phoneNumber}
                        </p>
                        <p>
                          <span className="text-muted-foreground">Photo:</span>{" "}
                          {formData.profileImage ? (
                            <span
                              className={
                                formData.profileImageSize &&
                                formData.profileImageSize >= 7 &&
                                formData.profileImageSize <= 20
                                  ? "text-green-600"
                                  : "text-red-600"
                              }
                            >
                              {formData.profileImageSize
                                ? `${formData.profileImageSize.toFixed(2)}KB`
                                : "Uploaded"}
                            </span>
                          ) : (
                            <span className="text-muted-foreground">
                              Not uploaded
                            </span>
                          )}
                        </p>
                      </div>
                    </div>
                    <div>
                      <h5 className="font-medium text-foreground mb-2">
                        Academic Information
                      </h5>
                      <div className="space-y-2 text-sm">
                        <p>
                          <span className="text-muted-foreground">
                            JAMB No:
                          </span>{" "}
                          {formData.jambNumber}
                        </p>
                        <p>
                          <span className="text-muted-foreground">
                            Matric No:
                          </span>{" "}
                          {formData.matricNumber || formData.jambNumber}
                        </p>
                        <p>
                          <span className="text-muted-foreground">
                            College:
                          </span>{" "}
                          {formData.college}
                        </p>
                        <p>
                          <span className="text-muted-foreground">
                            Department:
                          </span>{" "}
                          {formData.department}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
                {errors.profileImage && (
                  <div className="bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
                    <div className="flex items-center">
                      <AlertCircle className="h-5 w-5 text-red-600 dark:text-red-400 mr-2" />
                      <p className="text-sm text-red-800 dark:text-red-200">
                        {errors.profileImage}
                      </p>
                    </div>
                  </div>
                )}
                <div className="bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-800 rounded-lg p-4">
                  <div className="flex items-center">
                    <CheckCircle className="h-5 w-5 text-green-600 dark:text-green-400 mr-2" />
                    <p className="text-sm text-green-800 dark:text-green-200">
                      All information looks good! Click submit to complete your
                      registration.
                    </p>
                  </div>
                </div>
              </div>
            )}
            {/* Submit button only for last step */}
            {currentStep === totalSteps && (
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full flex items-center justify-center px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Submitting...
                  </>
                ) : (
                  <>
                    <CheckCircle className="h-4 w-4 mr-2" />
                    Submit Registration
                  </>
                )}
              </button>
            )}
          </form>
          {/* Navigation Buttons */}
          <div className="flex justify-between mt-8 pt-6 border-t border-border">
            <button
              type="button"
              onClick={prevStep}
              disabled={currentStep === 1}
              className="flex items-center px-6 py-3 border border-border rounded-lg hover:bg-accent disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <LeftArrow className="w-4 h-4 mr-2" />
              Previous
            </button>
            {currentStep < totalSteps && (
              <button
                type="button"
                onClick={nextStep}
                className="flex items-center px-6 py-3 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
              >
                {currentStep === totalSteps - 1 ? (
                  <>
                    <CheckCircle className="h-4 w-4 mr-2" />
                    Review
                  </>
                ) : (
                  <>
                    Next
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </>
                )}
              </button>
            )}
          </div>
        </div>
        <div className="h-8 sm:h-0"></div>
      </div>
    </div>
  );
};
export default RegistrationForm;
