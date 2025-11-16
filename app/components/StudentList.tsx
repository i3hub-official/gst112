"use client";

import { useState, useEffect } from "react";
import { mouauColleges, departments } from "@/app/lib/data";
import { useRouter } from "next/navigation";

interface FormData {
  matricNumber: string;
  jambNumber: string;
  surname: string;
  otherName: string;
  college: string;
  department: string;
  phoneNumber: string;
  gender: string;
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
}

const RegistrationForm = () => {
  const router = useRouter();
  const [formData, setFormData] = useState<FormData>({
    matricNumber: "",
    jambNumber: "",
    surname: "",
    otherName: "",
    college: "",
    department: "",
    phoneNumber: "",
    gender: "",
  });

  const [errors, setErrors] = useState<Errors>({});
  const [showNotification, setShowNotification] = useState(false);
  const [notificationMessage, setNotificationMessage] = useState("");
  const [notificationType, setNotificationType] = useState<"success" | "error">(
    "success"
  );
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!formData.matricNumber && formData.jambNumber) {
      setFormData((prev) => ({
        ...prev,
        matricNumber: formData.jambNumber,
      }));
    }
  }, [formData.jambNumber, formData.matricNumber]);

  const validateForm = (): boolean => {
    const newErrors: Errors = {};
    if (!formData.jambNumber)
      newErrors.jambNumber = "JAMB Registration Number is required";
    else if (!/^\d{10,12}$/.test(formData.jambNumber))
      newErrors.jambNumber = "Invalid JAMB Registration Number format";

    if (!formData.surname) newErrors.surname = "Surname is required";
    if (!formData.otherName) newErrors.otherName = "Other names are required";
    if (!formData.college) newErrors.college = "Please select your college";
    if (!formData.department) newErrors.department = "Department is required";
    if (!formData.phoneNumber)
      newErrors.phoneNumber = "Phone number is required";
    else if (!/^[0-9]{11}$/.test(formData.phoneNumber))
      newErrors.phoneNumber = "Please enter a valid 11-digit phone number";

    if (!formData.gender) newErrors.gender = "Please select your gender";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) {
      setNotificationMessage("Please correct the errors in the form");
      setNotificationType("error");
      setShowNotification(true);
      setTimeout(() => setShowNotification(false), 3000);
      return;
    }

    setIsSubmitting(true);
    setTimeout(() => {
      const existing = localStorage.getItem("gst112_registrations");
      const registrations = existing ? JSON.parse(existing) : [];

      const newStudent: Student = { ...formData };
      localStorage.setItem(
        "gst112_registrations",
        JSON.stringify([newStudent, ...registrations])
      );

      setNotificationMessage(
        `Registration successful! Welcome ${formData.surname} ${formData.otherName}`
      );
      setNotificationType("success");
      setShowNotification(true);
      setTimeout(() => setShowNotification(false), 5000);

      setFormData({
        matricNumber: "",
        jambNumber: "",
        surname: "",
        otherName: "",
        college: "",
        department: "",
        phoneNumber: "",
        gender: "",
      });

      setIsSubmitting(false);
    }, 1000);
  };

  const availableDepartments = formData.college
    ? departments[formData.college] || []
    : [];

  return (
    <div className="fade-in">
      {showNotification && (
        <div
          className={`notification ${
            notificationType === "success"
              ? "bg-success text-accent"
              : "bg-error text-accent"
          }`}
        >
          {notificationMessage}
        </div>
      )}

      <button
        onClick={() => router.push("/")}
        className="mb-6 flex items-center text-primary hover:opacity-80 font-medium"
      >
        <svg
          className="w-5 h-5 mr-2"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M10 19l-7-7m0 0l7-7m-7 7h18"
          />
        </svg>
        Back to Home
      </button>

      <div className="card">
        <h2 className="text-2xl font-bold text-foreground mb-6">
          Student Registration Form
        </h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* JAMB Number */}
          <div>
            <label className="block text-sm font-medium text-muted-foreground mb-2">
              JAMB Registration Number *
            </label>
            <input
              type="text"
              name="jambNumber"
              value={formData.jambNumber}
              onChange={handleInputChange}
              placeholder="Enter your JAMB Registration Number"
              className={`form-input ${
                errors.jambNumber ? "border-error" : ""
              }`}
            />
            {errors.jambNumber && (
              <p className="text-error text-sm mt-1">{errors.jambNumber}</p>
            )}
          </div>

          {/* Matric Number */}
          <div>
            <label className="block text-sm font-medium text-muted-foreground mb-2">
              Matric Number (Auto-filled if empty)
            </label>
            <input
              type="text"
              name="matricNumber"
              value={formData.matricNumber}
              onChange={handleInputChange}
              placeholder="Will be auto-filled with JAMB number if empty"
              className="form-input"
            />
          </div>

          {/* Name Fields */}
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-muted-foreground mb-2">
                Surname *
              </label>
              <input
                type="text"
                name="surname"
                value={formData.surname}
                onChange={handleInputChange}
                placeholder="Enter your surname"
                className={`form-input ${errors.surname ? "border-error" : ""}`}
              />
              {errors.surname && (
                <p className="text-error text-sm mt-1">{errors.surname}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-muted-foreground mb-2">
                Other Names *
              </label>
              <input
                type="text"
                name="otherName"
                value={formData.otherName}
                onChange={handleInputChange}
                placeholder="Enter your other names"
                className={`form-input ${
                  errors.otherName ? "border-error" : ""
                }`}
              />
              {errors.otherName && (
                <p className="text-error text-sm mt-1">{errors.otherName}</p>
              )}
            </div>
          </div>

          {/* College & Department */}
          <div>
            <label className="block text-sm font-medium text-muted-foreground mb-2">
              College *
            </label>
            <select
              name="college"
              value={formData.college}
              onChange={handleInputChange}
              className={`form-input ${errors.college ? "border-error" : ""}`}
            >
              <option value="">Select your college</option>
              {mouauColleges.map((college, idx) => (
                <option key={idx} value={college}>
                  {college}
                </option>
              ))}
            </select>
            {errors.college && (
              <p className="text-error text-sm mt-1">{errors.college}</p>
            )}
          </div>
          <div>
            <label className="block text-sm font-medium text-muted-foreground mb-2">
              Department *
            </label>
            <select
              name="department"
              value={formData.department}
              onChange={handleInputChange}
              disabled={!formData.college}
              className={`form-input ${
                errors.department ? "border-error" : ""
              }`}
            >
              <option value="">Select your department</option>
              {availableDepartments.map((dept, idx) => (
                <option key={idx} value={dept}>
                  {dept}
                </option>
              ))}
            </select>
            {errors.department && (
              <p className="text-error text-sm mt-1">{errors.department}</p>
            )}
          </div>

          {/* Phone & Gender */}
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-muted-foreground mb-2">
                Phone Number *
              </label>
              <input
                type="tel"
                name="phoneNumber"
                value={formData.phoneNumber}
                onChange={handleInputChange}
                placeholder="08012345678"
                className={`form-input ${
                  errors.phoneNumber ? "border-error" : ""
                }`}
              />
              {errors.phoneNumber && (
                <p className="text-error text-sm mt-1">{errors.phoneNumber}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-muted-foreground mb-2">
                Gender *
              </label>
              <select
                name="gender"
                value={formData.gender}
                onChange={handleInputChange}
                className={`form-input ${errors.gender ? "border-error" : ""}`}
              >
                <option value="">Select gender</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
              </select>
              {errors.gender && (
                <p className="text-error text-sm mt-1">{errors.gender}</p>
              )}
            </div>
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full btn-primary text-lg py-3 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSubmitting ? "Processing..." : "Register for GST 112"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default RegistrationForm;
