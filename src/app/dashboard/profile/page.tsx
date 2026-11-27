import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth/dal";
import { getCandidateProfile } from "@/server/queries/candidate";
import { Card, PageHeader } from "@/components/ui/card";
import { PersonAvatar } from "@/components/company-avatar";
import { ExternalLinkIcon, MailIcon, MapPinIcon, PhoneIcon } from "@/components/icons";
import { ProfileForm } from "@/components/forms/profile-form";

export const metadata: Metadata = { title: "Profil" };

export default async function ProfilePage() {
  const user = await requireUser("/dashboard/profile");
  const profile = await getCandidateProfile(user.id);
  if (!profile) notFound();

  const isCandidate = user.role === "CANDIDATE";

  return (
    <div className="space-y-6">
      <PageHeader
        title={isCandidate ? "Profil & CV" : "Akun"}
        description={
          isCandidate
            ? "Data ini dilihat perekrut setiap kali kamu melamar."
            : "Informasi akun perekrut. Profil perusahaan diatur di menu tersendiri."
        }
      />

      <div className={isCandidate ? "grid grid-cols-1 gap-6 xl:grid-cols-[1fr_320px]" : undefined}>
        <Card className="p-6 sm:p-8">
          <ProfileForm profile={profile} isCandidate={isCandidate} />
        </Card>

        {isCandidate && (
          <aside className="space-y-3 xl:sticky xl:top-24 xl:self-start">
            <p className="px-1 text-sm font-bold text-slate-500">Tampilan untuk perekrut</p>
            <Card className="p-6">
              <PersonAvatar name={profile.name} size="md" />
              <p className="mt-4 text-lg font-extrabold text-ink">{profile.name}</p>
              <p className="text-sm text-slate-600">{profile.headline ?? "Belum ada headline"}</p>
              <ul className="mt-4 space-y-1.5 text-[13px] text-slate-500">
                <li className="flex items-center gap-2">
                  <MailIcon size={15} />
                  {profile.email}
                </li>
                {profile.phone && (
                  <li className="flex items-center gap-2">
                    <PhoneIcon size={15} />
                    {profile.phone}
                  </li>
                )}
                {profile.location && (
                  <li className="flex items-center gap-2">
                    <MapPinIcon size={15} />
                    {profile.location}
                  </li>
                )}
              </ul>
              {profile.skills.length > 0 && (
                <ul className="mt-4 flex flex-wrap gap-1.5">
                  {profile.skills.map((skill) => (
                    <li key={skill} className="rounded-md bg-mist px-2 py-0.5 text-xs font-semibold text-ink">
                      {skill}
                    </li>
                  ))}
                </ul>
              )}
              {profile.bio && <p className="mt-4 text-sm leading-relaxed text-slate-600">{profile.bio}</p>}
              {profile.resumeUrl && (
                <a
                  href={profile.resumeUrl}
                  target="_blank"
                  rel="noopener noreferrer nofollow"
                  className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-brand-700 hover:underline"
                >
                  Buka CV
                  <ExternalLinkIcon size={14} />
                </a>
              )}
            </Card>
          </aside>
        )}
      </div>
    </div>
  );
}
