"use client";

import * as React from "react";
import { CheckCircle2, Loader2, Send } from "lucide-react";
import { toast } from "sonner";
import { submitSupportRequestAction } from "@/app/actions/public-actions";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input, Label, Textarea } from "@/components/ui/input";
import { SelectField } from "@/components/ui/data-display";

type RequestType = "delete_account" | "delete_data" | "support";

const DATA_CATEGORY_OPTIONS = [
  "Profile Information (Full Name, Province, District)",
  "Subject Preferences",
  "Past Paper & Quiz Attempt History",
  "Saved Bookmarks & Study Progress",
];

export function DataRequestForm({
  defaultType = "support",
  lockType = false,
  title,
  description,
}: {
  defaultType?: RequestType;
  lockType?: boolean;
  title?: string;
  description?: string;
}) {
  const [requestType, setRequestType] = React.useState<RequestType>(defaultType);
  const [email, setEmail] = React.useState("");
  const [username, setUsername] = React.useState("");
  const [selectedCategories, setSelectedCategories] = React.useState<string[]>([]);
  const [details, setDetails] = React.useState("");
  const [submitting, setSubmitting] = React.useState(false);
  const [referenceId, setReferenceId] = React.useState<string | null>(null);

  const toggleCategory = (cat: string) => {
    setSelectedCategories((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) {
      toast.error("Please enter your registered email address.");
      return;
    }
    if (requestType === "delete_data" && selectedCategories.length === 0) {
      toast.error("Please select at least one data category to delete.");
      return;
    }

    setSubmitting(true);
    const res = await submitSupportRequestAction({
      request_type: requestType,
      email,
      username,
      data_categories: requestType === "delete_data" ? selectedCategories : [],
      details,
    });
    setSubmitting(false);

    if (!res.success || !res.data) {
      toast.error(res.error ?? "Failed to submit request.");
      return;
    }

    setReferenceId(res.data.referenceId);
    toast.success("Your request has been submitted.");
  };

  if (referenceId) {
    return (
      <Card className="border-emerald-200 bg-emerald-50/40">
        <CardContent className="space-y-3 p-6">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-emerald-700" />
            <div className="space-y-1">
              <h3 className="text-base font-semibold text-slate-900">
                Request Received
              </h3>
              <p className="text-sm text-slate-600">
                We have logged your{" "}
                <strong>
                  {requestType === "delete_account"
                    ? "Account Deletion"
                    : requestType === "delete_data"
                      ? "Partial Data Deletion"
                      : "Support"}
                </strong>{" "}
                request for <span className="font-medium">{email}</span>. Our
                privacy &amp; support team will verify and process it within 7
                business days (and complete deletion within 30 days).
              </p>
              <p className="pt-1 font-mono text-xs text-slate-500">
                Reference ID: {referenceId}
              </p>
            </div>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setReferenceId(null);
              setDetails("");
              setSelectedCategories([]);
            }}
          >
            Submit another request
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardContent className="p-6">
        {(title || description) && (
          <div className="mb-5">
            {title && (
              <h3 className="text-base font-semibold text-slate-900">{title}</h3>
            )}
            {description && (
              <p className="mt-1 text-xs text-slate-500">{description}</p>
            )}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {!lockType && (
            <div className="space-y-1.5">
              <Label htmlFor="req_type">Request Type *</Label>
              <SelectField
                id="req_type"
                value={requestType}
                onChange={(e) => setRequestType(e.target.value as RequestType)}
                options={[
                  {
                    value: "delete_account",
                    label: "Delete Account & All Associated Data",
                  },
                  {
                    value: "delete_data",
                    label: "Delete Specific Data (Keep My Account)",
                  },
                  {
                    value: "support",
                    label: "General Help / Data Safety Inquiry",
                  },
                ]}
              />
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="req_email">Registered Email Address *</Label>
              <Input
                id="req_email"
                type="email"
                required
                placeholder="student@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="req_username">Ceylon Scholar Username (Optional)</Label>
              <Input
                id="req_username"
                placeholder="e.g. nimal_al2026"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
              />
            </div>
          </div>

          {requestType === "delete_data" && (
            <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-4">
              <Label>Select Data to Delete (Without Deleting Account) *</Label>
              <div className="grid grid-cols-1 gap-2 pt-1 sm:grid-cols-2">
                {DATA_CATEGORY_OPTIONS.map((cat) => (
                  <label
                    key={cat}
                    className="flex cursor-pointer items-start gap-2 rounded-lg border border-slate-200 bg-white p-2.5 text-xs text-slate-700 hover:border-emerald-300"
                  >
                    <input
                      type="checkbox"
                      checked={selectedCategories.includes(cat)}
                      onChange={() => toggleCategory(cat)}
                      className="mt-0.5 h-4 w-4 accent-green-700"
                    />
                    <span>{cat}</span>
                  </label>
                ))}
              </div>
            </div>
          )}

          <div className="space-y-1.5">
            <Label htmlFor="req_details">
              Additional Details {requestType === "support" ? "*" : "(Optional)"}
            </Label>
            <Textarea
              id="req_details"
              rows={3}
              required={requestType === "support"}
              placeholder={
                requestType === "delete_account"
                  ? "Optional reason for deleting your Ceylon Scholar account..."
                  : requestType === "delete_data"
                    ? "Specify any extra details about the data you want removed..."
                    : "Describe your question or issue..."
              }
              value={details}
              onChange={(e) => setDetails(e.target.value)}
            />
          </div>

          <Button type="submit" disabled={submitting} className="w-full sm:w-auto">
            {submitting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Send className="h-4 w-4" />
            )}
            {requestType === "delete_account"
              ? "Submit Account Deletion Request"
              : requestType === "delete_data"
                ? "Submit Data Deletion Request"
                : "Submit Support Request"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
