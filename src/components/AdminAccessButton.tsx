"use client";

import { useState } from "react";
import { Lock } from "lucide-react";

export default function AdminAccessButton() {
  const [clickCount, setClickCount] = useState(0);
  const [showAdminLink, setShowAdminLink] = useState(false);

  const handleLogoClick = () => {
    const newCount = clickCount + 1;
    setClickCount(newCount);

    // Show admin link after 5 clicks
    if (newCount >= 5 && !showAdminLink) {
      setShowAdminLink(true);
      // Reset after 10 seconds
      setTimeout(() => {
        setShowAdminLink(false);
        setClickCount(0);
      }, 10000);
    }
  };

  if (!showAdminLink) return null;

  return (
    <div className="fixed bottom-4 right-4 z-50">
      <a
        href="/admin"
        className="flex items-center bg-blue-600 text-white px-4 py-2 rounded-lg shadow-lg hover:bg-blue-700 transition-colors"
      >
        <Lock size={16} className="mr-2" />
        Admin Access
      </a>
    </div>
  );
}
