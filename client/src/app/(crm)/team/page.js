"use client";

import { useEffect, useState, useCallback } from "react";
import { UserPlus, X, Shield, Trash2, Eye, Pencil } from "lucide-react";
import { useCrm } from "@/context/CrmContext";
import { useConfirm } from "@/context/ConfirmContext";
import TeamDrawer from "@/components/TeamDrawer";
import LuxurySelect from "@/components/LuxurySelect";
import { TableRowsSkeleton } from "@/components/Skeleton";

export default function TeamPage() {
  const { user, refreshAll } = useCrm();
  const confirmAction = useConfirm();
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [drawerState, setDrawerState] = useState({
    open: false,
    member: null,
    mode: "view",
  });
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "agent",
    phone: "",
    department: "Sales",
  });

  const fetchMembers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/users");
      const data = await res.json();
      setMembers(data.users || []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMembers();
  }, [fetchMembers]);

  const handleCreate = async (e) => {
    e.preventDefault();
    setError("");
    const res = await fetch("/api/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Failed to create team member");
      return;
    }
    setModalOpen(false);
    setForm({
      name: "",
      email: "",
      password: "",
      role: "agent",
      phone: "",
      department: "Sales",
    });
    fetchMembers();
    refreshAll();
  };

  const handleUpdate = async (id, patch) => {
    const res = await fetch(`/api/users/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    if (res.ok) {
      fetchMembers();
      refreshAll();
    }
  };

  const handleDelete = async (id) => {
    const ok = await confirmAction({
      title: "Remove Team Member",
      message: "Are you sure you want to remove this team member from the CRM?",
      confirmLabel: "Remove Member",
      tone: "danger",
      icon: "trash",
    });
    if (!ok) return;
    const res = await fetch(`/api/users/${id}`, { method: "DELETE" });
    if (res.ok) {
      fetchMembers();
      refreshAll();
    }
  };

  const isAdmin = user?.role === "admin";

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-headline text-headline-md sm:text-headline-lg text-yale-blue">
            Team &amp; Roles
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant">
            Manage sales reps, team managers, and role-based CRM permissions.
          </p>
        </div>

        {(isAdmin || user?.role === "manager") && (
          <button
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-sm bg-yale-blue px-4 py-2 font-label text-label-md text-white hover:opacity-95 cursor-pointer self-start"
          >
            <UserPlus className="h-4 w-4" />
            Add Team Member
          </button>
        )}
      </div>

      <div className="overflow-hidden rounded-md border border-dust-grey bg-light-surface-bright">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-dust-grey bg-linen text-xs font-semibold uppercase tracking-wider text-yale-blue">
              <tr>
                <th className="px-4 py-3.5">Member</th>
                <th className="px-4 py-3.5">Department</th>
                <th className="px-4 py-3.5">Role</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant">
              {loading ? (
                <TableRowsSkeleton rows={5} cols={5} />
              ) : (
                members.map((m) => (
                  <tr key={m.id} className="hover:bg-parchment/70">
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-3">
                        <span
                          className="flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold text-white"
                          style={{ backgroundColor: m.avatarColor || "#1E4D6B" }}
                        >
                          {m.name?.charAt(0).toUpperCase()}
                        </span>
                        <div>
                          <p className="font-semibold text-on-accent">
                            {m.name}
                          </p>
                          <p className="font-mono text-xs text-light-on-surface-variant">{m.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-light-on-surface-variant">
                      {m.department || "Sales"}
                    </td>
                    <td className="px-4 py-3.5">
                      {isAdmin && m.id !== user.id ? (
                        <LuxurySelect
                          size="sm"
                          value={m.role}
                          onChange={(val) => handleUpdate(m.id, { role: val })}
                          className="w-32"
                          options={[
                            { value: "admin", label: "Admin" },
                            { value: "manager", label: "Manager" },
                            { value: "agent", label: "Agent" },
                            { value: "viewer", label: "Viewer" },
                          ]}
                        />
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-sm bg-linen border border-dust-grey px-2.5 py-1 font-label text-xs font-semibold capitalize text-yale-blue">
                          <Shield className="h-3 w-3 text-yale-blue" />
                          {m.role}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3.5">
                      {isAdmin && m.id !== user.id ? (
                        <button
                          onClick={() =>
                            handleUpdate(m.id, { isActive: !m.isActive })
                          }
                          className={`rounded-full px-2.5 py-0.5 font-mono text-xs font-semibold cursor-pointer ${
                            m.isActive
                              ? "bg-[#E6F4EC] text-success"
                              : "bg-linen text-light-on-surface-variant"
                          }`}
                        >
                          {m.isActive ? "Active" : "Inactive"}
                        </button>
                      ) : (
                        <span className="font-mono text-xs font-semibold text-success">
                          Active
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          onClick={() =>
                            setDrawerState({
                              open: true,
                              member: m,
                              mode: "view",
                            })
                          }
                          className="inline-flex h-8 w-8 items-center justify-center rounded-sm bg-linen border border-dust-grey text-yale-blue hover:bg-fresh-sky/40 transition-colors cursor-pointer"
                          title="View Member"
                        >
                          <Eye className="h-4 w-4" />
                        </button>

                        {(isAdmin || m.id === user?.id) && (
                          <button
                            onClick={() =>
                              setDrawerState({
                                open: true,
                                member: m,
                                mode: "edit",
                              })
                            }
                            className="inline-flex h-8 w-8 items-center justify-center rounded-sm bg-powder-petal/45 border border-powder-petal text-on-accent hover:bg-powder-petal transition-colors cursor-pointer"
                            title="Edit Member"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                        )}

                        {isAdmin && m.id !== user.id && (
                          <button
                            onClick={() => handleDelete(m.id)}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-sm bg-[#FFDAD6] border border-[#F4B4AC] text-[#93000A] hover:bg-[#BA1A1A] hover:text-white transition-colors cursor-pointer"
                            title="Delete Member"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-dark-background/60 backdrop-blur-xs"
            onClick={() => setModalOpen(false)}
          />
          <div className="relative z-10 w-full max-w-md overflow-hidden rounded-md bg-light-surface-bright shadow-2xl border border-dust-grey">
            <div className="flex items-center justify-between bg-on-accent text-white px-5 py-4">
              <h2 className="font-headline text-lg font-bold text-white">
                Add Team Member
              </h2>
              <button
                onClick={() => setModalOpen(false)}
                className="rounded-sm p-1 text-fresh-sky hover:bg-white/10 hover:text-white cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-6 bg-parchment/40">
              {error && (
                <div className="mb-3 rounded-sm bg-light-error-container border border-light-error/40 px-3 py-2 text-xs font-medium text-light-error">
                  {error}
                </div>
              )}

              <form onSubmit={handleCreate} className="space-y-3.5">
                <input
                  type="text"
                  required
                  placeholder="Full Name *"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full rounded-sm border border-dust-grey bg-light-surface-bright px-3 py-2 text-sm text-on-accent focus:border-yale-blue focus:outline-none focus:ring-2 focus:ring-yale-blue/15"
                />
                <input
                  type="email"
                  required
                  placeholder="Email Address *"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full rounded-sm border border-dust-grey bg-light-surface-bright px-3 py-2 text-sm text-on-accent focus:border-yale-blue focus:outline-none focus:ring-2 focus:ring-yale-blue/15"
                />
                <input
                  type="password"
                  required
                  minLength={6}
                  placeholder="Temporary Password (min 6 chars) *"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  className="w-full rounded-sm border border-dust-grey bg-light-surface-bright px-3 py-2 text-sm text-on-accent focus:border-yale-blue focus:outline-none focus:ring-2 focus:ring-yale-blue/15"
                />
                <div className="grid grid-cols-2 gap-3">
                  <LuxurySelect
                    value={form.role}
                    onChange={(val) => setForm({ ...form, role: val })}
                    options={[
                      ...(isAdmin
                        ? [
                            { value: "admin", label: "Admin" },
                            { value: "manager", label: "Manager" },
                          ]
                        : []),
                      { value: "agent", label: "Agent" },
                      { value: "viewer", label: "Viewer" },
                    ]}
                  />
                  <input
                    type="text"
                    placeholder="Department (Sales)"
                    value={form.department}
                    onChange={(e) =>
                      setForm({ ...form, department: e.target.value })
                    }
                    className="rounded-sm border border-dust-grey bg-light-surface-bright px-3 py-2 text-sm text-on-accent focus:border-yale-blue focus:outline-none focus:ring-2 focus:ring-yale-blue/15"
                  />
                </div>
                <div className="flex justify-end gap-2 pt-3 border-t border-light-outline-variant">
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="rounded-sm border border-dust-grey bg-light-surface-bright px-4 py-2 font-label text-sm font-medium text-on-accent hover:bg-linen cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="rounded-sm bg-yale-blue px-4 py-2 font-label text-sm font-semibold text-white hover:bg-on-accent cursor-pointer transition-colors"
                  >
                    Create Member
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
      <TeamDrawer
        open={drawerState.open}
        member={drawerState.member}
        initialMode={drawerState.mode}
        isSelf={drawerState.member?.id === user?.id}
        canEdit={isAdmin || drawerState.member?.id === user?.id}
        onClose={() => setDrawerState((prev) => ({ ...prev, open: false }))}
        onSaved={(updatedUser) => {
          if (updatedUser) {
            setDrawerState((prev) => ({ ...prev, member: updatedUser }));
          }
          fetchMembers();
          refreshAll();
        }}
      />
    </div>
  );
}
