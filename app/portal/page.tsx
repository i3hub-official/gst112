"use client";

import { useState, useEffect, useRef } from "react";
import { mouauColleges, departments } from "@/app/lib/data";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Loader2,
  Phone,
  User,
  BookOpen,
  Venus,
  GraduationCap,
  Smartphone,
  HelpCircle,
  Upload,
  Check,
  X,
  FileText,
  Camera,
} from "lucide-react";

interface FormData {
  hasMatricNumber: boolean;
  matricNumber: string;
  jambNumber: string;
  surname: string;
  otherName: string;
  college: string;
  department: string;
  phoneNumber: string;
  gender: string;
  photo?: File;
  agreedToTerms: boolean;
}

interface Errors {
  [key: string]: string;
}

interface Student {
  matricNumber?: string;
  jambNumber: string;
  surname: string;
  otherName: string;
  college: string;
  department: string;
  phoneNumber: string;
  gender: string;
  photo?: string;
}

const RegistrationForm = () => {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState<FormData>({
    hasMatricNumber: false,
    matricNumber: "",
    jambNumber: "",
    surname: "",
    otherName: "",
    college: "",
    department: "",
    phoneNumber: "",
    gender: "",
    agreedToTerms: false,
  });

  const [errors, setErrors] = useState<Errors>({});
  const [showNotification, setShowNotification] = useState(false);
  const [notificationMessage, setNotificationMessage] = useState("");
  const [notificationType, setNotificationType] = useState<"success" | "error">(
    "success"
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);

  const totalSteps = 5;

  // Auto-fill matric number with JAMB number if matric is empty
  useEffect(() => {
    if (!formData.hasMatricNumber && formData.jambNumber) {
      setFormData((prev) => ({
        ...prev,
        matricNumber: formData.jambNumber,
      }));
    }
  }, [formData.jambNumber, formData.hasMatricNumber]);

  const validateStep = (step: number): boolean => {
    const newErrors: Errors = {};

    if (step === 1) {
      if (!formData.agreedToTerms) {
        newErrors.agreedToTerms = "You must agree to the terms and conditions";
      }
    }

    if (step === 2) {
      if (!formData.surname) {
        newErrors.surname = "Surname is required";
      }
      if (!formData.otherName) {
        newErrors.otherName = "Other names are required";
      }
      if (!formData.gender) {
        newErrors.gender = "Please select your gender";
      }
      if (!formData.phoneNumber) {
        newErrors.phoneNumber = "Phone number is required";
      } else if (!/^[0-9]{11}$/.test(formData.phoneNumber)) {
        newErrors.phoneNumber = "Please enter a valid 11-digit phone number";
      }
    }

    if (step === 3) {
      if (!formData.jambNumber) {
        newErrors.jambNumber = "JAMB Registration Number is required";
      } else if (!/^\d{10,12}$/.test(formData.jambNumber)) {
        newErrors.jambNumber = "Invalid JAMB Registration Number format";
      }
      if (formData.hasMatricNumber && !formData.matricNumber) {
        newErrors.matricNumber = "Matric Number is required";
      }
      if (!formData.college) {
        newErrors.college = "Please select your college";
      }
      if (!formData.department) {
        newErrors.department = "Department is required";
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value, type } = e.target;

    if (type === "checkbox") {
      const checked = (e.target as HTMLInputElement).checked;
      setFormData((prev) => ({
        ...prev,
        [name]: checked,
      }));
    } else if (name === "hasMatricNumber") {
      setFormData((prev) => ({
        ...prev,
        hasMatricNumber: value === "true",
        matricNumber: value === "true" ? prev.matricNumber : "",
      }));
    } else {
      setFormData((prev) => ({
        ...prev,
        [name]: value,
      }));
    }

    // Clear error for this field when user starts typing
    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: "",
      }));
    }

    // Reset department when college changes
    if (name === "college" && formData.department) {
      setFormData((prev) => ({
        ...prev,
        department: "",
      }));
    }
  };

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Check file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        setErrors((prev) => ({
          ...prev,
          photo: "Photo size must be less than 5MB",
        }));
        return;
      }

      // Check file type
      if (!file.type.startsWith("image/")) {
        setErrors((prev) => ({
          ...prev,
          photo: "Please upload an image file",
        }));
        return;
      }

      setFormData((prev) => ({
        ...prev,
        photo: file,
      }));

      // Create preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhotoPreview(reader.result as string);
      };
      reader.readAsDataURL(file);

      // Clear photo error
      if (errors.photo) {
        setErrors((prev) => ({
          ...prev,
          photo: "",
        }));
      }
    }
  };

  const removePhoto = () => {
    setFormData((prev) => ({
      ...prev,
      photo: undefined,
    }));
    setPhotoPreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const nextStep = () => {
    if (validateStep(currentStep)) {
      if (currentStep < totalSteps) {
        setCurrentStep(currentStep + 1);
      }
    }
  };

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateStep(currentStep)) {
      return;
    }

    setIsSubmitting(true);

    // Simulate API call
    setTimeout(() => {
      // Get existing registrations from localStorage
      const existingRegistrations = localStorage.getItem(
        "gst112_registrations"
      );
      const registrations = existingRegistrations
        ? JSON.parse(existingRegistrations)
        : [];

      // Convert photo to base64 if exists
      let photoBase64: string | undefined;
      if (formData.photo) {
        const reader = new FileReader();
        reader.onloadend = () => {
          photoBase64 = reader.result as string;
        };
        reader.readAsDataURL(formData.photo);
      }

      // Add new student
      const newStudent: Student = {
        ...formData,
        matricNumber: formData.hasMatricNumber
          ? formData.matricNumber
          : undefined,
        photo: photoBase64,
      };
      const updatedRegistrations = [newStudent, ...registrations];

      // Save to localStorage
      localStorage.setItem(
        "gst112_registrations",
        JSON.stringify(updatedRegistrations)
      );

      // Show success notification
      setNotificationMessage(
        `Registration successful! Welcome ${formData.surname} ${formData.otherName}`
      );
      setNotificationType("success");
      setShowNotification(true);
      setTimeout(() => setShowNotification(false), 5000);

      setIsSubmitting(false);

      // Redirect to home after successful registration
      setTimeout(() => {
        router.push("/");
      }, 2000);
    }, 1500);
  };

  const availableDepartments = formData.college
    ? departments[formData.college] || []
    : [];

  const StepIndicator = () => (
    <div className="mb-8">
      <div className="flex items-center justify-between mb-4">
        {[...Array(totalSteps)].map((_, index) => (
          <div key={index} className="flex items-center">
            <div
              className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-medium transition-colors ${
                index + 1 < currentStep
                  ? "bg-primary text-primary-foreground"
                  : index + 1 === currentStep
                  ? "bg-primary text-primary-foreground ring-4 ring-primary/20"
                  : "bg-muted text-muted-foreground"
              }`}
            >
              {index + 1 < currentStep ? (
                <Check className="w-5 h-5" />
              ) : (
                index + 1
              )}
            </div>
            {index < totalSteps - 1 && (
              <div
                className={`w-full h-1 mx-2 transition-colors ${
                  index + 1 < currentStep ? "bg-primary" : "bg-muted"
                }`}
              />
            )}
          </div>
        ))}
      </div>
      <div className="flex justify-between text-xs text-muted-foreground">
        <span>Terms</span>
        <span>Personal</span>
        <span>Academic</span>
        <span>Photo</span>
        <span>Review</span>
      </div>
    </div>
  );

  const TermsStep = () => (
    <div className="space-y-6">
      <div className="text-center mb-6">
        <FileText className="h-12 w-12 text-primary mx-auto mb-4" />
        <h3 className="text-xl font-semibold text-foreground mb-2">
          Terms and Conditions
        </h3>
        <p className="text-muted-foreground">
          Please read and accept the terms to continue
        </p>
      </div>

      <div className="bg-muted/30 rounded-lg p-4 max-h-64 overflow-y-auto border border-border">
        <h4 className="font-semibold mb-3 text-foreground">
          GST 112 Registration Terms
        </h4>
        <div className="space-y-3 text-sm text-muted-foreground">
          <p>
            By registering for GST 112 - Nigerian People and Culture, you agree
            to:
          </p>
          <ul className="list-disc pl-5 space-y-2">
            <li>
              Provide accurate and complete information as required for the
              registration
            </li>
            <li>
              Attend all classes and participate in course activities as
              required
            </li>
            <li>
              Submit all assignments and projects on or before the due dates
            </li>
            <li>
              Maintain academic integrity and avoid any form of misconduct
            </li>
            <li>
              Respect the rights and opinions of others in the learning
              environment
            </li>
            <li>
              Use the provided course materials for educational purposes only
            </li>
          </ul>
          <p className="pt-3">
            <strong>Data Privacy:</strong> Your personal information will be
            used solely for academic and administrative purposes and will be
            protected in accordance with the university's privacy policy.
          </p>
          <p>
            <strong>Certificate:</strong> Upon successful completion of the
            course, you will be issued a certificate of completion.
          </p>
        </div>
      </div>

      <div className="flex items-start space-x-3">
        <input
          type="checkbox"
          name="agreedToTerms"
          checked={formData.agreedToTerms}
          onChange={handleInputChange}
          className="mt-1 text-primary focus:ring-primary"
        />
        <label className="text-sm text-foreground">
          I have read and agree to the terms and conditions for GST 112
          registration
        </label>
      </div>

      {errors.agreedToTerms && (
        <p className="text-destructive text-sm flex items-center">
          <X className="h-4 w-4 mr-1" />
          {errors.agreedToTerms}
        </p>
      )}
    </div>
  );

  const PersonalInfoStep = () => (
    <div className="space-y-6">
      <div className="text-center mb-6">
        <User className="h-12 w-12 text-primary mx-auto mb-4" />
        <h3 className="text-xl font-semibold text-foreground mb-2">
          Personal Information
        </h3>
        <p className="text-muted-foreground">
          Please provide your personal details
        </p>
      </div>

      {/* Name Fields */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
        <div>
          <label className="block text-sm font-medium text-foreground mb-2">
            Surname <span className="text-destructive">*</span>
          </label>
          <input
            type="text"
            name="surname"
            value={formData.surname}
            onChange={handleInputChange}
            placeholder="Enter your surname"
            className={`w-full px-4 py-3 rounded-lg border bg-background transition-colors focus:outline-none focus:ring-2 focus:ring-primary/20 ${
              errors.surname
                ? "border-destructive focus:border-destructive"
                : "border-border focus:border-primary"
            }`}
          />
          {errors.surname && (
            <p className="text-destructive text-sm mt-2">{errors.surname}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-foreground mb-2">
            Other Names <span className="text-destructive">*</span>
          </label>
          <input
            type="text"
            name="otherName"
            value={formData.otherName}
            onChange={handleInputChange}
            placeholder="Enter your other names"
            className={`w-full px-4 py-3 rounded-lg border bg-background transition-colors focus:outline-none focus:ring-2 focus:ring-primary/20 ${
              errors.otherName
                ? "border-destructive focus:border-destructive"
                : "border-border focus:border-primary"
            }`}
          />
          {errors.otherName && (
            <p className="text-destructive text-sm mt-2">{errors.otherName}</p>
          )}
        </div>
      </div>

      {/* Gender and Phone Number */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
        <div>
          <label className="block text-sm font-medium text-foreground mb-2 flex items-center">
            <Venus className="h-4 w-4 mr-2 text-primary" />
            Gender <span className="text-destructive">*</span>
          </label>
          <select
            name="gender"
            value={formData.gender}
            onChange={handleInputChange}
            className={`w-full px-4 py-3 rounded-lg border bg-background transition-colors focus:outline-none focus:ring-2 focus:ring-primary/20 ${
              errors.gender
                ? "border-destructive focus:border-destructive"
                : "border-border focus:border-primary"
            }`}
          >
            <option value="">Select gender</option>
            <option value="Male">Male</option>
            <option value="Female">Female</option>
          </select>
          {errors.gender && (
            <p className="text-destructive text-sm mt-2">{errors.gender}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-foreground mb-2 flex items-center">
            <Smartphone className="h-4 w-4 mr-2 text-primary" />
            Phone Number <span className="text-destructive">*</span>
          </label>
          <input
            type="tel"
            name="phoneNumber"
            value={formData.phoneNumber}
            onChange={handleInputChange}
            placeholder="08012345678"
            className={`w-full px-4 py-3 rounded-lg border bg-background transition-colors focus:outline-none focus:ring-2 focus:ring-primary/20 ${
              errors.phoneNumber
                ? "border-destructive focus:border-destructive"
                : "border-border focus:border-primary"
            }`}
          />
          {errors.phoneNumber && (
            <p className="text-destructive text-sm mt-2">
              {errors.phoneNumber}
            </p>
          )}
        </div>
      </div>
    </div>
  );

  const AcademicInfoStep = () => (
    <div className="space-y-6">
      <div className="text-center mb-6">
        <GraduationCap className="h-12 w-12 text-primary mx-auto mb-4" />
        <h3 className="text-xl font-semibold text-foreground mb-2">
          Academic Information
        </h3>
        <p className="text-muted-foreground">
          Please provide your academic details
        </p>
      </div>

      {/* Do you have a matric number? */}
      <div className="bg-muted/30 rounded-lg p-4 border border-border">
        <label className="block text-sm font-medium text-foreground mb-3 flex items-center">
          <HelpCircle className="h-4 w-4 mr-2 text-primary" />
          Do you have a matric number?
        </label>
        <div className="flex space-x-6">
          <label className="flex items-center cursor-pointer">
            <input
              type="radio"
              name="hasMatricNumber"
              value="true"
              checked={formData.hasMatricNumber === true}
              onChange={handleInputChange}
              className="mr-2 text-primary focus:ring-primary"
            />
            <span className="text-sm">Yes</span>
          </label>
          <label className="flex items-center cursor-pointer">
            <input
              type="radio"
              name="hasMatricNumber"
              value="false"
              checked={formData.hasMatricNumber === false}
              onChange={handleInputChange}
              className="mr-2 text-primary focus:ring-primary"
            />
            <span className="text-sm">No</span>
          </label>
        </div>
      </div>

      {/* Matric Number - Only show if they have one */}
      {formData.hasMatricNumber && (
        <div>
          <label className="block text-sm font-medium text-foreground mb-2 flex items-center">
            <GraduationCap className="h-4 w-4 mr-2 text-primary" />
            Matric Number <span className="text-destructive">*</span>
          </label>
          <input
            type="text"
            name="matricNumber"
            value={formData.matricNumber}
            onChange={handleInputChange}
            placeholder="Enter your matric number"
            className={`w-full px-4 py-3 rounded-lg border bg-background transition-colors focus:outline-none focus:ring-2 focus:ring-primary/20 ${
              errors.matricNumber
                ? "border-destructive focus:border-destructive"
                : "border-border focus:border-primary"
            }`}
          />
          {errors.matricNumber && (
            <p className="text-destructive text-sm mt-2">
              {errors.matricNumber}
            </p>
          )}
        </div>
      )}

      {/* JAMB Registration Number */}
      <div>
        <label className="block text-sm font-medium text-foreground mb-2 flex items-center">
          <BookOpen className="h-4 w-4 mr-2 text-primary" />
          JAMB Registration Number <span className="text-destructive">*</span>
        </label>
        <input
          type="text"
          name="jambNumber"
          value={formData.jambNumber}
          onChange={handleInputChange}
          placeholder="Enter your 10-12 digit JAMB number"
          className={`w-full px-4 py-3 rounded-lg border bg-background transition-colors focus:outline-none focus:ring-2 focus:ring-primary/20 ${
            errors.jambNumber
              ? "border-destructive focus:border-destructive"
              : "border-border focus:border-primary"
          }`}
        />
        {errors.jambNumber && (
          <p className="text-destructive text-sm mt-2">{errors.jambNumber}</p>
        )}
      </div>

      {/* College and Department */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
        <div>
          <label className="block text-sm font-medium text-foreground mb-2">
            College <span className="text-destructive">*</span>
          </label>
          <select
            name="college"
            value={formData.college}
            onChange={handleInputChange}
            className={`w-full px-4 py-3 rounded-lg border bg-background transition-colors focus:outline-none focus:ring-2 focus:ring-primary/20 ${
              errors.college
                ? "border-destructive focus:border-destructive"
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
            <p className="text-destructive text-sm mt-2">{errors.college}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-foreground mb-2">
            Department <span className="text-destructive">*</span>
          </label>
          <select
            name="department"
            value={formData.department}
            onChange={handleInputChange}
            className={`w-full px-4 py-3 rounded-lg border bg-background transition-colors focus:outline-none focus:ring-2 focus:ring-primary/20 ${
              errors.department
                ? "border-destructive focus:border-destructive"
                : "border-border focus:border-primary"
            } ${!formData.college ? "opacity-50 cursor-not-allowed" : ""}`}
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
            <p className="text-destructive text-sm mt-2">{errors.department}</p>
          )}
        </div>
      </div>
    </div>
  );

  const PhotoStep = () => (
    <div className="space-y-6">
      <div className="text-center mb-6">
        <Camera className="h-12 w-12 text-primary mx-auto mb-4" />
        <h3 className="text-xl font-semibold text-foreground mb-2">
          Upload Photo (Optional)
        </h3>
        <p className="text-muted-foreground">
          Add a passport photograph for your profile
        </p>
      </div>

      <div className="flex justify-center">
        <div className="relative">
          {photoPreview ? (
            <div className="relative">
              <img
                src={photoPreview}
                alt="Profile preview"
                className="w-32 h-32 rounded-full object-cover border-4 border-border"
              />
              <button
                type="button"
                onClick={removePhoto}
                className="absolute -top-2 -right-2 bg-destructive text-destructive-foreground rounded-full p-1 hover:bg-destructive/90 transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <label className="w-32 h-32 rounded-full border-2 border-dashed border-border flex flex-col items-center justify-center cursor-pointer hover:border-primary hover:bg-primary/5 transition-colors">
              <Upload className="h-8 w-8 text-muted-foreground mb-2" />
              <span className="text-xs text-muted-foreground text-center">
                Upload Photo
              </span>
            </label>
          )}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handlePhotoChange}
            className="hidden"
          />
        </div>
      </div>

      {errors.photo && (
        <p className="text-destructive text-sm text-center">{errors.photo}</p>
      )}

      <div className="text-center text-sm text-muted-foreground">
        <p>Accepted formats: JPG, PNG, GIF</p>
        <p>Maximum file size: 5MB</p>
      </div>
    </div>
  );

  const ReviewStep = () => (
    <div className="space-y-6">
      <div className="text-center mb-6">
        <Check className="h-12 w-12 text-primary mx-auto mb-4" />
        <h3 className="text-xl font-semibold text-foreground mb-2">
          Review Your Information
        </h3>
        <p className="text-muted-foreground">
          Please review your details before submitting
        </p>
      </div>

      <div className="bg-muted/30 rounded-lg p-6 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <p className="text-sm text-muted-foreground">Full Name</p>
            <p className="font-medium text-foreground">
              {formData.surname} {formData.otherName}
            </p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Gender</p>
            <p className="font-medium text-foreground">{formData.gender}</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Phone Number</p>
            <p className="font-medium text-foreground">
              {formData.phoneNumber}
            </p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">JAMB Number</p>
            <p className="font-medium text-foreground">{formData.jambNumber}</p>
          </div>
          {formData.hasMatricNumber && (
            <div>
              <p className="text-sm text-muted-foreground">Matric Number</p>
              <p className="font-medium text-foreground">
                {formData.matricNumber}
              </p>
            </div>
          )}
          <div>
            <p className="text-sm text-muted-foreground">College</p>
            <p className="font-medium text-foreground">{formData.college}</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Department</p>
            <p className="font-medium text-foreground">{formData.department}</p>
          </div>
        </div>
        {photoPreview && (
          <div className="flex items-center space-x-4 pt-4 border-t border-border">
            <p className="text-sm text-muted-foreground">Photo:</p>
            <img
              src={photoPreview}
              alt="Profile"
              className="w-16 h-16 rounded-full object-cover border-2 border-border"
            />
          </div>
        )}
      </div>

      <div className="text-center">
        <p className="text-sm text-muted-foreground">
          By clicking submit, you confirm that all information provided is
          accurate
        </p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-background py-8 px-4 sm:px-6 lg:px-8">
      {/* Notification */}
      {showNotification && (
        <div
          className={`fixed top-4 right-4 left-4 sm:left-auto sm:max-w-md z-50 transform transition-all duration-300 ${
            showNotification
              ? "translate-y-0 opacity-100"
              : "-translate-y-2 opacity-0"
          }`}
        >
          <div
            className={`rounded-lg p-4 shadow-lg border ${
              notificationType === "success"
                ? "bg-green-50 border-green-200 text-green-800"
                : "bg-red-50 border-red-200 text-red-800"
            }`}
          >
            <div className="flex items-center">
              <div
                className={`flex-shrink-0 ${
                  notificationType === "success"
                    ? "text-green-400"
                    : "text-red-400"
                }`}
              >
                {notificationType === "success" ? (
                  <Check className="h-5 w-5" />
                ) : (
                  <X className="h-5 w-5" />
                )}
              </div>
              <div className="ml-3">
                <p className="text-sm font-medium">{notificationMessage}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="max-w-2xl mx-auto">
        {/* Back Button */}
        <button
          onClick={() => router.push("/")}
          className="mb-6 flex items-center text-primary hover:text-primary/80 font-medium transition-colors"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Home
        </button>

        {/* Card */}
        <div className="bg-card rounded-xl shadow-lg border border-border p-6 sm:p-8">
          {/* Header */}
          <div className="text-center mb-8">
            <h2 className="text-2xl sm:text-3xl font-bold text-foreground mb-2">
              GST 112 Registration
            </h2>
            <p className="text-muted-foreground">Nigerian People and Culture</p>
          </div>

          {/* Step Indicator */}
          <StepIndicator />

          {/* Form Content */}
          <form onSubmit={handleSubmit} className="space-y-6">
            {currentStep === 1 && <TermsStep />}
            {currentStep === 2 && <PersonalInfoStep />}
            {currentStep === 3 && <AcademicInfoStep />}
            {currentStep === 4 && <PhotoStep />}
            {currentStep === 5 && <ReviewStep />}

            {/* Navigation Buttons */}
            <div className="flex justify-between pt-6">
              <button
                type="button"
                onClick={prevStep}
                disabled={currentStep === 1}
                className={`flex items-center px-6 py-3 rounded-lg font-medium transition-colors ${
                  currentStep === 1
                    ? "opacity-50 cursor-not-allowed bg-muted text-muted-foreground"
                    : "bg-muted hover:bg-muted/80 text-foreground"
                }`}
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Previous
              </button>

              {currentStep < totalSteps ? (
                <button
                  type="button"
                  onClick={nextStep}
                  className="flex items-center px-6 py-3 bg-primary text-primary-foreground rounded-lg font-medium hover:bg-primary/90 transition-colors"
                >
                  Next
                  <ArrowRight className="w-4 h-4 ml-2" />
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex items-center px-6 py-3 bg-primary text-primary-foreground rounded-lg font-medium hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Processing...
                    </>
                  ) : (
                    "Submit Registration"
                  )}
                </button>
              )}
            </div>
          </form>
        </div>

        {/* Mobile Bottom Padding */}
        <div className="h-8 sm:h-0"></div>
      </div>
    </div>
  );
};

export default RegistrationForm;
