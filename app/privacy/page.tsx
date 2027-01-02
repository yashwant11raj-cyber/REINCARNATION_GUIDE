import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy",
  description: "What Isekai Grimoire stores, who can see it, and how to have it deleted.",
};

const email = /^[^@\s]+@[^@\s]+\.[^@\s]+$/.exec(process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "")?.[0];

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-6">
      <h2 className="font-display text-xl font-bold">{title}</h2>
      <div className="mt-2 space-y-2">{children}</div>
    </section>
  );
}

const list = "list-disc space-y-1 pl-5";

export default function PrivacyPage() {
  const contact = email ? (
    <a href={`mailto:${email}`} className="font-semibold text-accent underline break-all">{email}</a>
  ) : (
    <strong>(contact email not set yet)</strong>
  );

  return (
    <div className="max-w-2xl">
      <h1 className="font-display text-3xl font-bold">Privacy</h1>
      <p className="mt-2 text-muted">Last updated: 1 January 2027</p>
      <p className="mt-4">
        Isekai Grimoire is a free fan project with no ads. We do not sell your information and we
        use no advertising or analytics trackers.
      </p>

      <Section title="Reading without an account">
        <p>
          Your reading progress and theme are saved in your own browser. Your progress is sent to
          our server to choose which notes to show, and is not saved there. Clearing your browser
          data removes it.
        </p>
      </Section>

      <Section title="If you log in">
        <p>Accounts are for people aged 18 and over. Reading needs no account.</p>
        <ul className={list}>
          <li>From Google or Discord we receive your email address, name and profile picture link.</li>
          <li>We create a random username for you.</li>
          <li>We save your votes, series requests and upvotes.</li>
          <li>A cookie keeps you logged in.</li>
        </ul>
        <p>We never receive your Google or Discord password.</p>
      </Section>

      <Section title="Who can see it">
        <ul className={list}>
          <li>Everyone: the title and details of a series request, and vote totals. Names are not shown.</li>
          <li>The site owner: your account details and activity, to run and moderate the site.</li>
          <li>Our service providers, who store or handle it for us: Supabase (database, in India), Vercel (hosting, which logs visits including IP addresses), and Google or Discord (login).</li>
        </ul>
      </Section>

      <Section title="Deleting your data">
        <p>
          Email {contact} from the address you log in with and ask us to delete your account. Your
          account, votes, requests and upvotes will be deleted.
        </p>
      </Section>

      <Section title="Rights holders">
        <p>
          All series belong to their owners. If something here should be corrected or removed,
          email {contact}.
        </p>
      </Section>
    </div>
  );
}
