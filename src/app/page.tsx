"use client";

import { useState } from "react";

export default function Home() {
  const [emails, setEmails] = useState("");
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [message, setMessage] = useState("");

  const sendEmails = async () => {
    const emailList = emails.split("\n").map((e) => e.trim()).filter(Boolean);

    setStatus("loading");
    setMessage("");

    try {
      const res = await fetch("/api/send", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          emails: emailList,
          subject,
          body
        })
      });

      const data = await res.json();

      if (res.ok) {
        setStatus("success");
        setMessage(`Successfully sent ${data.count} emails`);
      } else {
        setStatus("error");
        setMessage(data.error || "Failed to send emails");
      }
    } catch (err) {
      setStatus("error");
      setMessage("Server error while sending emails");
    }
  };

  return (
    <div className="h-screen flex bg-gray-100">

      {/* Sidebar */}
      <div className="w-64 bg-indigo-900 text-white flex flex-col p-6">

        <h1 className="text-2xl font-bold mb-8">MailerPro</h1>

        <button className="bg-indigo-600 py-2 rounded mb-6">
          Compose
        </button>

        <nav className="space-y-3 text-sm">
          <p className="opacity-70">Inbox</p>
          <p className="opacity-70">Starred</p>
          <p className="opacity-70">Sent Mail</p>
          <p className="opacity-70">Drafts</p>
          <p className="opacity-70">Trash</p>
        </nav>

      </div>

      {/* Main Composer */}
      <div className="flex-1 p-8">

        <div className="bg-white shadow rounded-lg p-6">

          <h2 className="text-xl font-semibold mb-4">
            Compose Email Campaign
          </h2>

          <label className="block text-sm font-medium mb-2">
            Recipients
          </label>

          <textarea
            rows={3}
            value={emails}
            onChange={(e) => setEmails(e.target.value)}
            placeholder="john@example.com"
            className="w-full border p-3 rounded mb-4"
          />

          <label className="block text-sm font-medium mb-2">
            Subject
          </label>

          <input
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className="w-full border p-3 rounded mb-4"
          />

          <label className="block text-sm font-medium mb-2">
            Message
          </label>

          <textarea
            rows={6}
            value={body}
            onChange={(e) => setBody(e.target.value)}
            className="w-full border p-3 rounded mb-6"
          />

          {/* Send Button */}
          <button
            onClick={sendEmails}
            className="bg-indigo-600 text-white px-6 py-2 rounded"
          >
            {status === "loading" ? "Sending..." : "Send Campaign"}
          </button>

          {/* Status Message */}
          {status !== "idle" && (
            <div
              className={`mt-4 p-3 rounded text-sm ${
                status === "success"
                  ? "bg-green-100 text-green-700"
                  : status === "error"
                  ? "bg-red-100 text-red-700"
                  : "bg-blue-100 text-blue-700"
              }`}
            >
              {status === "loading" ? "Sending emails..." : message}
            </div>
          )}

        </div>

      </div>

      {/* Right Panel */}
      <div className="w-80 bg-white border-l p-6">

        <h3 className="font-semibold mb-4">Recent Contacts</h3>

        <div className="space-y-4 text-sm">

          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-blue-500"></div>
            <div>
              <p className="font-medium">John Doe</p>
              <p className="text-gray-500">john@gmail.com</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-pink-500"></div>
            <div>
              <p className="font-medium">Jane Smith</p>
              <p className="text-gray-500">jane@gmail.com</p>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}