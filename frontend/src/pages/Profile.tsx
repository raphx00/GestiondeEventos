import { useState, useEffect } from "react";
import { getProfile, updateProfile } from "@/services/api";
import { useAuth } from "@/contexts/AuthContext";
import Navbar from "@/components/Navbar";
import { toast } from "sonner";

const Profile = () => {
  const { user } = useAuth();
  const [profile, setProfile] = useState<any>(null);
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [editing, setEditing] = useState(false);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const data = await getProfile();
      setProfile(data);
      setFirstName(data.first_name || "");
      setLastName(data.last_name || "");
    } catch {
      toast.error("Failed to load profile.");
    } finally {
      setLoadingProfile(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firstName.trim()) {
      toast.error("First name is required.");
      return;
    }
    setSaving(true);
    try {
      const updated = await updateProfile({
        first_name: firstName.trim(),
        last_name: lastName.trim(),
      });
      setProfile(updated);
      setEditing(false);
      toast.success("Profile updated successfully.");
    } catch (err: any) {
      const message = err?.response?.data?.detail || "Failed to update profile.";
      toast.error(message);
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setFirstName(profile?.first_name || "");
    setLastName(profile?.last_name || "");
    setEditing(false);
  };

  const inputClass =
    "w-full px-4 py-3 rounded-md border border-input bg-background text-foreground font-body text-sm focus:outline-none focus:ring-2 focus:ring-accent";
  const readonlyClass =
    "w-full px-4 py-3 rounded-md border border-input bg-muted text-muted-foreground font-body text-sm cursor-not-allowed";

  if (loadingProfile) {
    return (
      <>
        <Navbar />
        <div className="min-h-screen flex items-center justify-center bg-secondary pt-16">
          <p className="font-body text-muted-foreground">Loading profile...</p>
        </div>
      </>
    );
  }

  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-secondary px-4 pt-24 pb-12">
        <div className="max-w-lg mx-auto">
          <div className="bg-card rounded-lg shadow-lg p-8">
            <div className="flex items-center justify-between mb-6">
              <h1 className="font-display text-2xl font-semibold text-foreground">My Profile</h1>
              {!editing && (
                <button
                  onClick={() => setEditing(true)}
                  className="px-4 py-2 text-sm font-body font-medium text-accent border border-accent rounded-md hover:bg-accent/10 transition-colors"
                >
                  Edit
                </button>
              )}
            </div>

            {editing ? (
              <form onSubmit={handleSave} className="space-y-5">
                <div>
                  <label className="block font-body text-sm text-foreground mb-1">First Name *</label>
                  <input
                    type="text"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block font-body text-sm text-foreground mb-1">Last Name</label>
                  <input
                    type="text"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block font-body text-sm text-muted-foreground mb-1">National ID (Cedula)</label>
                  <input
                    type="text"
                    value={profile?.national_id || "—"}
                    className={readonlyClass}
                    readOnly
                  />
                </div>
                <div>
                  <label className="block font-body text-sm text-muted-foreground mb-1">Email</label>
                  <input
                    type="text"
                    value={profile?.email || ""}
                    className={readonlyClass}
                    readOnly
                  />
                </div>
                <div className="flex gap-3 pt-2">
                  <button
                    type="submit"
                    disabled={saving}
                    className="flex-1 py-3 bg-primary text-primary-foreground font-body font-bold text-sm tracking-wider uppercase rounded-sm hover:brightness-110 transition-all disabled:opacity-50"
                  >
                    {saving ? "Saving..." : "Save Changes"}
                  </button>
                  <button
                    type="button"
                    onClick={handleCancel}
                    className="flex-1 py-3 border border-input text-foreground font-body font-bold text-sm tracking-wider uppercase rounded-sm hover:bg-muted transition-all"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            ) : (
              <div className="space-y-5">
                <div>
                  <label className="block font-body text-xs text-muted-foreground mb-1 uppercase tracking-wide">First Name</label>
                  <p className="font-body text-foreground text-lg">{profile?.first_name || "—"}</p>
                </div>
                <div>
                  <label className="block font-body text-xs text-muted-foreground mb-1 uppercase tracking-wide">Last Name</label>
                  <p className="font-body text-foreground text-lg">{profile?.last_name || "—"}</p>
                </div>
                <div>
                  <label className="block font-body text-xs text-muted-foreground mb-1 uppercase tracking-wide">National ID (Cedula)</label>
                  <p className="font-body text-foreground text-lg">{profile?.national_id || "—"}</p>
                </div>
                <div>
                  <label className="block font-body text-xs text-muted-foreground mb-1 uppercase tracking-wide">Email</label>
                  <p className="font-body text-foreground text-lg">{profile?.email || "—"}</p>
                </div>
                <div>
                  <label className="block font-body text-xs text-muted-foreground mb-1 uppercase tracking-wide">Role</label>
                  <span className="inline-block px-3 py-1 rounded-full text-xs font-body font-medium bg-accent/10 text-accent capitalize">
                    {profile?.role || user?.role || "—"}
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default Profile;
